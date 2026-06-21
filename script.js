const timerMinuteTensCard = document.querySelector('[data-target="timer-minutes-tens"]');
const timerMinuteOnesCard = document.querySelector('[data-target="timer-minutes-ones"]');
const timerSecondTensCard = document.querySelector('[data-target="timer-seconds-tens"]');
const timerSecondOnesCard = document.querySelector('[data-target="timer-seconds-ones"]');
const startPauseBtn = document.getElementById('start-pause-btn');
const resetBtn = document.getElementById('reset-btn');
const presets = document.querySelectorAll('.preset');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const customTimeForm = document.getElementById('custom-time-form');
const customMinutesInput = document.getElementById('custom-minutes');
const sessionsCompletedEl = document.getElementById('sessions-completed');
const minutesStudiedEl = document.getElementById('minutes-studied');
const currentStreakEl = document.getElementById('current-streak');
const bestStreakEl = document.getElementById('best-streak');
const clearStatsBtn = document.getElementById('clear-stats-btn');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');

const STORAGE_KEY = 'smart-study-timer-data';
const THEME_KEY = 'smart-study-timer-theme';
const DEFAULT_DURATION = 25 * 60;
let durationSeconds = DEFAULT_DURATION;
let remainingSeconds = durationSeconds;
let timerInterval = null;
let isRunning = false;
let data = {
  sessionsCompleted: 0,
  minutesStudied: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastSessionDate: null,
};

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    data = JSON.parse(saved);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const shouldUseDark = savedTheme === 'dark';
  document.body.classList.toggle('dark-mode', shouldUseDark);
  themeToggleBtn.textContent = shouldUseDark ? 'Light Mode' : 'Dark Mode';
}

function toggleTheme() {
  const shouldUseDark = !document.body.classList.contains('dark-mode');
  document.body.classList.toggle('dark-mode', shouldUseDark);
  localStorage.setItem(THEME_KEY, shouldUseDark ? 'dark' : 'light');
  themeToggleBtn.textContent = shouldUseDark ? 'Light Mode' : 'Dark Mode';
}

function updateStatsDisplay() {
  sessionsCompletedEl.textContent = data.sessionsCompleted;
  minutesStudiedEl.textContent = data.minutesStudied;
  currentStreakEl.textContent = data.currentStreak;
  bestStreakEl.textContent = data.bestStreak;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return { mins, secs };
}

function setFlipValue(card, value) {
  const top = card.querySelector('.static-top');
  const bottom = card.querySelector('.static-bottom');
  const current = top.textContent;
  if (current === value) return;
  top.textContent = value;
  bottom.textContent = value;
}

function renderTimer() {
  const { mins, secs } = formatTime(remainingSeconds);
  setFlipValue(timerMinuteTensCard, mins[0]);
  setFlipValue(timerMinuteOnesCard, mins[1]);
  setFlipValue(timerSecondTensCard, secs[0]);
  setFlipValue(timerSecondOnesCard, secs[1]);
}

function startTimer() {
  if (isRunning) return;
  if (remainingSeconds <= 0) {
    remainingSeconds = durationSeconds;
    renderTimer();
  }

  isRunning = true;
  startPauseBtn.textContent = 'Pause';

  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    renderTimer();

    if (remainingSeconds <= 0) {
      completeSession();
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;
  isRunning = false;
  startPauseBtn.textContent = 'Start';
  clearInterval(timerInterval);
}

function resetTimer() {
  pauseTimer();
  remainingSeconds = durationSeconds;
  renderTimer();
}

function setPreset(minutes) {
  durationSeconds = minutes * 60;
  remainingSeconds = durationSeconds;
  customMinutesInput.value = minutes;
  resetTimer();
}

function setCustomTime(event) {
  event.preventDefault();
  const minutes = Number(customMinutesInput.value);

  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 99) {
    showToast('Choose a time from 1 to 99 minutes.');
    customMinutesInput.focus();
    return;
  }

  setPreset(minutes);
  showToast(`Timer set to ${minutes} minutes.`);
}

function completeSession() {
  pauseTimer();
  remainingSeconds = 0;
  renderTimer();
  const completedMinutes = Math.round(durationSeconds / 60);
  data.sessionsCompleted += 1;
  data.minutesStudied += completedMinutes;

  const today = new Date().toISOString().slice(0, 10);
  if (data.lastSessionDate === today) {
    // already counted today
  } else {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (data.lastSessionDate === yesterday) {
      data.currentStreak += 1;
    } else {
      data.currentStreak = 1;
    }
    data.bestStreak = Math.max(data.bestStreak, data.currentStreak);
    data.lastSessionDate = today;
  }

  saveData();
  updateStatsDisplay();
  if (completedMinutes === 25) {
    loadQuote(true);
    showToast('Pomodoro complete! Time for a break.');
  } else {
    showToast('Session complete! Great work.');
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 10);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

const quotes = [
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
];

const breakQuotes = [
  { text: 'A short break can recharge your focus and creativity.', author: 'Study Coach' },
  { text: 'Rest now so you can return stronger.', author: 'Productivity Guide' },
  { text: 'Breaks are part of the work; use them wisely.', author: 'Mindful Learner' },
  { text: 'Step away, breathe, and come back ready.', author: 'Focus Mentor' },
  { text: 'Pause with purpose, then continue with power.', author: 'Pomodoro Spirit' },
];

function loadQuote(isBreak = false) {
  const source = isBreak ? breakQuotes : quotes;
  const index = Math.floor(Math.random() * source.length);
  quoteText.textContent = `"${source[index].text}"`;
  quoteAuthor.textContent = `- ${source[index].author}`;
}

function clearStats() {
  data = {
    sessionsCompleted: 0,
    minutesStudied: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastSessionDate: null,
  };
  saveData();
  updateStatsDisplay();
  showToast('Statistics reset. Fresh start!');
}

startPauseBtn.addEventListener('click', () => {
  if (isRunning) pauseTimer(); else startTimer();
});
resetBtn.addEventListener('click', resetTimer);
themeToggleBtn.addEventListener('click', toggleTheme);
customTimeForm.addEventListener('submit', setCustomTime);
presets.forEach(button => {
  button.addEventListener('click', () => setPreset(Number(button.dataset.minutes)));
});
clearStatsBtn.addEventListener('click', clearStats);

loadTheme();
loadData();
updateStatsDisplay();
renderTimer();
loadQuote();
