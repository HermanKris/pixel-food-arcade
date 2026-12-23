let gameAudio;
function playTone(frequency) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    gameAudio ??= new Audio();
    const tone = gameAudio.createOscillator();
    const volume = gameAudio.createGain();
    const now = gameAudio.currentTime;
    tone.type = 'square';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.025, now);
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    tone.connect(volume).connect(gameAudio.destination);
    tone.start(now);
    tone.stop(now + 0.1);
  } catch { /* Audio is optional on browsers without playback support. */ }
}
