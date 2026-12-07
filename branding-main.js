
const { app, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const appData = app.getPath('appData');

const legacyPath = path.join(
    appData,
    'cat-study-companion'
);

const kedencePath = path.join(
    appData,
    'Kedence'
);

const userDataPath = fs.existsSync(legacyPath)
    ? legacyPath
    : kedencePath;

fs.mkdirSync(userDataPath, {
    recursive: true
});

app.setName('Kedence');
app.setPath('userData', userDataPath);
app.setAppUserModelId('com.kedence.desktop');

const iconPath = path.join(
    __dirname,
    'assets',
    'kedence.ico'
);

app.on('browser-window-created', (event, win) => {

    function applyIcon() {

        if (win.isDestroyed()) return;

        const icon = nativeImage.createFromPath(iconPath);

        if (!icon.isEmpty()) {
            win.setIcon(icon);
        } else {
            console.error('Kedence icon could not be loaded:', iconPath);
        }
    }

    applyIcon();

    win.once('ready-to-show', applyIcon);

    win.webContents.on('did-finish-load', async () => {

        if (
            win.isDestroyed() ||
            win.webContents.isDestroyed()
        ) return;

        applyIcon();

        let pageName;

        try {
            pageName = path.posix.basename(
                new URL(win.webContents.getURL()).pathname
            );
        } catch (error) {
            return;
        }

        try {

            if (pageName === 'index.html') {

                win.setTitle('Kedence | Study Companion');

                await win.webContents.executeJavaScript(`

                    (() => {

                        const version = ${JSON.stringify(app.getVersion())};

                        function updateVersion() {

                            const element = document.querySelector(
                                '.footer-version'
                            );

                            if (!element) return;

                            const text = 'Version ' + version;

                            if (element.textContent !== text) {
                                element.textContent = text;
                            }
                        }

                        if (!document.getElementById('kedenceBrandingScript')) {

                            const script = document.createElement('script');

                            script.id = 'kedenceBrandingScript';
                            script.src = 'branding.js';

                            script.addEventListener('load', updateVersion);

                            document.body.appendChild(script);
                        }

                        updateVersion();

                        const observer = new MutationObserver(updateVersion);

                        observer.observe(document.body, {
                            childList: true,
                            subtree: true,
                            characterData: true
                        });

                    })();

                `);
            }

            if (pageName === 'mini.html') {

                win.setTitle('Kedence | Desktop Companion');

                await win.webContents.executeJavaScript(`
                    document.title = 'Kedence | Desktop Companion';
                `);
            }

        } catch (error) {

            console.error(
                'Kedence branding error:',
                error
            );
        }
    });
});

require('./appearance-main.js');
