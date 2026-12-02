import { createText, preloadLanguage } from './languages.js';

export class TypingTest {
  constructor(elements, onTick, onFinish) {
    this.el = elements; this.onTick = onTick;
    this.onFinish = onFinish;
    this.duration = 30;
    this.language = 'ru';

    this.inputHandler = event => this.handleInput(event);
    this.el.input.addEventListener('input', this.inputHandler);
    this.el.area.addEventListener('click', () => this.focus());
    this.el.area.addEventListener('focus', () => this.focus());
    this.el.input.addEventListener('focus', () => this.el.area.classList.remove('blurred'));
    this.el.input.addEventListener('blur', () => { if (!this.finished) this.el.area.classList.add('blurred'); });
    this.reset();
  };
  setDuration(value) {
    this.duration = Number(value);
    this.reset(); 
  };
  setLanguage(value) { 
    this.language = value;
    this.reset(); 
  };
  focus() { if (!this.finished) this.el.input.focus({ preventScroll: true }); };
  reset() {
    const resetId = (this.resetId || 0) + 1; this.resetId = resetId;
    clearInterval(this.interval); this.text = createText(this.language); this.typed = ''; this.started = false; this.finished = false;
    this.remaining = this.duration; this.elapsed = 0; this.errors = 0; this.el.input.value = ''; this.el.area.scrollTop = 0; this.el.area.classList.add('blurred');
    this.renderWords(); this.update();
    preloadLanguage(this.language).then(source => {
      if (this.resetId !== resetId || this.started || this.typed) return;
      this.text = createText(this.language, 70, source); this.renderWords();
    });
  };
  renderWords() {
    this.el.words.innerHTML = this.text.split(' ').map((word, wordIndex, all) => `<span class="word">${[...word].map(char => `<span class="letter">${char}</span>`).join('')}${wordIndex < all.length - 1 ? '<span class="letter"> </span>' : ''}</span>`).join('');
    this.letters = [...this.el.words.querySelectorAll('.letter')]; this.letters[0]?.classList.add('current');
  };
  start() {
    if (this.started) return; 
    this.started = true;
    this.startTime = Date.now();
    this.interval = setInterval(() => { 
      this.elapsed = (Date.now() - this.startTime) / 1000;
      this.remaining = Math.max(0, this.duration - this.elapsed);
      this.update();
      if (this.remaining <= 0) this.finish(); 
    }, 100);
  };
  handleInput() {
    if (this.finished) return;
    const value = this.el.input.value;

    if (!this.started && value) this.start();
    this.typed = value.slice(0, this.text.length);

    if (value.length > this.text.length - 15) {
      this.text += " " + createText(this.language, 30)
      this.renderWords(); 
    }
    this.errors = [...this.typed].reduce((sum, char, i) => sum + (char !== this.text[i] ? 1 : 0), 0);
    this.paint(); this.update();
  };
  paint() {
    this.letters.forEach((letter, index) => { 
      letter.classList.remove('correct','incorrect','current');
      if (index < this.typed.length) letter.classList.add(this.typed[index] === this.text[index] ? 'correct' : 'incorrect');
      if (index === this.typed.length) letter.classList.add('current'); 
    });
    this.keepCurrentLineVisible();
  };
  keepCurrentLineVisible() {
    const current = this.letters[this.typed.length];
    if (!current) return;
    const areaRect = this.el.area.getBoundingClientRect();
    const letterRect = current.getBoundingClientRect();
    const padding = 28;
    if (letterRect.bottom > areaRect.bottom - padding) {
      this.el.area.scrollTop += letterRect.bottom - areaRect.bottom + padding;
    } else if (letterRect.top < areaRect.top + padding) {
      this.el.area.scrollTop += letterRect.top - areaRect.top - padding;
    }
  };
  stats() {
    const minutes = Math.max(this.elapsed, .1) / 60;
    const correct = Math.max(0, this.typed.length - this.errors);
  
    return { 
      wpm: Math.round(correct / 5 / minutes),
      accuracy: this.typed.length ? Math.round(correct / this.typed.length * 100) : 100,
      errors: this.errors 
    };
  };
  update() { this.onTick({ ...this.stats(), remaining: Math.ceil(this.remaining) }); }
  finish() { 
    if (this.finished) return;
    clearInterval(this.interval); this.finished = true;
    this.remaining = 0; this.update();
    this.el.input.blur();
    this.onFinish(this.stats());
  };
}
