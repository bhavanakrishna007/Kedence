
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

function getStoragePath() {
    return path.join(
        app.getPath('userData'),
        'mochi-data.json'
    );
}

function loadData() {

    const defaults = {
        studyHistory: [],
        preferences: {}
    };

    try {

        const filePath = getStoragePath();

        if (!fs.existsSync(filePath)) {
            return defaults;
        }

        const data = JSON.parse(
            fs.readFileSync(filePath, 'utf8')
        );

        return {
            studyHistory: Array.isArray(data.studyHistory)
                ? data.studyHistory
                : [],

            preferences: data.preferences || {}
        };

    } catch (error) {

        console.error('Could not load Mochi data:', error);

        return defaults;
    }
}

function saveData(data) {

    try {

        const filePath = getStoragePath();
        const temporaryPath = filePath + '.tmp';

        fs.mkdirSync(path.dirname(filePath), {
            recursive: true
        });

        fs.writeFileSync(
            temporaryPath,
            JSON.stringify(data, null, 2),
            'utf8'
        );

        fs.renameSync(temporaryPath, filePath);

        return true;

    } catch (error) {

        console.error('Could not save Mochi data:', error);

        return false;
    }
}

module.exports = {
    loadData,
    saveData
};
