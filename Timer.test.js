import { Timer } from './Timer.js';

const modes = {
    pomodoro: { time: 25 * 60 },
    'short-break': { time: 5 * 60 },
    'long-break': { time: 15 * 60 }
};

describe('Timer Logic', () => {
    let timer;

    beforeEach(() => {
        timer = new Timer(modes);
    });

    test('initial state is correct', () => {
        expect(timer.currentMode).toBe('pomodoro');
        expect(timer.timeLeft).toBe(25 * 60);
        expect(timer.isRunning).toBe(false);
    });

    test('tick reduces time left', () => {
        const results = timer.tick();
        expect(timer.timeLeft).toBe(25 * 60 - 1);
        expect(results.finished).toBe(false);
    });

    test('switching mode resets timer', () => {
        timer.switchMode('short-break');
        expect(timer.currentMode).toBe('short-break');
        expect(timer.timeLeft).toBe(5 * 60);
    });

    test('finishing session increments session count', () => {
        timer.timeLeft = 1;
        const results = timer.tick();
        expect(timer.timeLeft).toBe(0);
        expect(results.finished).toBe(true);
        expect(timer.sessionCount).toBe(2);
        expect(results.incrementSession).toBe(true);
    });

    test('overtime continues counting down', () => {
        timer.timeLeft = 0;
        timer.hasAlerted = true;
        timer.tick();
        expect(timer.timeLeft).toBe(-1);
    });
});
