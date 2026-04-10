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

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    timerDisplay.textContent = formattedTime;
    document.title = `${formattedTime} - Pomodoro`;
}

function switchMode(mode) {
    stopTimer();
    currentMode = mode;
    timeLeft = modes[mode].time;
    
    // Update UI
    document.body.className = modes[mode].theme;
    [pomodoroBtn, shortBreakBtn, longBreakBtn].forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${mode}-btn`).classList.add('active');
    
    updateDisplay();
}

function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startPauseBtn.textContent = 'PAUSE';
    
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerId);
            isRunning = false;
            startPauseBtn.textContent = 'START';
            alertSound.play();
            
            if (currentMode === 'pomodoro') {
                sessionCount++;
                sessionNum.textContent = sessionCount;
            }
            
            alert('Time is up!');
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerId);
    isRunning = false;
    startPauseBtn.textContent = 'START';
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
    if (confirm('Reset session count as well?')) {
        sessionCount = 1;
        sessionNum.textContent = sessionCount;
    }
    updateDisplay();
}

// Task Management
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const li = document.createElement('li');
    li.className = 'task-item';
    li.innerHTML = `
        <span>${text}</span>
        <div class="task-controls">
            <button class="complete-btn">✔️</button>
            <button class="delete-btn">🗑️</button>
        </div>
    `;

    li.querySelector('.complete-btn').addEventListener('click', () => {
        li.classList.toggle('completed');
    });

    li.querySelector('.delete-btn').addEventListener('click', () => {
        li.remove();
    });

    taskList.appendChild(li);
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
updateDisplay();
