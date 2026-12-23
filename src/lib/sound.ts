let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockAudio(): void {
  getAudioContext();
}

export function playOrderReadyChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 warm bell chime

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.14);

    gain.gain.setValueAtTime(0.001, now + idx * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.72);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.75);
  });
}

export function playNewOrderStaffAlert(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [880, 1174.66]; // Crisp café counter ding-dong

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.18);

    gain.gain.setValueAtTime(0.001, now + idx * 0.18);
    gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.18 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.18);
    osc.stop(now + idx * 0.18 + 0.58);
  });
}
