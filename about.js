(() => {

    // APPLICATION INFORMATION

    const appInfo = {
        name: 'Application Name',
        version: '1.0.1',
        tagline: 'Made for curious minds.',
        year: 2026
    };

    // HOW TO USE CONTENT

    const instructions = [

        {
            title: 'Choose your companion',

            description: `
                Explore the available cat collections
                and select your preferred companion.
                You can also enable automatic switching
                between cats within your selected collection
                through Settings.
            `
        },

        {
            title: 'Set up your study timer',

            description: `
                Choose between Pomodoro, Stopwatch
                and Custom Timer modes. Adjust your focus
                duration and break intervals according
                to your preferences. Use the Start,
                Pause, Resume and Reset controls to
                manage your study sessions.
            `
        },

        {
            title: 'Switch to desktop mode',

            description: `
                Select the Switch to Desktop Companion
                button to display your floating companion
                above other applications. Click and hold
                the companion to move it around your screen.
                Hover over it to access the timer controls
                or return to the main dashboard.
            `
        },

        {
            title: 'Track your study progress',

            description: `
                Visit the Progress section to view
                your total study duration, completed
                sessions, weekly and monthly activity,
                study mode breakdown and session history.
                Finish or reset your current session
                to record your study time.
            `
        },

        {
            title: 'Personalize your experience',

            description: `
                Open Settings to customize your companion's
                name, size, opacity, switching frequency,
                motivational messages and session
                notifications.
            `
        },

        {
            title: 'How is your data stored?',

            description: `
                Your study history and preferences
                are stored locally on your device.
                The existing core features work without
                an internet connection or an account.
            `
        }

    ];

    // CREATE ABOUT SECTION
    function createAboutSection() {

        const section = document.createElement('section');

        section.id = 'about';

        section.className = 'about-section';

        section.innerHTML = `

            <div class="about-heading">

                <h2>How to use</h2>

                <p class="section-description">
                    Everything you need to get started.
                </p>

            </div>

            <div class="about-accordion">

                ${instructions.map((item, index) => `

                    <article class="accordion-item">

                        <button
                            type="button"
                            class="accordion-trigger"
                            id="accordion-trigger-${index}"
                            aria-expanded="false"
                            aria-controls="accordion-content-${index}">

                            <span class="accordion-number">
                                ${String(index + 1).padStart(2, '0')}
                            </span>

                            <span class="accordion-title">
                                ${item.title}
                            </span>

                            <span class="accordion-icon"
                                  aria-hidden="true">
                            </span>

                        </button>

                        <div
                            class="accordion-content"
                            id="accordion-content-${index}"
                            role="region"
                            aria-labelledby="accordion-trigger-${index}"
                            aria-hidden="true">

                            <div class="accordion-inner">

                                <p>${item.description}</p>

                            </div>

                        </div>

                    </article>

                `).join('')}

            </div>

        `;

        return section;
    }

    // ACCORDION FUNCTIONALITY

    function initializeAccordion(section) {

        const items = section.querySelectorAll(
            '.accordion-item'
        );

        items.forEach(item => {

            const trigger = item.querySelector(
                '.accordion-trigger'
            );

            const content = item.querySelector(
                '.accordion-content'
            );

            trigger.addEventListener('click', () => {

                const isOpen = item.classList.toggle(
                    'expanded'
                );

                trigger.setAttribute(
                    'aria-expanded',
                    String(isOpen)
                );

                content.setAttribute(
                    'aria-hidden',
                    String(!isOpen)
                );

            });

        });

    }

    // CREATE FOOTER

    function createFooter() {

        const footer = document.createElement('footer');

        footer.id = 'appFooter';

        footer.className = 'app-footer';

        footer.innerHTML = `

            <div class="footer-content">

                <div class="footer-brand">

                    <a href="#home" class="footer-logo">
                        ${appInfo.name}
                    </a>

                    <p class="footer-tagline">
                        ${appInfo.tagline}
                    </p>

                </div>

                <div class="footer-information">

                    <p class="footer-version">
                        Version ${appInfo.version}
                    </p>

                    <p class="footer-credit">
                        Designed &amp; Developed
                    </p>

                </div>

            </div>

            <div class="footer-bottom">

                <p>
                    &copy; ${appInfo.year} ${appInfo.name}.
                    All rights reserved.
                </p>

            </div>

        `;

        return footer;
    }

    // LOAD STYLESHEET

    function loadStylesheet() {

        if (document.getElementById('aboutStylesheet')) {
            return;
        }

        const stylesheet = document.createElement('link');

        stylesheet.id = 'aboutStylesheet';

        stylesheet.rel = 'stylesheet';

        stylesheet.href = 'about.css';

        document.head.appendChild(stylesheet);
    }

    // INITIALIZE ABOUT SECTION

    function initializeAbout() {

        if (document.getElementById('about')) {
            return;
        }

        const main = document.querySelector('main');

        if (!main) return;

        loadStylesheet();

        const aboutSection = createAboutSection();

        main.appendChild(aboutSection);

        initializeAccordion(aboutSection);

        if (!document.getElementById('appFooter')) {

            const footer = createFooter();

            main.after(footer);
        }

        // Settings section.

        const observer = new MutationObserver(() => {

            if (main.lastElementChild !== aboutSection) {

                main.appendChild(aboutSection);
            }

        });

        observer.observe(main, {
            childList: true
        });

    }

    // START

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeAbout,
            { once: true }
        );

    } else {

        initializeAbout();
    }

})();