
(() => {

    const defaults = {
        companionName: 'Mochi',
        autoRotate: true,
        rotationFrequency: 'random',
        showMessages: true,
        messageFrequency: '5',
        notificationsEnabled: true
    };

    const main = document.querySelector('main');

    const section = document.createElement('section');

    section.id = 'settings';
    section.className = 'settings-section';

    section.innerHTML = `

        <h2>Settings</h2>

        <p class="section-description">
            A little companion, your way.
        </p>

        <div class="settings-preview">

            <img id="settingsCat"
                 src="assets/cat-sticker.png"
                 alt="Your companion">

            <h3 id="previewName">Mochi</h3>

            <p id="previewMessage">
                Ready when you are! ♡
            </p>

        </div>

        <div class="settings-panel">

            <h3>Personalization</h3>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="companionName">
                        Companion name
                    </label>

                    <p>Give your little cat a name.</p>

                </div>

                <input id="companionName"
                       class="preference-input"
                       maxlength="24"
                       placeholder="Mochi">

            </div>

        </div>

        <div class="settings-panel">

            <h3>Cat behaviour</h3>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="autoRotate">
                        Automatically switch cats
                    </label>

                    <p>
                        Rotate cats within your selected
                        collection while studying.
                    </p>

                </div>

                <input type="checkbox"
                       id="autoRotate"
                       class="preference-switch">

            </div>

            <div class="preference-row"
                 id="rotationFrequencyRow">

                <div class="preference-details">

                    <label for="rotationFrequency">
                        Switching frequency
                    </label>

                    <p>Choose when your cat changes.</p>

                </div>

                <select id="rotationFrequency"
                        class="preference-select">

                    <option value="random">
                        Randomly every 2–5 minutes
                    </option>

                    <option value="30s">
                        Every 30 seconds
                    </option>

                    <option value="1">
                        Every minute
                    </option>

                    <option value="5">
                        Every 5 minutes
                    </option>

                    <option value="10">
                        Every 10 minutes
                    </option>

                </select>

            </div>

        </div>

        <div class="settings-panel">

            <h3>Messages and notifications</h3>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="showMessages">
                        Motivational messages
                    </label>

                    <p>
                        Little reminders from your companion.
                    </p>

                </div>

                <input type="checkbox"
                       id="showMessages"
                       class="preference-switch">

            </div>

            <div class="preference-row"
                 id="messageFrequencyRow">

                <div class="preference-details">

                    <label for="messageFrequency">
                        Message frequency
                    </label>

                    <p>
                        Choose how often messages change.
                    </p>

                </div>

                <select id="messageFrequency"
                        class="preference-select">

                    <option value="1">
                        Every minute
                    </option>

                    <option value="3">
                        Every 3 minutes
                    </option>

                    <option value="5">
                        Every 5 minutes
                    </option>

                    <option value="10">
                        Every 10 minutes
                    </option>

                </select>

            </div>

            <div class="preference-row">

                <div class="preference-details">

                    <label for="notificationsEnabled">
                        Session notifications
                    </label>

                    <p>
                        Receive an alert when a timer ends.
                    </p>

                </div>

                <input type="checkbox"
                       id="notificationsEnabled"
                       class="preference-switch">

            </div>

        </div>

        <div class="settings-footer">

            <button id="restorePreferences"
                    type="button">

                Restore default settings

            </button>

            <span id="settingsStatus">
                Preferences save automatically
            </span>

        </div>

    `;

    main.appendChild(section);

    const nav = document.querySelector('.navbar nav');

    const settingsLink = document.createElement('a');

    settingsLink.href = '#settings';
    settingsLink.textContent = 'Settings';

    const aboutLink = nav.querySelector(
        'a[href="#about"]'
    );

    nav.insertBefore(settingsLink, aboutLink);

    const stylesheet = document.createElement('link');

    stylesheet.rel = 'stylesheet';
    stylesheet.href = 'settings.css';

    document.head.appendChild(stylesheet);

    function renderPreferences(state) {

        const preferences = {
            ...defaults,
            ...state.preferences
        };

        Object.keys(defaults).forEach(key => {

            const input = document.getElementById(key);

            if (input.type === 'checkbox') {

                input.checked = preferences[key];

            } else if (document.activeElement !== input) {

                input.value = preferences[key];
            }
        });

        document.getElementById('previewName')
            .textContent = preferences.companionName;

        document.getElementById('settingsCat')
            .src = state.currentCat;

        document.getElementById('previewMessage')
            .textContent = state.message;

        document.getElementById('previewMessage')
            .classList.toggle(
                'hidden',
                !preferences.showMessages
            );

        document.getElementById('message')
            .classList.toggle(
                'hidden',
                !preferences.showMessages
            );

        document.getElementById('rotationFrequencyRow')
            .classList.toggle(
                'hidden',
                !preferences.autoRotate
            );

        document.getElementById('messageFrequencyRow')
            .classList.toggle(
                'hidden',
                !preferences.showMessages
            );
    }

    Object.keys(defaults).forEach(key => {

        const input = document.getElementById(key);

        input.addEventListener('change', () => {

            const value = input.type === 'checkbox'
                ? input.checked
                : input.value;

            window.catControls.updatePreferences({
                [key]: value
            });
        });
    });

    document.getElementById('restorePreferences')
        .addEventListener('click', () => {

            window.catControls.updatePreferences({
                ...defaults
            });
        });

    if (window.catControls) {

        window.catControls.onStateUpdate(
            renderPreferences
        );

        window.catControls.getState()
            .then(renderPreferences);
    }

})();
