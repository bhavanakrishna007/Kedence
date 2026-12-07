
let history = [];
let selectedPeriod = 'week';
let showAllHistory = false;

const SVG_NS = 'http://www.w3.org/2000/svg';

const modeNames = {
    pomodoro: 'Pomodoro',
    stopwatch: 'Stopwatch',
    custom: 'Custom'
};

const modeIcons = {
    pomodoro: '◷',
    stopwatch: '⏱',
    custom: '⌛'
};

function formatDuration(totalSeconds) {

    totalSeconds = Math.max(
        0,
        Math.floor(totalSeconds)
    );

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
        return `${minutes}m`;
    }

    return totalSeconds > 0
        ? `${seconds}s`
        : '0m';
}

function startOfDay(date) {

    const result = new Date(date);

    result.setHours(0, 0, 0, 0);

    return result;
}

function addDays(date, days) {

    const result = new Date(date);

    result.setDate(result.getDate() + days);

    return result;
}

function startOfWeek(date) {

    const result = startOfDay(date);

    const offset =
        (result.getDay() + 6) % 7;

    result.setDate(
        result.getDate() - offset
    );

    return result;
}

function startOfMonth(date) {

    return new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );
}

function sameDay(a, b) {

    return startOfDay(a).getTime() ===
        startOfDay(b).getTime();
}

function getRangeSeconds(start, end) {

    const startMs = start.getTime();
    const endMs = end.getTime();

    let total = 0;

    history.forEach(session => {

        if (
            Array.isArray(session.segments) &&
            session.segments.length > 0
        ) {

            let segmentTotal = 0;
            let overlapTotal = 0;

            session.segments.forEach(segment => {

                const a = Date.parse(segment.start);
                const b = Date.parse(segment.end);

                if (
                    !Number.isFinite(a) ||
                    !Number.isFinite(b) ||
                    b <= a
                ) return;

                segmentTotal += b - a;

                overlapTotal += Math.max(
                    0,
                    Math.min(b, endMs) -
                    Math.max(a, startMs)
                );
            });

            if (segmentTotal > 0) {

                total += session.durationSeconds *
                    overlapTotal / segmentTotal;
            }

        } else {

            const date = Date.parse(session.date);

            if (date >= startMs && date < endMs) {

                total += session.durationSeconds;
            }
        }
    });

    return total;
}

function updateStats() {

    const now = new Date();

    const todayStart = startOfDay(now);
    const tomorrowStart = addDays(todayStart, 1);

    const weekStart = startOfWeek(now);
    const weekEnd = addDays(weekStart, 7);

    const todaySeconds = getRangeSeconds(
        todayStart,
        tomorrowStart
    );

    const weekSeconds = getRangeSeconds(
        weekStart,
        weekEnd
    );

    const totalSeconds = history.reduce(
        (total, session) =>
            total + session.durationSeconds,
        0
    );

    const completed = history.filter(
        session => session.completed
    ).length;

    document.getElementById('todayStudy')
        .textContent = formatDuration(todaySeconds);

    document.getElementById('weekStudy')
        .textContent = formatDuration(weekSeconds);

    document.getElementById('totalStudy')
        .textContent = formatDuration(totalSeconds);

    document.getElementById('completedSessions')
        .textContent = completed;
}

function getChartData() {

    const now = new Date();

    const data = [];

    if (selectedPeriod === 'week') {

        const monday = startOfWeek(now);

        for (let i = 0; i < 7; i++) {

            const date = addDays(monday, i);

            data.push({

                label: date.toLocaleDateString(
                    'en-US',
                    { weekday: 'short' }
                ),

                date,

                seconds: getRangeSeconds(
                    date,
                    addDays(date, 1)
                ),

                today: sameDay(date, now)
            });
        }

    } else {

        const firstDay = startOfMonth(now);

        const numberOfDays = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0
        ).getDate();

        for (let i = 0; i < numberOfDays; i++) {

            const date = addDays(firstDay, i);

            data.push({

                label: String(i + 1),

                date,

                seconds: getRangeSeconds(
                    date,
                    addDays(date, 1)
                ),

                today: sameDay(date, now)
            });
        }
    }

    return data;
}

function createSVGElement(tag, attributes = {}, text = '') {

    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(([key, value]) => {

        element.setAttribute(key, value);
    });

    if (text) {
        element.textContent = text;
    }

    return element;
}

