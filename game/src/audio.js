// Tiny WebAudio sound effects, generated offline in the browser.

export function createAudio() {
  let context = null;

  function ensureContext() {
    if (context) return context;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    return context;
  }

  function tone(frequency, duration, type = 'sine', gainValue = 0.05, slideTo = null) {
    const audio = ensureContext();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + duration);
    gain.gain.setValueAtTime(gainValue, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  }

  return {
    play(event) {
      if (event.type === 'jump') tone(420, 0.12, 'sine', 0.04, 720);
      if (event.type === 'corn') tone(880, 0.1, 'triangle', 0.05, 1180);
      if (event.type === 'hit') tone(180, 0.18, 'sawtooth', 0.05, 90);
      if (event.type === 'dodge') tone(660, 0.07, 'triangle', 0.03, 760);
      if (event.type === 'escaped') {
        tone(523, 0.16, 'triangle', 0.05);
        tone(784, 0.22, 'triangle', 0.05);
      }
      if (event.type === 'caught') tone(220, 0.3, 'sawtooth', 0.05, 110);
    },
  };
}
