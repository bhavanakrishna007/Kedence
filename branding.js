(() => {

    const appInfo = {
        name: 'Kedence',
        displayName: 'kedence.',
        tagline: 'Find your rhythm.',
        version: '1.0.1',
        year: 2026
    };

    const catLogo = `
        <svg
            class="kedence-logo-icon"
            viewBox="0 0 120 130"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false">

            <path
                d="M45 111
                   C24 114 15 101 24 91
                   C32 82 44 93 34 99

                   M45 111
                   C29 94 34 76 49 62
                   C39 55 39 43 44 34
                   L42 13
                   L58 25
                   Q67 22 75 27
                   L90 15
                   L87 37
                   C99 53 85 64 72 65
                   C81 81 84 101 76 111
                   L45 111

                   M59 80
                   Q50 93 56 110

                   M72 65
                   Q61 76 66 110"

                fill="none"
                stroke="currentColor"
                stroke-width="3.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />

        </svg>
    `;

    function loadStylesheet() {

        if (document.getElementById('brandingStylesheet')) {
            return;
        }

        const stylesheet = document.createElement('link');

        stylesheet.id = 'brandingStylesheet';
        stylesheet.rel = 'stylesheet';
        stylesheet.href = 'branding.css';

        document.head.appendChild(stylesheet);

    }

    function updateNavbar() {

        const logo = document.querySelector('.navbar .logo');

        if (!logo) return;

        if (logo.dataset.branded === 'true') return;

        logo.classList.add('kedence-brand');

        logo.innerHTML = `
            ${catLogo}

            <span class="kedence-brand-name">
                ${appInfo.displayName}
            </span>
        `;

        logo.setAttribute('aria-label', 'Kedence Home');

        logo.dataset.branded = 'true';

    }

    function updateFooter() {

        const footer = document.getElementById('appFooter');

        if (!footer) return;

        if (footer.dataset.branded === 'true') return;

        const logo = footer.querySelector('.footer-logo');

        const tagline = footer.querySelector('.footer-tagline');

        const version = footer.querySelector('.footer-version');

        const copyright = footer.querySelector('.footer-bottom p');

        if (logo) {

            logo.classList.add('kedence-footer-brand');

            logo.innerHTML = `
                ${catLogo}

                <span class="kedence-brand-name">
                    ${appInfo.displayName}
                </span>
            `;

            logo.setAttribute('aria-label', 'Kedence Home');

        }

        if (tagline) {

            tagline.textContent = appInfo.tagline;

        }

        if (version) {

            version.textContent =
                `Version ${appInfo.version}`;

        }

        if (copyright) {

            copyright.textContent =
                `© ${appInfo.year} ${appInfo.name}. All rights reserved.`;

        }

        footer.dataset.branded = 'true';

    }

    function initializeBranding() {

        document.title = 'Kedence | Study Companion';

        loadStylesheet();

        updateNavbar();

        updateFooter();

        const observer = new MutationObserver(() => {

            updateNavbar();

            updateFooter();

        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

    }

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeBranding,
            { once: true }
        );

    } else {

        initializeBranding();

    }

})();