function renderChart() {

    const container =
        document.getElementById('studyChart');

    container.innerHTML = '';

    const data = getChartData();

    const width = 760;
    const height = 260;

    const left = 58;
    const right = 18;
    const top = 20;
    const bottom = 40;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    const baseline = top + chartHeight;

    const maxMinutes = Math.max(
        60,
        ...data.map(item => item.seconds / 60)
    );

    const step = Math.max(
        15,
        Math.ceil(maxMinutes / 4 / 15) * 15
    );

    const maxValue = step * 4;

    const svg = createSVGElement('svg', {

        viewBox: `0 0 ${width} ${height}`,

        role: 'img',

        'aria-label': selectedPeriod === 'week'
            ? 'Weekly study duration bar chart'
            : 'Monthly study duration line chart'
    });

    // Horizontal grid lines

    for (let i = 0; i <= 4; i++) {

        const value = step * i;

        const y = baseline -
            value / maxValue * chartHeight;

        svg.appendChild(
            createSVGElement('line', {

                x1: left,
                y1: y,

                x2: width - right,
                y2: y,

                class: 'chart-grid-line'
            })
        );

        svg.appendChild(
            createSVGElement('text', {

                x: left - 10,
                y: y + 4,

                'text-anchor': 'end',

                class: 'chart-axis-label'

            }, formatDuration(value * 60))
        );
    }

    // Weekly bar chart

    if (selectedPeriod === 'week') {

        const spacing = chartWidth / data.length;

        const barWidth = Math.min(
            48,
            spacing * 0.55
        );

        data.forEach((item, index) => {

            const x = left +
                spacing * index +
                spacing / 2;

            const barHeight =
                item.seconds / 60 /
                maxValue * chartHeight;

            const bar = createSVGElement('rect', {

                x: x - barWidth / 2,

                y: baseline - barHeight,

                width: barWidth,

                height: barHeight,

                rx: 6,

                class: item.today
                    ? 'chart-bar today'
                    : 'chart-bar'
            });

            bar.appendChild(
                createSVGElement(
                    'title',
                    {},
                    `${item.label}: ${formatDuration(item.seconds)}`
                )
            );

            svg.appendChild(bar);

            svg.appendChild(
                createSVGElement('text', {

                    x,

                    y: baseline + 23,

                    'text-anchor': 'middle',

                    class: 'chart-axis-label'

                }, item.label)
            );
        });

    } else {

        // Monthly line chart

        const spacing =
            chartWidth / Math.max(1, data.length - 1);

        const points = [];

        data.forEach((item, index) => {

            // Do not plot future dates as zero study time.

            if (
                item.date.getTime() >
                startOfDay(new Date()).getTime()
            ) return;

            const x = left + index * spacing;

            const y = baseline -
                item.seconds / 60 /
                maxValue * chartHeight;

            points.push({
                x,
                y,
                item
            });
        });

        svg.appendChild(
            createSVGElement('polyline', {

                points: points.map(point =>
                    `${point.x},${point.y}`
                ).join(' '),

                class: 'chart-line'
            })
        );

        points.forEach(point => {

            const circle = createSVGElement('circle', {

                cx: point.x,
                cy: point.y,

                r: 4,

                class: 'chart-point'
            });

            circle.appendChild(
                createSVGElement(
                    'title',
                    {},
                    `Day ${point.item.label}: ${formatDuration(point.item.seconds)}`
                )
            );

            svg.appendChild(circle);
        });

        data.forEach((item, index) => {

            if (
                index % 5 !== 0 &&
                index !== data.length - 1
            ) return;

            svg.appendChild(
                createSVGElement('text', {

                    x: left + index * spacing,

                    y: baseline + 23,

                    'text-anchor': 'middle',

                    class: 'chart-axis-label'

                }, item.label)
            );
        });
    }

    container.appendChild(svg);

    document.getElementById('chartDescription')
        .textContent = selectedPeriod === 'week'
            ? 'Your study time this week'
            : new Date().toLocaleDateString(
                'en-US',
                {
                    month: 'long',
                    year: 'numeric'
                }
            );
}

