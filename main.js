
const {
    app,
    BrowserWindow,
    ipcMain,
    screen,
    Notification
} = require('electron');

const path = require('path');
const { loadData, saveData } = require('./storage');

let mainWindow = null;
let miniWindow = null;
let quitting = false;

// DEFAULT PREFERENCES

const defaultPreferences = {
    companionName: 'Mochi',
    autoRotate: true,
    rotationFrequency: 'random',
    showMessages: true,
    messageFrequency: '5',
    notificationsEnabled: true
};

// CAT PACKAGES

const catPackages = {
    pixel: Array.from(
        { length: 4 },
        (_, i) => `assets/pixel/cat${i + 1}.png`
    ),

    sticker: Array.from(
        { length: 4 },
        (_, i) => `assets/sticker/cat${i + 1}.png`
    ),

    kawaii: Array.from(
        { length: 3 },
        (_, i) => `assets/kawaii/cat${i + 1}.png`
    )
};

const messages = [
    "You've got this! ♡",
    "One little step at a time.",
    "Psst... keep going!",
    "Meow! Stay focused.",
    "Little progress is still progress.",
    "Stay curious! ♡",
    "Tiny paws, big dreams.",
    "Progress over perfection.",
    "One task at a time. 🐾",
    "Professional study cat reporting for duty."
];

// SHARED STATE

const state = {
    mode: 'pomodoro',
    phase: 'focus',
    status: 'idle',

    focusMinutes: 25,
    breakMinutes: 5,
    longBreakMinutes: 15,
    longBreakEnabled: true,

    customHours: 0,
    customMinutes: 45,

    timeLeft: 1500,
    elapsedSeconds: 0,

    isRunning: false,

    completedPomodoros: 0,
    completedSessions: 0,
    totalStudySeconds: 0,

    selectedPackage: null,
    currentCat: 'assets/cat-sticker.png',

    message: 'Ready when you are! ♡',

    preferences: {
        ...defaultPreferences
    }
};

let studyHistory = [];

let startedAt = null;
let accumulatedMs = 0;
let sessionStartedAt = null;
let activeSegments = [];

let catChangeTimeout = null;
let messageChangeTimeout = null;

const settingLimits = {
    focusMinutes: [1, 180],
    breakMinutes: [1, 60],
    longBreakMinutes: [1, 120],
    customHours: [0, 12],
    customMinutes: [0, 59]
};

// VALIDATE PREFERENCES

function validatePreferences(preferences) {

    const result = {};

    if (!preferences ||
        typeof preferences !== 'object') {

        return result;
    }

    if (typeof preferences.companionName === 'string') {

        result.companionName =
            preferences.companionName
                .trim()
                .slice(0, 24) || 'Mochi';
    }

    const booleanKeys = [
        'autoRotate',
        'showMessages',
        'notificationsEnabled'
    ];

    booleanKeys.forEach(key => {

        if (typeof preferences[key] === 'boolean') {

            result[key] = preferences[key];
        }
    });

    if (
        ['random', '30s', '1', '5', '10']
            .includes(preferences.rotationFrequency)
    ) {

        result.rotationFrequency =
            preferences.rotationFrequency;
    }

    if (
        ['1', '3', '5', '10']
            .includes(preferences.messageFrequency)
    ) {

        result.messageFrequency =
            preferences.messageFrequency;
    }

    return result;
}

// PERMANENT STORAGE

function persistData() {

    return saveData({

        studyHistory,

        preferences: {

            mode: state.mode,

            focusMinutes: state.focusMinutes,
            breakMinutes: state.breakMinutes,
            longBreakMinutes: state.longBreakMinutes,
            longBreakEnabled: state.longBreakEnabled,

            customHours: state.customHours,
            customMinutes: state.customMinutes,

            selectedPackage: state.selectedPackage,
            currentCat: state.currentCat,

            ...state.preferences
        }
    });
}

