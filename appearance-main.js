
const {
    app,
    ipcMain,
    BrowserWindow,
    screen
} = require('electron');

const fs = require('fs');
const path = require('path');

const defaults = {
    size: 'small',
    opacity: 100
};

const sizes = {
    small: {
        width: 135,
        height: 150
    },

    medium: {
        width: 175,
        height: 195
    },

    large: {
        width: 215,
        height: 240
    }
};

let appearance = { ...defaults };

function storagePath() {

    return path.join(
        app.getPath('userData'),
        'mochi-appearance.json'
    );
}

function validate(data) {

    const result = {};

    if (!data || typeof data !== 'object') {
        return result;
    }

    if (Object.hasOwn(sizes, data.size)) {

        result.size = data.size;
    }

    if (
        typeof data.opacity === 'number' &&
        Number.isFinite(data.opacity)
    ) {

        result.opacity = Math.max(
            30,
            Math.min(100, Math.round(data.opacity))
        );
    }

    return result;
}

function loadAppearance() {

    try {

        if (fs.existsSync(storagePath())) {

            const data = JSON.parse(
                fs.readFileSync(storagePath(), 'utf8')
            );

            appearance = {
                ...defaults,
                ...validate(data)
            };
        }

    } catch (error) {

        console.error(
            'Could not load appearance:',
            error
        );
    }
}

function saveAppearance() {

    try {

        const file = storagePath();
        const temporary = file + '.tmp';

        fs.mkdirSync(path.dirname(file), {
            recursive: true
        });

        fs.writeFileSync(
            temporary,
            JSON.stringify(appearance, null, 2),
            'utf8'
        );

        fs.renameSync(temporary, file);

        return true;

    } catch (error) {

        console.error(
            'Could not save appearance:',
            error
        );

        return false;
    }
}

function isMiniWindow(win) {

    if (
        !win ||
        win.isDestroyed() ||
        win.webContents.isDestroyed()
    ) return false;

    return win.webContents.getURL()
        .endsWith('/mini.html');
}

function resizeMiniWindow(win) {

    if (!isMiniWindow(win)) return;

    const size = sizes[appearance.size];

    const bounds = win.getBounds();

    const display = screen.getDisplayMatching(bounds);

    const area = display.workArea;

    const x = Math.max(
        area.x,
        Math.min(
            bounds.x,
            area.x + area.width - size.width
        )
    );

    const y = Math.max(
        area.y,
        Math.min(
            bounds.y,
            area.y + area.height - size.height
        )
    );

    win.setBounds({
        x,
        y,
        width: size.width,
        height: size.height
    });
}

function broadcastAppearance() {

    BrowserWindow.getAllWindows()
        .forEach(win => {

            if (
                win.isDestroyed() ||
                win.webContents.isDestroyed()
            ) return;

            if (isMiniWindow(win)) {

                resizeMiniWindow(win);
            }

            win.webContents.send(
                'appearance-update',
                appearance
            );
        });
}

app.whenReady().then(loadAppearance);

app.on(
    'browser-window-created',
    (event, win) => {

        win.webContents.on(
            'did-finish-load',
            () => {

                if (isMiniWindow(win)) {

                    resizeMiniWindow(win);
                }

                if (!win.isDestroyed()) {

                    win.webContents.send(
                        'appearance-update',
                        appearance
                    );
                }
            }
        );
    }
);

ipcMain.handle(
    'get-appearance',
    () => ({ ...appearance })
);

ipcMain.handle(
    'update-appearance',
    (event, data) => {

        appearance = {
            ...appearance,
            ...validate(data)
        };

        const saved = saveAppearance();

        broadcastAppearance();

        return {
            saved,
            appearance
        };
    }
);

// Start the existing application.

require('./main.js');