function renderBreakdown() {

    const totals = {
        pomodoro: 0,
        stopwatch: 0,
        custom: 0
    };

    history.forEach(session => {

        if (Object.hasOwn(totals, session.mode)) {

            totals[session.mode] +=
                session.durationSeconds;
        }
    });

    const total = Object.values(totals).reduce(
        (sum, value) => sum + value,
        0
    );

    const pomodoro = total > 0
        ? totals.pomodoro / total * 100
        : 0;

    const stopwatch = total > 0
        ? totals.stopwatch / total * 100
        : 0;

    const custom = total > 0
        ? totals.custom / total * 100
        : 0;

    const donut =
        document.getElementById('modeDonut');

    if (total > 0) {

        donut.style.background = `
            conic-gradient(
                #D8B9E3 0% ${pomodoro}%,
                #B8D7C2 ${pomodoro}% ${pomodoro + stopwatch}%,
                #F8DCE5 ${pomodoro + stopwatch}% 100%
            )
        `;

    } else {

        donut.style.background = '#EEE7EF';
    }

    document.getElementById('donutTotal')
        .textContent = formatDuration(total);

    document.getElementById('pomodoroPercent')
        .textContent = `${Math.round(pomodoro)}%`;

    document.getElementById('stopwatchPercent')
        .textContent = `${Math.round(stopwatch)}%`;

    document.getElementById('customPercent')
        .textContent = `${Math.round(custom)}%`;
}

function formatSessionDate(dateString) {

    const date = new Date(dateString);

    const now = new Date();

    const yesterday = addDays(now, -1);

    const time = date.toLocaleTimeString(
        [],
        {
            hour: 'numeric',
            minute: '2-digit'
        }
    );

    if (sameDay(date, now)) {
        return `Today, ${time}`;
    }

    if (sameDay(date, yesterday)) {
        return `Yesterday, ${time}`;
    }

    return date.toLocaleDateString(
        [],
        {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }
    ) + `, ${time}`;
}

function renderHistory() {

    const container =
        document.getElementById('sessionHistory');

    const showButton =
        document.getElementById('showHistoryBtn');

    container.innerHTML = '';

    if (history.length === 0) {

        container.innerHTML = `
            <div class="empty-history">
                <span>🐾</span>
                <h4>Your journey starts here.</h4>
                <p>
                    Your recorded study sessions
                    will appear here.
                </p>
            </div>
        `;

        showButton.classList.add('hidden');

        return;
    }

    const sortedHistory = [...history].sort(
        (a, b) =>
            Date.parse(b.date) - Date.parse(a.date)
    );

    const visibleHistory = showAllHistory
        ? sortedHistory
        : sortedHistory.slice(0, 5);

    visibleHistory.forEach(session => {

        const row = document.createElement('div');
        row.className = 'history-row';

        const icon = document.createElement('span');

        icon.className =
            `history-icon ${session.mode}`;

        icon.textContent =
            modeIcons[session.mode] || '♡';

        const details = document.createElement('div');
        details.className = 'history-details';

        const title = document.createElement('h4');

        title.textContent =
            modeNames[session.mode] || 'Study session';

        const date = document.createElement('p');

        date.textContent =
            formatSessionDate(session.date);

        details.append(title, date);

        const duration = document.createElement('div');

        duration.className = 'history-duration';

        const time = document.createElement('strong');

        time.textContent =
            formatDuration(session.durationSeconds);

        const status = document.createElement('span');

        status.className = session.completed
            ? 'history-status completed'
            : 'history-status';

        status.textContent = session.completed
            ? 'Completed'
            : 'Partial session';

        duration.append(time, status);

        row.append(icon, details, duration);

        container.appendChild(row);
    });

    showButton.classList.toggle(
        'hidden',
        history.length <= 5
    );

    showButton.textContent = showAllHistory
        ? 'Show less'
        : 'Show all sessions';
}

function updateProgress() {

    updateStats();

    renderChart();

    renderBreakdown();

    renderHistory();
}

document.querySelectorAll('.chart-filter')
    .forEach(button => {

        button.addEventListener('click', () => {

            selectedPeriod = button.dataset.period;

            document.querySelectorAll('.chart-filter')
                .forEach(item => {

                    item.classList.toggle(
                        'active',
                        item === button
                    );
                });

            renderChart();
        });
    });

document.getElementById('showHistoryBtn')
    .addEventListener('click', () => {

        showAllHistory = !showAllHistory;

        renderHistory();
    });

if (window.catControls) {

    window.catControls.onHistoryUpdate(newHistory => {

        history = newHistory;

        updateProgress();
    });

    window.catControls.getStudyHistory()
        .then(savedHistory => {

            history = savedHistory;

            updateProgress();
        })
        .catch(error => {

            console.error(
                'Could not load study history:',
                error
            );
        });

    setInterval(updateProgress, 60000);
}