function restoreData() {

    const data = loadData();

    studyHistory = data.studyHistory.filter(session =>
        session &&
        Number.isFinite(session.durationSeconds) &&
        session.durationSeconds >= 0 &&
        Number.isFinite(Date.parse(session.date)) &&
        ['pomodoro', 'stopwatch', 'custom']
            .includes(session.mode)
    );

    const preferences = data.preferences || {};

    state.preferences = {

        ...defaultPreferences,

        ...validatePreferences(preferences)
    };

    if (
        ['pomodoro', 'stopwatch', 'custom']
            .includes(preferences.mode)
    ) {

        state.mode = preferences.mode;
    }

    Object.entries(settingLimits)
        .forEach(([key, limits]) => {

            const value = preferences[key];

            if (!Number.isFinite(value)) return;

            state[key] = Math.max(
                limits[0],
                Math.min(
                    limits[1],
                    Math.floor(value)
                )
            );
        });

    if (typeof preferences.longBreakEnabled === 'boolean') {

        state.longBreakEnabled =
            preferences.longBreakEnabled;
    }

    if (
        state.customHours === 0 &&
        state.customMinutes === 0
    ) {

        state.customMinutes = 1;
    }

    if (
        Object.hasOwn(
            catPackages,
            preferences.selectedPackage
        ) &&
        catPackages[preferences.selectedPackage]
            .includes(preferences.currentCat)
    ) {

        state.selectedPackage =
            preferences.selectedPackage;

        state.currentCat =
            preferences.currentCat;
    }

    state.timeLeft = getDuration();

    refreshTimer();
}

// WINDOW COMMUNICATION

function broadcastState() {

    BrowserWindow.getAllWindows().forEach(win => {

        if (!win.isDestroyed() &&
            !win.webContents.isDestroyed()) {

            win.webContents.send(
                'state-update',
                state
            );
        }
    });
}

function broadcastHistory() {

    BrowserWindow.getAllWindows().forEach(win => {

        if (!win.isDestroyed() &&
            !win.webContents.isDestroyed()) {

            win.webContents.send(
                'history-update',
                studyHistory
            );
        }
    });
}

// DASHBOARD WINDOW

