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

let timeLeft = 25 * 60;
let timerId = null;
let isRunning = false;
let currentMode = 'pomodoro';
let sessionCount = 1;
let hasAlerted = false;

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
        localStorage.setItem('pomodoro-session-count', sessionCount);
        localStorage.setItem('pomodoro-current-mode', currentMode);
        localStorage.setItem('pomodoro-time-left', timeLeft);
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
            sessionCount = parseInt(savedSessionCount);
            sessionNum.textContent = sessionCount;
        }

        // Load Mode
        const savedMode = localStorage.getItem('pomodoro-current-mode');
        if (savedMode && modes[savedMode]) {
            currentMode = savedMode;
            document.body.className = modes[currentMode].theme;
            [pomodoroBtn, shortBreakBtn, longBreakBtn].forEach(btn => btn.classList.remove('active'));
            document.getElementById(`${currentMode}-btn`).classList.add('active');
        }

        // Load Time Left
        const savedTimeLeft = localStorage.getItem('pomodoro-time-left');
        if (savedTimeLeft !== null) {
            timeLeft = parseInt(savedTimeLeft);
        } else {
            timeLeft = modes[currentMode].time;
        }
    } catch (e) {
        console.error('Could not load from local storage', e);
        // Fallback to defaults
        timeLeft = modes[currentMode].time;
    }
}

function updateDisplay() {
    const isOvertime = timeLeft < 0;
    const absoluteTime = Math.abs(timeLeft);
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

function switchMode(mode) {
    stopTimer();
    currentMode = mode;
    timeLeft = modes[mode].time;
    hasAlerted = false;
    
    // Update UI
    document.body.className = modes[mode].theme;
    [pomodoroBtn, shortBreakBtn, longBreakBtn].forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${mode}-btn`).classList.add('active');
    
    updateDisplay();
    saveToLocalStorage();
}

function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startPauseBtn.textContent = 'PAUSE';
    
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        // Save time occasionally or on every tick for maximum persistence
        // Saving every tick is safer for "not work" complaints
        saveToLocalStorage();
        
        if (timeLeft === 0 && !hasAlerted) {
            alertSound.play();
            hasAlerted = true;
            
            if (currentMode === 'pomodoro') {
                sessionCount++;
                sessionNum.textContent = sessionCount;
                saveToLocalStorage();
            }
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerId);
    isRunning = false;
    startPauseBtn.textContent = 'START';
    saveToLocalStorage();
}

function toggleTimer() {
    if (isRunning) {
        stopTimer();
    } else {
        startTimer();
    }
}

function resetTimer() {
    stopTimer();
    timeLeft = modes[currentMode].time;
    hasAlerted = false;
    if (confirm('Reset session count as well?')) {
        sessionCount = 1;
        sessionNum.textContent = sessionCount;
    }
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

// Event Listeners
startPauseBtn.addEventListener('click', toggleTimer);
resetBtn.addEventListener('click', resetTimer);

pomodoroBtn.addEventListener('click', () => switchMode('pomodoro'));
shortBreakBtn.addEventListener('click', () => switchMode('short-break'));
longBreakBtn.addEventListener('click', () => switchMode('long-break'));

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// Initialize
loadFromLocalStorage();
updateDisplay();
