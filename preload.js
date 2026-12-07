
const {
    contextBridge,
    ipcRenderer
} = require('electron');

contextBridge.exposeInMainWorld('catControls', {

    getState: () =>
        ipcRenderer.invoke('get-state'),

    getStudyHistory: () =>
        ipcRenderer.invoke('get-study-history'),

    onStateUpdate: callback => {

        ipcRenderer.on(
            'state-update',
            (event, state) => callback(state)
        );
    },

    onHistoryUpdate: callback => {

        ipcRenderer.on(
            'history-update',
            (event, history) => callback(history)
        );
    },

    toggleTimer: () =>
        ipcRenderer.send('toggle-timer'),

    resetTimer: () =>
        ipcRenderer.send('reset-timer'),

    finishTimer: () =>
        ipcRenderer.send('finish-timer'),

    setMode: mode =>
        ipcRenderer.send('set-mode', mode),

    updateSettings: settings =>
        ipcRenderer.send(
            'update-settings',
            settings
        ),

    updatePreferences: preferences =>
        ipcRenderer.send(
            'update-preferences',
            preferences
        ),

    selectCat: (packageName, cat) =>
        ipcRenderer.send(
            'select-cat',
            packageName,
            cat
        ),

    openMini: () =>
        ipcRenderer.send('open-mini'),

    openDashboard: () =>
        ipcRenderer.send('open-dashboard'),

    moveWindow: (x, y) =>
        ipcRenderer.send(
            'move-window',
            { x, y }
        ),

    // Appearance controls

    getAppearance: () =>
        ipcRenderer.invoke('get-appearance'),

    updateAppearance: appearance =>
        ipcRenderer.invoke(
            'update-appearance',
            appearance
        ),

    onAppearanceUpdate: callback => {

        ipcRenderer.on(
            'appearance-update',
            (event, appearance) => {

                callback(appearance);
            }
        );
    }

});

// Load appearance controls only in the dashboard.

window.addEventListener('DOMContentLoaded', () => {

    if (!document.getElementById('mainCat')) {
        return;
    }

    const script = document.createElement('script');

    script.src = 'appearance.js';

    document.body.appendChild(script);
});
