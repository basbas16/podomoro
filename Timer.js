export class Timer {
    constructor(modes, initialMode = 'pomodoro') {
        this.modes = modes;
        this.currentMode = initialMode;
        this.timeLeft = modes[initialMode].time;
        this.isRunning = false;
        this.sessionCount = 1;
        this.hasAlerted = false;
    }

    tick() {
        this.timeLeft--;
        const results = {
            timeLeft: this.timeLeft,
            finished: false,
            incrementSession: false
        };

        if (this.timeLeft === 0 && !this.hasAlerted) {
            this.hasAlerted = true;
            results.finished = true;
            
            if (this.currentMode === 'pomodoro') {
                this.sessionCount++;
                results.incrementSession = true;
            }
        }

        return results;
    }

    switchMode(mode) {
        this.currentMode = mode;
        this.timeLeft = this.modes[mode].time;
        this.hasAlerted = false;
        this.isRunning = false;
        return this.timeLeft;
    }

    reset() {
        this.timeLeft = this.modes[this.currentMode].time;
        this.hasAlerted = false;
        this.isRunning = false;
        return this.timeLeft;
    }

    toggle() {
        this.isRunning = !this.isRunning;
        return this.isRunning;
    }

    setSessionCount(count) {
        this.sessionCount = count;
    }

    setTimeLeft(time) {
        this.timeLeft = time;
    }
}
