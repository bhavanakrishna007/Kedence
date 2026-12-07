const timer =
    document.getElementById('timer');

const message =
    document.getElementById('message');

const mainCat =
    document.getElementById('mainCat');

const mainCatName =
    document.getElementById('mainCatName');

const startBtn =
    document.getElementById('startBtn');

const resetBtn =
    document.getElementById('resetBtn');

const finishBtn =
    document.getElementById('finishBtn');

const desktopBtn =
    document.getElementById('desktopBtn');

const sessionStatus =
    document.getElementById('sessionStatus');

const sessionCount =
    document.getElementById('sessionCount');

const modeButtons =
    document.querySelectorAll('.mode-btn');

const pomodoroSettings =
    document.getElementById('pomodoroSettings');

const customSettings =
    document.getElementById('customSettings');

const stopwatchDescription =
    document.getElementById('stopwatchDescription');

const collectionCards =
    document.querySelectorAll('.collection-card');

const packageModal =
    document.getElementById('packageModal');

const packageTitle =
    document.getElementById('packageTitle');

const packageCats =
    document.getElementById('packageCats');

const closePackage =
    document.getElementById('closePackage');

const settingIds = [

    'focusMinutes',
    'breakMinutes',
    'longBreakMinutes',
    'customHours',
    'customMinutes',
    'longBreakEnabled'

];

let currentState = null;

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

const packageNames = {

    pixel: 'Pixel Cats',

    sticker: 'Sticker Cats',

    kawaii: 'Mochi Cats'

};


// =====================================
// FORMAT TIMER
// =====================================

