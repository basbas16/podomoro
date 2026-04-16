import { Timer } from './Timer.js';

const timerDisplay = document.getElementById('timer');
const sessionNum = document.getElementById('session-num');
const startPauseBtn = document.getElementById('start-pause-btn');
const resetBtn = document.getElementById('reset-btn');
const pomodoroBtn = document.getElementById('pomodoro-btn');
const shortBreakBtn = document.getElementById('short-break-btn');
const longBreakBtn = document.getElementById('long-break-btn');
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');
const alertSound = document.getElementById('alert-sound');

// Settings Elements
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeSettings = document.getElementById('close-settings');
const saveSettings = document.getElementById('save-settings');
const pomoDurationInput = document.getElementById('pomo-duration');
const shortDurationInput = document.getElementById('short-duration');
const longDurationInput = document.getElementById('long-duration');
const volumeControl = document.getElementById('volume-control');
const autoStartBreaksInput = document.getElementById('auto-start-breaks');
const autoStartPomoInput = document.getElementById('auto-start-pomo');

let timerId = null;

const modes = {
    pomodoro: {
        time: 25 * 60,
        theme: 'pomodoro-theme'
    },
    'short-break': {
        time: 5 * 60,
        theme: 'short-break-theme'
    },
    'long-break': {
        time: 15 * 60,
        theme: 'long-break-theme'
    }
};

const timer = new Timer(modes);

// Persistence Logic
function saveToLocalStorage() {
    try {
        const tasks = [];
        document.querySelectorAll('.task-item').forEach(item => {
            tasks.push({
                text: item.querySelector('span').textContent,
                completed: item.classList.contains('completed')
            });
        });
        
        localStorage.setItem('pomodoro-tasks', JSON.stringify(tasks));
        localStorage.setItem('pomodoro-session-count', timer.sessionCount);
        localStorage.setItem('pomodoro-current-mode', timer.currentMode);
        localStorage.setItem('pomodoro-time-left', timer.timeLeft);
        localStorage.setItem('pomodoro-settings', JSON.stringify({
            pomodoro: timer.modes.pomodoro.time / 60,
            shortBreak: timer.modes['short-break'].time / 60,
            longBreak: timer.modes['long-break'].time / 60,
            volume: alertSound.volume,
            autoStartBreaks: autoStartBreaksInput.checked,
            autoStartPomo: autoStartPomoInput.checked
        }));
    } catch (e) {
        console.error('Could not save to local storage', e);
    }
}

function loadFromLocalStorage() {
    try {
        // Load Tasks
        const savedTasks = JSON.parse(localStorage.getItem('pomodoro-tasks')) || [];
        savedTasks.forEach(task => {
            createTaskElement(task.text, task.completed);
        });

        // Load Session Count
        const savedSessionCount = localStorage.getItem('pomodoro-session-count');
        if (savedSessionCount !== null) {
            timer.setSessionCount(parseInt(savedSessionCount));
            sessionNum.textContent = timer.sessionCount;
        }

        // Load Settings
        const savedSettings = JSON.parse(localStorage.getItem('pomodoro-settings'));
        if (savedSettings) {
            timer.modes.pomodoro.time = savedSettings.pomodoro * 60;
            timer.modes['short-break'].time = savedSettings.shortBreak * 60;
            timer.modes['long-break'].time = savedSettings.longBreak * 60;
            alertSound.volume = savedSettings.volume || 0.5;
            
            pomoDurationInput.value = savedSettings.pomodoro;
            shortDurationInput.value = savedSettings.shortBreak;
            longDurationInput.value = savedSettings.longBreak;
            volumeControl.value = alertSound.volume;
            autoStartBreaksInput.checked = savedSettings.autoStartBreaks || false;
            autoStartPomoInput.checked = savedSettings.autoStartPomo || false;
        }

        // Load Mode
        const savedMode = localStorage.getItem('pomodoro-current-mode');
        if (savedMode && timer.modes[savedMode]) {
            timer.switchMode(savedMode);
            updateUIForMode(savedMode);
        }

        // Load Time Left
        const savedTimeLeft = localStorage.getItem('pomodoro-time-left');
        if (savedTimeLeft !== null) {
            timer.setTimeLeft(parseInt(savedTimeLeft));
        } else {
            timer.setTimeLeft(timer.modes[timer.currentMode].time);
        }
    } catch (e) {
        console.error('Could not load from local storage', e);
    }
}

