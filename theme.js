(() => {

    const STORAGE_KEY = 'study-companion-theme';

    const root = document.documentElement;

    const icons = {

        moon: `
            <svg width="20" height="20"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">

                <path d="M20.9 13.35
                         A9 9 0 0 1 10.65 3.1
                         A9 9 0 1 0 20.9 13.35Z"/>

            </svg>
        `,

        sun: `
            <svg width="20" height="20"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 aria-hidden="true">

                <circle cx="12" cy="12" r="4"/>

                <path d="M12 2v2
                         M12 20v2
                         M2 12h2
                         M20 12h2
                         M4.93 4.93l1.42 1.42
                         M17.65 17.65l1.42 1.42
                         M4.93 19.07l1.42-1.42
                         M17.65 6.35l1.42-1.42"/>

            </svg>
        `

    };

    // LOAD SAVED THEME

    function getSavedTheme() {

        try {

            return localStorage.getItem(STORAGE_KEY)
                === 'dark'
                ? 'dark'
                : 'light';

        } catch (error) {

            console.error(
                'Could not load theme:',
                error
            );

            return 'light';

        }

    }


    let currentTheme = getSavedTheme();

    root.dataset.theme = currentTheme;

    // LOAD THEME STYLESHEET

    function loadStylesheet() {

        if (document.getElementById('themeStylesheet')) {

            return;

        }

        const stylesheet =
            document.createElement('link');

        stylesheet.id = 'themeStylesheet';

        stylesheet.rel = 'stylesheet';

        stylesheet.href = 'theme.css';

        document.head.appendChild(stylesheet);

    }

    loadStylesheet();

    // UPDATE THEME BUTTON

    function updateThemeButton() {

        const button =
            document.getElementById('themeToggle');

        if (!button) return;

        const isDark = currentTheme === 'dark';

        button.innerHTML = isDark
            ? icons.sun
            : icons.moon;

        button.title = isDark
            ? 'Switch to light mode'
            : 'Switch to dark mode';

        button.setAttribute(
            'aria-label',
            'Dark mode'
        );

        button.setAttribute(
            'aria-pressed',
            String(isDark)
        );

    }

    // APPLY AND SAVE THEME

    function applyTheme(theme) {

        currentTheme = theme === 'dark'
            ? 'dark'
            : 'light';

        root.dataset.theme = currentTheme;

        try {

            localStorage.setItem(
                STORAGE_KEY,
                currentTheme
            );

        } catch (error) {

            console.error(
                'Could not save theme:',
                error
            );

        }

        updateThemeButton();

    }

    // CREATE NAVIGATION BUTTON

    function createThemeButton() {

        if (document.getElementById('themeToggle')) {

            return;

        }

        const navbar =
            document.querySelector('.navbar');

        if (!navbar) return;

        const button =
            document.createElement('button');

        button.id = 'themeToggle';

        button.className = 'theme-toggle';

        button.type = 'button';

        navbar.appendChild(button);

        updateThemeButton();

        button.addEventListener('click', () => {

            applyTheme(

                currentTheme === 'dark'
                    ? 'light'
                    : 'dark'

            );

        });

    }
    // INITIALIZE
    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            createThemeButton,
            { once: true }
        );

    } else {

        createThemeButton();

    }

})();