function formatTime(totalSeconds) {

    const hours =
        Math.floor(totalSeconds / 3600);

    const minutes =
        Math.floor(
            (totalSeconds % 3600) / 60
        );

    const seconds =
        totalSeconds % 60;

    const pad = number =>
        String(number).padStart(2, '0');

    return hours > 0

        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`

        : `${pad(minutes)}:${pad(seconds)}`;

}


// =====================================
// RENDER APPLICATION STATE
// =====================================

function renderState(state) {

    currentState = state;

    const preferences =
        state.preferences || {};

    const companionName =
        preferences.companionName || 'Mochi';


    // Display customized cat name

    mainCatName.textContent =
        companionName;


    // Timer

    timer.textContent =
        formatTime(state.timeLeft);


    // Motivational message

    message.textContent =
        state.message;

    message.classList.toggle(

        'hidden',

        preferences.showMessages === false

    );


    // Cat image

    mainCat.alt = companionName;

    mainCat.title = companionName;

    if (
        mainCat.getAttribute('src') !==
        state.currentCat
    ) {

        mainCat.src = state.currentCat;

    }


    // Lock settings during sessions

    const locked =

        state.isRunning ||

        state.status === 'paused';

    modeButtons.forEach(button => {

        button.classList.toggle(

            'active',

            button.dataset.mode === state.mode

        );

        button.disabled = locked;

    });


    // Display relevant timer settings

    pomodoroSettings.classList.toggle(

        'hidden',

        state.mode !== 'pomodoro'

    );

    customSettings.classList.toggle(

        'hidden',

        state.mode !== 'custom'

    );

    stopwatchDescription.classList.toggle(

        'hidden',

        state.mode !== 'stopwatch'

    );

    sessionCount.classList.toggle(

        'hidden',

        state.mode !== 'pomodoro'

    );

    sessionCount.textContent =

        `${state.completedPomodoros} Pomodoros completed`;


    // Session status

    let statusText = 'Focus session';

    if (state.mode === 'stopwatch') {

        statusText = 'Stopwatch';

    }

    if (state.mode === 'custom') {

        statusText = 'Custom session';

    }

    if (state.phase === 'break') {

        statusText = 'Short break';

    }

    if (state.phase === 'longBreak') {

        statusText = 'Long break';

    }

    if (state.status === 'paused') {

        statusText += ' · Paused';

    }

    if (state.status === 'finished') {

        statusText = 'Session completed';

    }

    sessionStatus.textContent = statusText;


    // Start / Pause / Resume

    startBtn.textContent =

        state.isRunning

            ? 'Pause'

            : state.status === 'paused'

                ? 'Resume'

                : state.phase !== 'focus'

                    ? 'Start Break'

                    : 'Start';


    // Finish button

    finishBtn.classList.toggle(

        'hidden',

        state.mode !== 'stopwatch'

    );

    finishBtn.disabled = !locked;


    // Update timer settings

    settingIds.forEach(id => {

        const input =
            document.getElementById(id);

        input.disabled = locked;

        if (
            document.activeElement === input &&
            !locked
        ) return;

        if (input.type === 'checkbox') {

            input.checked = state[id];

        } else {

            input.value = state[id];

        }

    });


    // Selected cat collection

    collectionCards.forEach(card => {

        card.classList.toggle(

            'selected',

            card.dataset.package ===
                state.selectedPackage

        );

    });

}

// TIMER CONTROLS

modeButtons.forEach(button => {

    button.addEventListener('click', () => {

        window.catControls.setMode(
            button.dataset.mode
        );

    });

});


settingIds.forEach(id => {

    const input =
        document.getElementById(id);

    input.addEventListener('change', () => {

        window.catControls.updateSettings({

            [id]: input.type === 'checkbox'

                ? input.checked

                : Number(input.value)

        });

    });

});


startBtn.addEventListener('click', () => {

    window.catControls.toggleTimer();

});


resetBtn.addEventListener('click', () => {

    window.catControls.resetTimer();

});


finishBtn.addEventListener('click', () => {

    window.catControls.finishTimer();

});


desktopBtn.addEventListener('click', () => {

    window.catControls.openMini();

});


// CAT COLLECTION GALLERY

function openPackage(packageName) {

    if (!catPackages[packageName]) return;

    packageTitle.textContent =
        packageNames[packageName];

    packageCats.innerHTML = '';

    catPackages[packageName]
        .forEach((cat, index) => {

            const option =
                document.createElement('button');

            option.className = 'cat-option';

            option.type = 'button';

            const image =
                document.createElement('img');

            image.src = cat;

            image.alt = `Cat ${index + 1}`;

            image.draggable = false;

            const label =
                document.createElement('span');

            label.textContent =
                `Choose Cat ${index + 1}`;

            option.appendChild(image);

            option.appendChild(label);

            if (currentState?.currentCat === cat) {

                option.classList.add('selected');

            }

            option.addEventListener('click', () => {

                window.catControls.selectCat(

                    packageName,

                    cat

                );

                closeGallery();

            });

            packageCats.appendChild(option);

        });

    packageModal.classList.add('open');

}


function closeGallery() {

    packageModal.classList.remove('open');

}


collectionCards.forEach(card => {

    card.addEventListener('click', () => {

        openPackage(
            card.dataset.package
        );

    });

});


closePackage.addEventListener(
    'click',
    closeGallery
);


packageModal.addEventListener('click', event => {

    if (event.target === packageModal) {

        closeGallery();

    }

});


document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        closeGallery();

    }

});


document.addEventListener('dragstart', event => {

    event.preventDefault();

});


// LOAD SETTINGS SECTION

function loadSettingsSection() {

    if (document.getElementById('settings')) {

        return;

    }

    const script =
        document.createElement('script');

    script.src = 'settings.js';

    script.onerror = () => {

        console.error(
            'Could not load settings.js'
        );

    };

    document.body.appendChild(script);

}


// INITIALIZE APPLICATION

if (window.catControls) {

    window.catControls.onStateUpdate(
        renderState
    );

    window.catControls.getState()
        .then(state => {

            renderState(state);

            desktopBtn.disabled = false;

        });

    loadSettingsSection();

} else {

    console.error(
        'Electron preload bridge unavailable.'
    );

    document.querySelectorAll('button,input')
        .forEach(element => {

            element.disabled = true;

        });

}