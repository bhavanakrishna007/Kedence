
(() => {

    const defaults = {
        size: 'small',
        opacity: 100
    };

    const previewSizes = {
        small: 75,
        medium: 105,
        large: 135
    };

    function createAppearancePanel() {

        const settings =
            document.getElementById('settings');

        if (!settings) return false;

        if (
            document.getElementById('appearancePanel')
        ) return true;

        const panel =
            document.createElement('div');

        panel.id = 'appearancePanel';

        panel.className = 'settings-panel';

        panel.innerHTML = `

            <h3>Desktop appearance</h3>

            <div class="appearance-preview">

                <img id="appearanceCat"
                     src="assets/cat-sticker.png"
                     alt="Desktop companion preview">

                <strong id="appearanceTimer">
                    25:00
                </strong>

                <p id="appearanceMessage">
                    You've got this! ♡
                </p>

            </div>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="companionSize">
                        Companion size
                    </label>

                    <p>
                        Choose how large your floating
                        companion appears.
                    </p>

                </div>

                <select id="companionSize"
                        class="preference-select">

                    <option value="small">
                        Small
                    </option>

                    <option value="medium">
                        Medium
                    </option>

                    <option value="large">
                        Large
                    </option>

                </select>

            </div>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="companionOpacity">
                        Cat opacity
                    </label>

                    <p>
                        Adjust transparency without
                        affecting timer readability.
                    </p>

                </div>

                <div class="opacity-control">

                    <input type="range"
                           id="companionOpacity"
                           min="30"
                           max="100"
                           step="5"
                           value="100">

                    <span id="opacityValue">
                        100%
                    </span>

                </div>

            </div>

            <div class="settings-footer">

                <button type="button"
                        id="restoreAppearance">

                    Restore appearance defaults

                </button>

                <span id="appearanceStatus">
                    Preferences save automatically
                </span>

            </div>
        `;

        const footer =
            settings.querySelector('.settings-footer');

        settings.insertBefore(panel, footer);

        const style = document.createElement('style');

        style.textContent = `

            .appearance-preview {
                min-height: 220px;
                background: #F5EAF5;
                border-radius: 18px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 20px;
                margin-bottom: 10px;
            }

            #appearanceCat {
                width: 75px;
                height: 75px;
                object-fit: contain;
                transition: width .2s ease,
                            height .2s ease,
                            opacity .2s ease;
            }

            #appearanceTimer {
                font-size: 24px;
                font-variant-numeric: tabular-nums;
            }

            #appearanceMessage {
                font-size: 12px;
                color: var(--secondary-text);
                margin-top: 5px;
            }

            .opacity-control {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            #companionOpacity {
                width: 140px;
                accent-color: #A98AC7;
                cursor: pointer;
            }

            #opacityValue {
                min-width: 40px;
                font-size: 13px;
            }

            #restoreAppearance {
                padding: 10px 16px;
                background: transparent;
                border: 1px solid #D8B9E3;
                border-radius: 10px;
                font-size: 12px;
            }

            #restoreAppearance:hover {
                background: #F5EAF5;
            }

            #appearanceStatus {
                font-size: 12px;
                color: var(--secondary-text);
            }

            #appearancePanel .settings-footer {
                margin-top: 15px;
            }
        `;

        document.head.appendChild(style);

        const sizeInput =
            document.getElementById('companionSize');

        const opacityInput =
            document.getElementById('companionOpacity');

        const opacityValue =
            document.getElementById('opacityValue');

        const cat =
            document.getElementById('appearanceCat');

        const status =
            document.getElementById('appearanceStatus');

        let currentAppearance = {
            ...defaults
        };

        function renderAppearance(appearance) {

            currentAppearance = {
                ...defaults,
                ...appearance
            };

            const size =
                previewSizes[currentAppearance.size]
                || 75;

            sizeInput.value =
                currentAppearance.size;

            opacityInput.value =
                currentAppearance.opacity;

            opacityValue.textContent =
                `${currentAppearance.opacity}%`;

            cat.style.width = `${size}px`;

            cat.style.height = `${size}px`;

            cat.style.opacity =
                currentAppearance.opacity / 100;

            const timer =
                document.getElementById('appearanceTimer');

            timer.style.fontSize =

                currentAppearance.size === 'large'

                    ? '30px'

                    : currentAppearance.size === 'medium'

                        ? '27px'

                        : '22px';
        }

        async function updateAppearance(data) {

            try {

                const result =
                    await window.catControls
                        .updateAppearance(data);

                renderAppearance(
                    result.appearance
                );

                status.textContent = result.saved

                    ? 'Preferences saved ♡'

                    : 'Could not save preferences';

            } catch (error) {

                status.textContent =
                    'Could not update appearance';

                console.error(error);
            }
        }

        sizeInput.addEventListener('change', () => {

            updateAppearance({
                size: sizeInput.value
            });
        });

        opacityInput.addEventListener('input', () => {

            const value =
                Number(opacityInput.value);

            opacityValue.textContent =
                `${value}%`;

            cat.style.opacity =
                value / 100;
        });

        opacityInput.addEventListener('change', () => {

            updateAppearance({
                opacity: Number(opacityInput.value)
            });
        });

        document.getElementById('restoreAppearance')
            .addEventListener('click', () => {

                updateAppearance(defaults);
            });

        function renderCat(state) {

            if (
                cat.getAttribute('src') !==
                state.currentCat
            ) {

                cat.src = state.currentCat;
            }

            const message =
                document.getElementById(
                    'appearanceMessage'
                );

            message.classList.toggle(

                'hidden',

                state.preferences?.showMessages === false
            );

            message.textContent = state.message;
        }

        window.catControls.onStateUpdate(renderCat);

        window.catControls.getState()
            .then(renderCat);

        window.catControls.onAppearanceUpdate(
            renderAppearance
        );

        window.catControls.getAppearance()
            .then(renderAppearance)
            .catch(error => {

                status.textContent =
                    'Appearance service unavailable';

                console.error(error);
            });

        return true;
    }

    if (!createAppearancePanel()) {

        const observer = new MutationObserver(() => {

            if (createAppearancePanel()) {

                observer.disconnect();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

})();
