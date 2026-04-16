# Project Improvement Roadmap: Pomodoro Site

This document prioritizes features and enhancements to build a more robust Pomodoro experience.

## Phase 0: Stability & Developer Experience
- **Unit Testing Setup**: Implement Jest and JSDOM to test core timer logic and mode switching without a browser.
- **Code Refactoring**: Decouple business logic (timer calculations) from the UI layer (DOM updates) to improve testability.
- **Linting**: Add ESLint to maintain consistent code style and catch potential bugs early.

## Phase 1: Core Usability & Persistence (Immediate Priority)
- **Local Storage Integration**: Save the task list, session count, and current timer state so they aren't lost on refresh.
- **Overtime Counter**: Instead of stopping at 00:00, count into negative numbers (e.g., -00:01) to track extra work or late breaks.
- **Auto-Switch & Auto-Start**: Automatically transition between work and break modes, with an option to start the next timer immediately.

## Phase 2: Personalization & Control
- **Custom Timer Durations**: Allow users to set their own work and break intervals.
- **Enhanced Sound Settings**:
    - Multiple alarm sound options and volume control.
    - Optional "ticking" background or white noise integration.
- **Keyboard Shortcuts**: Spacebar for Start/Pause, 'R' for Reset, 'P' for Pomodoro, 'S' for Short Break, 'L' for Long Break.

## Phase 3: Desktop & System Integration
- **Desktop Notifications**: Browser-level notifications when the timer completes so users can work in other tabs.
- **Favicon Timer**: Update the browser tab icon to show a mini progress bar or live countdown.

## Phase 4: Visual Polish & UX
- **Progress Bar**: A visual indicator (circular or linear) that shows session progress at a glance.
- **Dark Mode**: A dedicated high-contrast theme for low-light focus sessions.
- **Smooth Animations**: Transitions between themes and task completion feedback.

## Phase 5: Advanced Task Management
- **Estimated Pomodoros**: Estimate sessions per task and track actual completion.
- **Task Reordering**: Drag-and-drop support for the task list.
- **Project Categories**: Tag and filter tasks by project or context.

## Phase 6: Analytics & Insights
- **Daily/Weekly Stats**: Visual charts showing focus trends and Pomodoros completed over time.
- **Focus Score**: Gamified metrics based on consistency and task completion.
- **User Accounts**: Optional cloud sync for cross-device progress.