function updateUIForMode(mode) {
    document.body.className = timer.modes[mode].theme;
    [pomodoroBtn, shortBreakBtn, longBreakBtn].forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${mode}-btn`).classList.add('active');
}

function updateDisplay() {
    const isOvertime = timer.timeLeft < 0;
    const absoluteTime = Math.abs(timer.timeLeft);
    const minutes = Math.floor(absoluteTime / 60);
    const seconds = absoluteTime % 60;
    
    const sign = isOvertime ? '-' : '';
    const formattedTime = `${sign}${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    timerDisplay.textContent = formattedTime;
    document.title = `${formattedTime} - Pomodoro`;
    
    if (isOvertime) {
        timerDisplay.classList.add('overtime');
    } else {
        timerDisplay.classList.remove('overtime');
    }
}

function stopTimer() {
    clearInterval(timerId);
    timer.isRunning = false;
    startPauseBtn.textContent = 'START';
    alertSound.pause();
    alertSound.currentTime = 0;
    saveToLocalStorage();
}

function startTimer() {
    if (timer.isRunning) return;
    
    timer.isRunning = true;
    startPauseBtn.textContent = 'PAUSE';
    
    timerId = setInterval(() => {
        const results = timer.tick();
        updateDisplay();
        saveToLocalStorage();
        
        if (results.finished) {
            alertSound.currentTime = 0;
            alertSound.play().catch(e => console.error("Sound play failed:", e));
            
            if (results.incrementSession) {
                sessionNum.textContent = timer.sessionCount;
            }

            // Auto-switch and Auto-start logic
            handleAutoTransition();
        }
    }, 1000);
}

function handleAutoTransition() {
    let nextMode;
    if (timer.currentMode === 'pomodoro') {
        // Switch to break
        if (timer.sessionCount % 4 === 1 && timer.sessionCount > 1) {
            // Every 4 pomodoros, take a long break
            // Note: sessionCount increments at the END of a pomo. 
            // So after 1st pomo, sessionCount=2. After 4th, sessionCount=5.
            nextMode = 'long-break';
        } else {
            nextMode = 'short-break';
        }
    } else {
        // Switch to pomodoro
        nextMode = 'pomodoro';
    }

    switchModeHandler(nextMode);

    const shouldAutoStart = (nextMode === 'pomodoro' && autoStartPomoInput.checked) || 
                            (nextMode !== 'pomodoro' && autoStartBreaksInput.checked);

    if (shouldAutoStart) {
        // Small delay to ensure UI updates and sound plays
        setTimeout(startTimer, 1000);
    }
}

function toggleTimer() {
    if (timer.isRunning) {
        stopTimer();
    } else {
        startTimer();
    }
}

function resetTimer() {
    stopTimer();
    timer.reset();
    if (confirm('Reset session count as well?')) {
        timer.setSessionCount(1);
        sessionNum.textContent = 1;
    }
    updateDisplay();
    saveToLocalStorage();
}

function switchModeHandler(mode) {
    stopTimer();
    timer.switchMode(mode);
    updateUIForMode(mode);
    updateDisplay();
    saveToLocalStorage();
}

// Task Management
function createTaskElement(text, completed = false) {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (completed) li.classList.add('completed');
    
    li.innerHTML = `
        <span>${text}</span>
        <div class="task-controls">
            <button class="complete-btn">✔️</button>
            <button class="delete-btn">🗑️</button>
        </div>
    `;

    li.querySelector('.complete-btn').addEventListener('click', () => {
        li.classList.toggle('completed');
        saveToLocalStorage();
    });

    li.querySelector('.delete-btn').addEventListener('click', () => {
        li.remove();
        saveToLocalStorage();
    });

    taskList.appendChild(li);
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    createTaskElement(text);
    saveToLocalStorage();
    taskInput.value = '';
}

// Settings Logic
function handleSaveSettings() {
    timer.modes.pomodoro.time = pomoDurationInput.value * 60;
    timer.modes['short-break'].time = shortDurationInput.value * 60;
    timer.modes['long-break'].time = longDurationInput.value * 60;
    alertSound.volume = volumeControl.value;
    
    if (!timer.isRunning) {
        timer.timeLeft = timer.modes[timer.currentMode].time;
        updateDisplay();
    }
    
    saveToLocalStorage();
    settingsModal.classList.remove('show');
}

// Event Listeners
startPauseBtn.addEventListener('click', toggleTimer);
resetBtn.addEventListener('click', resetTimer);

pomodoroBtn.addEventListener('click', () => switchModeHandler('pomodoro'));
shortBreakBtn.addEventListener('click', () => switchModeHandler('short-break'));
longBreakBtn.addEventListener('click', () => switchModeHandler('long-break'));

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

settingsBtn.addEventListener('click', () => settingsModal.classList.add('show'));
closeSettings.addEventListener('click', () => settingsModal.classList.remove('show'));
saveSettings.addEventListener('click', handleSaveSettings);
window.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.remove('show');
});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;

    switch (e.code) {
        case 'Space':
            e.preventDefault();
            toggleTimer();
            break;
        case 'KeyR':
            resetTimer();
            break;
        case 'KeyP':
            switchModeHandler('pomodoro');
            break;
        case 'KeyS':
            switchModeHandler('short-break');
            break;
        case 'KeyL':
            switchModeHandler('long-break');
            break;
    }
});

// Initialize
loadFromLocalStorage();
updateDisplay();
alertSound.volume = volumeControl.value;
