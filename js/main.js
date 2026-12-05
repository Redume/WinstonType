import { TypingTest } from './typing.js'
import { getResults, saveResult, clearResults } from './storage.js'
import { drawChart } from './chart.js'

const words = document.querySelector('#words');
const typingArea = document.querySelector('#typing-area');
const typingInput = document.querySelector('#typing-input');

const timer = document.querySelector('#timer');
const wpm = document.querySelector('#wpm');
const accuracy = document.querySelector('#accuracy');
const errors = document.querySelector('#errors');

const modal = document.querySelector('#result-modal');
const themeButton = document.querySelector('#theme-toggle');
let results = getResults() ? getResults() : [];

function updateCounters(stats) {
  timer.textContent = stats.remaining
  wpm.textContent = stats.wpm
  accuracy.textContent = stats.accuracy + '%'
  errors.textContent = stats.errors
}

const test = new TypingTest(
  { words: words, area: typingArea, input: typingInput },
  updateCounters,
  function (stats) {
    const result = {
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      errors: stats.errors,
      duration: test.duration,
      date: Date.now()
    }

    results = saveResult(result)

    document.querySelector('#result-wpm').textContent = stats.wpm
    document.querySelector('#result-accuracy').textContent = stats.accuracy + '%'
    document.querySelector('#result-errors').textContent = stats.errors

    modal.classList.add('open')
    modal.setAttribute('aria-hidden', 'false')
    document.querySelector('#try-again').focus()
    renderProgress()
  }
)

function getChartColors() {
  const css = getComputedStyle(document.documentElement)

  return {
    line: css.getPropertyValue('--line').trim(),
    muted: css.getPropertyValue('--muted').trim(),
    accent: css.getPropertyValue('--accent').trim(),
    fill: css.getPropertyValue('--accent-shadow').trim(),
    danger: css.getPropertyValue('--danger').trim(),
    surface: css.getPropertyValue('--surface').trim()
  }
}

function renderProgress() {
  let best = null

  results.forEach(item => {
    if (!best || item.wpm > best.wpm) best = item
  })

  document.querySelector('#best-wpm').textContent = best ? best.wpm : '-'
  document.querySelector('#best-accuracy').textContent = best ? best.accuracy + '%' : '-'
  drawChart(document.querySelector('#progress-chart'), results, getChartColors())
}

function hideModal() {
  modal.classList.remove('open')
  modal.setAttribute('aria-hidden', 'true')
}

function restart() {
  hideModal()
  test.reset()

  setTimeout(function () {
    test.focus()
  }, 0)
}

document.querySelectorAll('[data-time]').forEach(button => {
  button.addEventListener('click', function () {
    const active = document.querySelector('[data-time].active')
    if (active) active.classList.remove('active')

    button.classList.add('active')
    test.setDuration(button.dataset.time)
    test.focus()
  })
})

document.querySelector('#restart-button').addEventListener('click', restart)
document.querySelector('#try-again').addEventListener('click', restart)

document.querySelector('#modal-close').addEventListener('click', function () { hideModal() })
modal.addEventListener('click', event => { if (event.target === modal) restart()})

document.querySelector('#language-select').addEventListener('change', event => {
  const language = event.target.value
  document.documentElement.dataset.language = language
  test.setLanguage(language)
  test.focus()
})

themeButton.addEventListener('click', function () {
  const newTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = newTheme
  localStorage.setItem('winston-theme', newTheme)

  themeButton.setAttribute(
    'aria-label',
    newTheme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
  )

  renderProgress()
})

document.querySelector('#clear-history').addEventListener('click', () => {
  clearResults()
  results = []
  renderProgress()
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal.classList.contains('open')) {
    hideModal()
  }

  if (event.key === 'Enter' && !modal.classList.contains('open')) {
    restart()
  }
})

window.addEventListener('resize', renderProgress)

const savedTheme = localStorage.getItem('winston-theme')
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme
} else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  document.documentElement.dataset.theme = 'dark'
}

if (document.documentElement.dataset.theme === 'dark') {
  themeButton.setAttribute('aria-label', 'Включить светлую тему')
}

renderProgress()
