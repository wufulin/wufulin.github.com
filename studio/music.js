import { setLabel } from './language.cjs';

// A quiet, locally synthesized electric-piano loop. No samples or autoplay.
function score(audio) {
  const master = audio.createGain();
  master.gain.value = 0.12;
  master.connect(audio.destination);
  const delay = audio.createDelay();
  const echo = audio.createGain();
  delay.delayTime.value = 0.51;
  echo.gain.value = 0.28;
  master.connect(delay).connect(echo).connect(audio.destination);
  const chords = [
    [45, 52, 59, 60, 64],
    [41, 48, 55, 57, 64],
    [48, 55, 59, 62, 64],
    [43, 50, 57, 59, 62],
  ];
  const melody = [76, 71, 72, 67, 69, 72, 76, 79, 76, 74, 71, 67, 62, 67, 69, 71];
  function note(key, start, volume) {
    const voice = audio.createOscillator();
    const amplitude = audio.createGain();
    voice.frequency.value = 440 * 2 ** ((key - 69) / 12);
    amplitude.gain.setValueAtTime(0, start);
    amplitude.gain.linearRampToValueAtTime(volume, start + 0.035);
    amplitude.gain.exponentialRampToValueAtTime(0.0001, start + 3.65);
    voice.connect(amplitude).connect(master);
    voice.start(start);
    voice.stop(start + 3.7);
  }
  let beat = 0,
    next = audio.currentTime;
  return () => {
    if (next < audio.currentTime) next = audio.currentTime;
    while (next < audio.currentTime + 1) {
      if (beat % 4 === 0) chords[beat / 4].forEach((key, i) => note(key, next + 0.076 * i, 0.25));
      note(melody[beat], next + 0.15, 0.21);
      next += 0.88;
      beat = (beat + 1) % 16;
    }
  };
}

export function music(button) {
  if (!window.AudioContext) return;
  button.hidden = false;
  let audio, play, timer;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      if (!audio) {
        audio = new AudioContext();
        play = score(audio);
      }
      if (timer) {
        clearInterval(timer);
        timer = null;
        await audio.suspend();
      } else {
        await audio.resume();
        play();
        timer = setInterval(play, 450);
      }
      button.setAttribute('aria-pressed', String(!!timer));
      if (timer) setLabel(button, '暂停音乐', 'Pause music');
      else setLabel(button, '播放音乐', 'Play music');
    } finally {
      button.disabled = false;
    }
  });
}