function createMainWindow() {

    mainWindow = new BrowserWindow({

        width: 1100,
        height: 850,

        minWidth: 850,
        minHeight: 650,

        backgroundColor: '#FFF9F6',
        autoHideMenuBar: true,

        webPreferences: {

            preload: path.join(
                __dirname,
                'preload.js'
            ),

            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadFile('index.html');

    mainWindow.on('closed', () => {

        mainWindow = null;

        app.quit();
    });
}

// DESKTOP COMPANION

function createMiniWindow() {

    const { workArea } =
        screen.getPrimaryDisplay();

    miniWindow = new BrowserWindow({

        width: 135,
        height: 150,

        x: workArea.x + workArea.width - 155,

        y: workArea.y + workArea.height - 170,

        transparent: true,
        frame: false,
        alwaysOnTop: true,
        resizable: false,
        hasShadow: false,
        skipTaskbar: true,
        show: false,

        webPreferences: {

            preload: path.join(
                __dirname,
                'preload.js'
            ),

            contextIsolation: true,
            nodeIntegration: false
        }
    });

    miniWindow.setAlwaysOnTop(
        true,
        'screen-saver'
    );

    miniWindow.loadFile('mini.html');

    miniWindow.once('ready-to-show', () => {

        if (quitting || !miniWindow) return;

        miniWindow.show();

        if (mainWindow) {

            mainWindow.hide();
        }

        broadcastState();
    });

    miniWindow.on('closed', () => {

        miniWindow = null;

        if (!quitting && mainWindow) {

            mainWindow.show();
        }
    });
}

// TIMER DURATION

function getDuration() {

    if (state.mode === 'stopwatch') {

        return 0;
    }

    if (state.mode === 'custom') {

        return state.customHours * 3600 +
            state.customMinutes * 60;
    }

    if (state.phase === 'break') {

        return state.breakMinutes * 60;
    }

    if (state.phase === 'longBreak') {

        return state.longBreakMinutes * 60;
    }

    return state.focusMinutes * 60;
}

function isStudyPhase() {

    return state.phase === 'focus';
}

// ELAPSED TIME

function getElapsedMs() {

    let elapsed = accumulatedMs;

    if (state.isRunning && startedAt !== null) {

        elapsed += Math.max(
            0,
            Date.now() - startedAt
        );
    }

    if (state.mode !== 'stopwatch') {

        elapsed = Math.min(
            elapsed,
            getDuration() * 1000
        );
    }

    return elapsed;
}

function refreshTimer() {

    const elapsed = getElapsedMs();

    if (state.status !== 'finished') {

        state.elapsedSeconds =
            Math.floor(elapsed / 1000);

        state.timeLeft =
            state.mode === 'stopwatch'

                ? state.elapsedSeconds

                : Math.max(
                    0,
                    Math.ceil(
                        (
                            getDuration() * 1000 -
                            elapsed
                        ) / 1000
                    )
                );
    }

    const recordedSeconds = studyHistory.reduce(

        (total, session) =>
            total + session.durationSeconds,

        0
    );

    const activeSeconds =
        isStudyPhase() &&
        state.status !== 'finished'

            ? Math.floor(elapsed / 1000)

            : 0;

    state.totalStudySeconds =
        recordedSeconds + activeSeconds;

    state.completedSessions =
        studyHistory.filter(
            session => session.completed
        ).length;

    return elapsed;
}

// RECORD ACTIVE TIME SEGMENTS

function closeActiveSegment() {

    if (startedAt === null) return;

    const elapsed = getElapsedMs();

    const segmentDuration = Math.max(

        0,

        elapsed - accumulatedMs
    );

    if (segmentDuration > 0) {

        activeSegments.push({

            start: new Date(
                startedAt
            ).toISOString(),

            end: new Date(
                startedAt + segmentDuration
            ).toISOString()
        });
    }

    accumulatedMs = elapsed;

    startedAt = null;

    state.isRunning = false;
}
// SAVE STUDY SESSION

function recordStudySession(completed) {

    closeActiveSegment();

    const durationSeconds =
        Math.floor(accumulatedMs / 1000);

    if (isStudyPhase() && durationSeconds > 0) {

        studyHistory.push({

            date: new Date().toISOString(),

            startedAt: new Date(
                sessionStartedAt || Date.now()
            ).toISOString(),

            mode: state.mode,

            durationSeconds,

            completed,

            segments: [...activeSegments]
        });
    }

    accumulatedMs = 0;
    startedAt = null;
    sessionStartedAt = null;
    activeSegments = [];

    state.isRunning = false;

    refreshTimer();

    persistData();

    broadcastHistory();
}

// NOTIFICATIONS

function notify(title, body) {

    if (!state.preferences.notificationsEnabled) {

        return;
    }

    if (Notification.isSupported()) {

        new Notification({

            title,

            body

        }).show();
    }
}
// CAT ROTATION

function stopCatRotation() {

    clearTimeout(catChangeTimeout);

    catChangeTimeout = null;
}

function getRotationDelay() {

    const frequency =
        state.preferences.rotationFrequency;

    if (frequency === 'random') {

        return 120000 +
            Math.random() * 180000;
    }

    if (frequency === '30s') {

        return 30000;
    }

    return Number(frequency) * 60000;
}

function scheduleCatChange() {

    stopCatRotation();

    if (
        !state.preferences.autoRotate ||
        !state.isRunning ||
        !state.selectedPackage ||
        !isStudyPhase()
    ) return;

    const delay = getRotationDelay();

    catChangeTimeout = setTimeout(() => {

        if (
            !state.preferences.autoRotate ||
            !state.isRunning ||
            !isStudyPhase()
        ) return;

        const available =
            catPackages[state.selectedPackage]
                .filter(
                    cat => cat !== state.currentCat
                );

        if (available.length > 0) {

            state.currentCat = available[

                Math.floor(
                    Math.random() * available.length
                )
            ];
        }

        broadcastState();

        scheduleCatChange();

    }, delay);
}

// MOTIVATIONAL MESSAGES

function stopMessageRotation() {

    clearTimeout(messageChangeTimeout);

    messageChangeTimeout = null;
}

function changeMessage() {

    if (
        !state.preferences.showMessages ||
        !state.isRunning ||
        !isStudyPhase()
    ) return;

    const available = messages.filter(

        text => text !== state.message
    );

    state.message = available[

        Math.floor(
            Math.random() * available.length
        )
    ];

    broadcastState();
}

function scheduleMessageChange() {

    stopMessageRotation();

    if (
        !state.preferences.showMessages ||
        !state.isRunning ||
        !isStudyPhase()
    ) return;

    const delay =
        Number(
            state.preferences.messageFrequency
        ) * 60000;

    messageChangeTimeout = setTimeout(() => {

        changeMessage();

        scheduleMessageChange();

    }, delay);
}

// UPDATE PERSONAL PREFERENCES

function updatePreferences(preferences) {

    const validated =
        validatePreferences(preferences);

    const previous = {
        ...state.preferences
    };

    state.preferences = {

        ...state.preferences,

        ...validated
    };

    if (
        previous.autoRotate !==
            state.preferences.autoRotate ||

        previous.rotationFrequency !==
            state.preferences.rotationFrequency
    ) {

        scheduleCatChange();
    }

    if (
        previous.showMessages !==
            state.preferences.showMessages ||

        previous.messageFrequency !==
            state.preferences.messageFrequency
    ) {

        scheduleMessageChange();
    }

    persistData();

    broadcastState();
}

// PREPARE SESSION

function prepareSession(message) {

    stopCatRotation();
    stopMessageRotation();

    startedAt = null;
    accumulatedMs = 0;
    sessionStartedAt = null;
    activeSegments = [];

    state.isRunning = false;
    state.status = 'idle';

    state.elapsedSeconds = 0;
    state.timeLeft = getDuration();

    state.message = message;

    refreshTimer();

    broadcastState();
}

// FINISH SESSION

function finishSession() {

    const wasFocus = isStudyPhase();

    const finalElapsed =
        Math.floor(getElapsedMs() / 1000);

    stopCatRotation();
    stopMessageRotation();

    recordStudySession(true);

    const notificationTitle =
        `${state.preferences.companionName} 🐾`;

    if (state.mode === 'pomodoro') {

        if (wasFocus) {

            state.completedPomodoros++;

            const longBreak =

                state.longBreakEnabled &&

                state.completedPomodoros % 4 === 0;

            state.phase = longBreak

                ? 'longBreak'

                : 'break';

            notify(

                notificationTitle,

                'Focus session completed! Time for a break.'
            );

            prepareSession(

                'Hydrate, stretch, recharge! ♡'
            );

        } else {

            state.phase = 'focus';

            notify(

                notificationTitle,

                'Break finished!'
            );

            prepareSession(

                'Ready for another session?'
            );
        }

        return;
    }

    state.status = 'finished';

    state.elapsedSeconds = finalElapsed;

    state.timeLeft =

        state.mode === 'stopwatch'

            ? finalElapsed

            : 0;

    state.message =
        'Mission paw-complished! 🐾';

    refreshTimer();

    notify(

        notificationTitle,

        'Study session completed!'
    );

    broadcastState();
}

// TIMER TICK

function tickTimer() {

    if (!state.isRunning) return;

    const previousTime = state.timeLeft;

    refreshTimer();

    if (
        state.mode !== 'stopwatch' &&
        state.timeLeft <= 0
    ) {

        finishSession();

        return;
    }

    if (previousTime !== state.timeLeft) {

        broadcastState();
    }
}

// START / PAUSE / RESUME

function toggleTimer() {

    if (state.isRunning) {

        tickTimer();

        if (!state.isRunning) return;

        closeActiveSegment();

        state.status = 'paused';

        state.message =
            'A little breather? ♡';

        stopCatRotation();
        stopMessageRotation();

        refreshTimer();

        broadcastState();

        return;
    }

    if (state.status === 'finished') {

        prepareSession(
            'Ready when you are! ♡'
        );
    }

    if (sessionStartedAt === null) {

        sessionStartedAt = Date.now();
    }

    startedAt = Date.now();

    state.isRunning = true;
    state.status = 'running';

    state.message = isStudyPhase()

        ? "You've got this! ♡"

        : 'Enjoy your little break.';

    scheduleCatChange();
    scheduleMessageChange();

    refreshTimer();

    broadcastState();
}

// RESET TIMER

function resetTimer() {

    if (state.status !== 'finished') {

        recordStudySession(false);
    }

    state.phase = 'focus';

    prepareSession(
        'Ready when you are! ♡'
    );
}

// CHANGE TIMER MODE

function setMode(mode) {

    if (
        !['pomodoro', 'stopwatch', 'custom']
            .includes(mode)
    ) return;

    if (
        state.isRunning ||
        state.status === 'paused'
    ) return;

    if (state.mode === mode) return;

    state.mode = mode;
    state.phase = 'focus';

    prepareSession(
        'Ready when you are! ♡'
    );

    persistData();
}

// UPDATE TIMER SETTINGS

function updateSettings(settings) {

    if (
        state.isRunning ||
        state.status === 'paused'
    ) return;

    if (
        !settings ||
        typeof settings !== 'object'
    ) return;

    Object.entries(settingLimits)
        .forEach(([key, limits]) => {

            if (settings[key] === undefined) return;

            const value = Number(settings[key]);

            if (!Number.isFinite(value)) return;

            state[key] = Math.max(

                limits[0],

                Math.min(
                    limits[1],
                    Math.floor(value)
                )
            );
        });

    if (
        typeof settings.longBreakEnabled ===
        'boolean'
    ) {

        state.longBreakEnabled =
            settings.longBreakEnabled;
    }

    if (
        state.customHours === 0 &&
        state.customMinutes === 0
    ) {

        state.customMinutes = 1;
    }

    prepareSession(
        'Ready when you are! ♡'
    );

    persistData();
}

// IPC COMMUNICATION

ipcMain.handle(
    'get-state',
    () => ({ ...state })
);

ipcMain.handle(
    'get-study-history',
    () => studyHistory
);

ipcMain.on(
    'toggle-timer',
    toggleTimer
);

ipcMain.on(
    'reset-timer',
    resetTimer
);

ipcMain.on('finish-timer', () => {

    if (
        state.mode === 'stopwatch' &&

        ['running', 'paused']
            .includes(state.status)
    ) {

        finishSession();
    }
});

ipcMain.on('set-mode', (event, mode) => {

    setMode(mode);
});

ipcMain.on(
    'update-settings',
    (event, settings) => {

        updateSettings(settings);
    }
);

ipcMain.on(
    'update-preferences',
    (event, preferences) => {

        updatePreferences(preferences);
    }
);

// CAT SELECTION

ipcMain.on(
    'select-cat',
    (event, packageName, cat) => {

        if (
            !Object.hasOwn(
                catPackages,
                packageName
            )
        ) return;

        if (
            !catPackages[packageName]
                .includes(cat)
        ) return;

        state.selectedPackage = packageName;

        state.currentCat = cat;

        scheduleCatChange();

        persistData();

        broadcastState();
    }
);

// SWITCH WINDOWS

ipcMain.on('open-mini', () => {

    if (!miniWindow || miniWindow.isDestroyed()) {

        createMiniWindow();

    } else {

        miniWindow.show();

        if (mainWindow) {

            mainWindow.hide();
        }

        broadcastState();
    }
});

ipcMain.on('open-dashboard', () => {

    if (mainWindow) {

        mainWindow.show();

        mainWindow.focus();
    }

    if (miniWindow) {

        miniWindow.hide();
    }

    broadcastState();
});

// MOVE MINI WINDOW

ipcMain.on(
    'move-window',
    (event, position) => {

        const win =
            BrowserWindow.fromWebContents(
                event.sender
            );

        if (
            !win ||
            win !== miniWindow ||
            win.isDestroyed()
        ) return;

        if (!position) return;

        if (
            !Number.isFinite(position.x) ||
            !Number.isFinite(position.y)
        ) return;

        win.setPosition(

            Math.round(position.x),

            Math.round(position.y)
        );
    }
);

// APPLICATION STARTUP

app.whenReady().then(() => {

    restoreData();

    createMainWindow();

    setInterval(tickTimer, 250);
});

// SAVE BEFORE EXITING

app.on('before-quit', () => {

    if (quitting) return;

    quitting = true;

    stopCatRotation();
    stopMessageRotation();

    if (state.status !== 'finished') {

        recordStudySession(false);
    }

    persistData();
});

app.on('window-all-closed', () => {

    app.quit();
});
