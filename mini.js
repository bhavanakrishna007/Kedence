const companion =
    document.getElementById('companion');

const miniCat =
    document.getElementById('miniCat');

const miniCatName =
    document.getElementById('miniCatName');

const miniTimer =
    document.getElementById('miniTimer');

const miniMessage =
    document.getElementById('miniMessage');

const miniStart =
    document.getElementById('miniStart');

const miniReset =
    document.getElementById('miniReset');

const miniFinish =
    document.getElementById('miniFinish');

const dashboardBtn =
    document.getElementById('dashboardBtn');


// FORMAT TIMER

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

// RENDER TIMER AND CAT

function renderState(state) {

    const preferences =
        state.preferences || {};

    const companionName =
        preferences.companionName || 'Mochi';


    // Display customized cat name

    miniCatName.textContent =
        companionName;

    miniCatName.title =
        companionName;


    // Timer display

    miniTimer.textContent =
        formatTime(state.timeLeft);

    miniTimer.classList.toggle(

        'long-time',

        state.timeLeft >= 3600

    );

    miniTimer.classList.toggle(

        'break-time',

        state.phase !== 'focus'

    );

    miniTimer.title =

        state.phase !== 'focus'

            ? 'Break time'

            : state.mode;


    // Cat image

    miniCat.alt = companionName;

    companion.title = companionName;

    if (
        miniCat.getAttribute('src') !==
        state.currentCat
    ) {

        miniCat.src = state.currentCat;

    }


    // Motivational message

    miniMessage.textContent =
        state.message;

    miniMessage.classList.toggle(

        'hidden',

        preferences.showMessages === false

    );


    // Start / Pause / Resume

    miniStart.textContent =

        state.isRunning

            ? 'Pause'

            : state.status === 'paused'

                ? 'Resume'

                : 'Start';


    // Finish button

    miniFinish.classList.toggle(

        'hidden',

        state.mode !== 'stopwatch'

    );

    miniFinish.disabled = !(

        state.isRunning ||

        state.status === 'paused'

    );

}

// APPEARANCE SETTINGS
function renderAppearance(appearance) {

    const allowedSizes = [

        'small',

        'medium',

        'large'

    ];

    const size =

        allowedSizes.includes(appearance.size)

            ? appearance.size

            : 'small';

    document.body.dataset.size = size;

    const opacity = Math.max(

        30,

        Math.min(

            100,

            Number(appearance.opacity) || 100

        )

    );

    document.documentElement.style.setProperty(

        '--cat-opacity',

        opacity / 100

    );

}

// INITIALIZE

window.catControls.onStateUpdate(
    renderState
);

window.catControls.getState()
    .then(renderState);

window.catControls.onAppearanceUpdate(
    renderAppearance
);

window.catControls.getAppearance()
    .then(renderAppearance)
    .catch(console.error);


// MINI CONTROLS

miniStart.addEventListener('click', () => {

    window.catControls.toggleTimer();

    miniStart.blur();

});


miniReset.addEventListener('click', () => {

    window.catControls.resetTimer();

    miniReset.blur();

});


miniFinish.addEventListener('click', () => {

    window.catControls.finishTimer();

    miniFinish.blur();

});


dashboardBtn.addEventListener('click', () => {

    window.catControls.openDashboard();

    dashboardBtn.blur();

});


// =====================================
// DRAGGING FUNCTIONALITY
// =====================================

let isDragging = false;

let offsetX = 0;

let offsetY = 0;

let activePointer = null;


companion.addEventListener(

    'pointerdown',

    event => {

        if (

            event.button !== 0 ||

            event.target.closest('button')

        ) return;

        event.preventDefault();

        isDragging = true;

        activePointer = event.pointerId;

        offsetX =
            event.screenX - window.screenX;

        offsetY =
            event.screenY - window.screenY;

        companion.setPointerCapture(
            event.pointerId
        );

    }

);


companion.addEventListener(

    'pointermove',

    event => {

        if (

            !isDragging ||

            event.pointerId !== activePointer

        ) return;

        if ((event.buttons & 1) === 0) {

            stopDragging();

            return;

        }

        window.catControls.moveWindow(

            event.screenX - offsetX,

            event.screenY - offsetY

        );

    }

);


function stopDragging() {

    isDragging = false;

    if (

        activePointer !== null &&

        companion.hasPointerCapture(
            activePointer
        )

    ) {

        companion.releasePointerCapture(
            activePointer
        );

    }

    activePointer = null;

}


companion.addEventListener(

    'pointerup',

    stopDragging

);


companion.addEventListener(

    'pointercancel',

    stopDragging

);


companion.addEventListener(

    'lostpointercapture',

    () => {

        isDragging = false;

        activePointer = null;

    }

);


window.addEventListener(

    'blur',

    stopDragging

);


document.addEventListener(

    'dragstart',

    event => {

        event.preventDefault();

    }

);