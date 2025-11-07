// Binary Converter Functions
function textToBinary(text) {
    return text.split('').map(char => {
        const binary = char.charCodeAt(0).toString(2);
        return binary.padStart(8, '0');
    }).join(' ');
}

function binaryToText(binary) {
    return binary.split(' ').map(byte => {
        if (byte.match(/[01]{8}/)) {
            return String.fromCharCode(parseInt(byte, 2));
        }
        return '';
    }).join('');
}

function isBinary(text) {
    return /^[01\s]+$/.test(text) && text.replace(/\s/g, '').length % 8 === 0;
}

// Pomodoro Timer Functions
class PomodoroTimer {
    constructor() {
        this.timeLeft = 25 * 60;
        this.totalTime = 25 * 60;
        this.timerId = null;
        this.isRunning = false;
        this.mode = 'work';
        
        // Load saved settings
        this.loadSettings();
        
        // Initialize vibration support
        this.hasVibration = 'vibrate' in navigator;
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('pomodoroSettings')) || {};
        document.getElementById('workTime').value = settings.workTime || 25;
        document.getElementById('shortBreakTime').value = settings.shortBreakTime || 5;
        document.getElementById('longBreakTime').value = settings.longBreakTime || 15;
        this.updateTotalTime('work');
    }

    saveSettings() {
        const settings = {
            workTime: document.getElementById('workTime').value,
            shortBreakTime: document.getElementById('shortBreakTime').value,
            longBreakTime: document.getElementById('longBreakTime').value
        };
        localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
    }

    updateTotalTime(mode) {
        switch (mode) {
            case 'work':
                this.totalTime = document.getElementById('workTime').value * 60;
                break;
            case 'shortBreak':
                this.totalTime = document.getElementById('shortBreakTime').value * 60;
                break;
            case 'longBreak':
                this.totalTime = document.getElementById('longBreakTime').value * 60;
                break;
        }
        this.timeLeft = this.totalTime;
        this.updateDisplay();
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.timerId = setInterval(() => this.tick(), 1000);
            document.getElementById('startBtn').disabled = true;
            document.getElementById('pauseBtn').disabled = false;
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            clearInterval(this.timerId);
            document.getElementById('startBtn').disabled = false;
            document.getElementById('pauseBtn').disabled = true;
        }
    }

    reset() {
        this.pause();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
    }

    tick() {
        if (this.timeLeft > 0) {
            this.timeLeft--;
            this.updateDisplay();
        } else {
            this.pause();
            if (this.hasVibration) {
                navigator.vibrate([200, 100, 200]);
            }
        }
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timerDisplay').textContent = display;
        
        // Update progress ring
        const progress = (this.timeLeft / this.totalTime) * 100;
        document.querySelector('.progress-ring').style.setProperty('--progress', `${progress}%`);
    }

    changeMode(mode) {
        this.mode = mode;
        this.updateTotalTime(mode);
        
        // Update active button
        document.querySelectorAll('.btn.mode').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode}Btn`).classList.add('active');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Binary Converter Event Listeners
    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    
    document.getElementById('convertBtn').addEventListener('click', () => {
        const input = inputText.value.trim();
        if (!input) return;

        if (isBinary(input)) {
            outputText.textContent = binaryToText(input);
        } else {
            outputText.textContent = textToBinary(input);
        }
    });

    document.getElementById('copyBtn').addEventListener('click', () => {
        if (outputText.textContent) {
            navigator.clipboard.writeText(outputText.textContent);
        }
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
        inputText.value = '';
        outputText.textContent = '';
    });

    // Keyboard shortcut
    inputText.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            document.getElementById('convertBtn').click();
        }
    });

    // Pomodoro Timer Initialization
    const pomodoro = new PomodoroTimer();

    // Timer Controls
    document.getElementById('startBtn').addEventListener('click', () => pomodoro.start());
    document.getElementById('pauseBtn').addEventListener('click', () => pomodoro.pause());
    document.getElementById('resetBtn').addEventListener('click', () => pomodoro.reset());

    // Timer Modes
    document.getElementById('workBtn').addEventListener('click', () => pomodoro.changeMode('work'));
    document.getElementById('shortBreakBtn').addEventListener('click', () => pomodoro.changeMode('shortBreak'));
    document.getElementById('longBreakBtn').addEventListener('click', () => pomodoro.changeMode('longBreak'));

    // Settings Change Events
    ['workTime', 'shortBreakTime', 'longBreakTime'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            pomodoro.saveSettings();
            if (id === `${pomodoro.mode}Time`) {
                pomodoro.updateTotalTime(pomodoro.mode);
            }
        });
    });
});