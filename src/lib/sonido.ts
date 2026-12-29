let ctx: AudioContext | null = null;

const nota = (c: AudioContext, hz: number, cuando: number, dura: number) => {
  const o = c.createOscillator();
  const v = c.createGain();
  o.type = "square";
  o.frequency.value = hz;
  v.gain.setValueAtTime(0.05, cuando);
  v.gain.exponentialRampToValueAtTime(0.001, cuando + dura);
  o.connect(v).connect(c.destination);
  o.start(cuando);
  o.stop(cuando + dura);
};

/** Sonidos de 8 bits hechos en el momento, sin archivos. */
export const sonar = (cual: "comer" | "fiesta") => {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const t = ctx.currentTime;
    const notas = cual === "comer" ? [392, 587] : [523, 659, 784, 1047];
    notas.forEach((hz, i) => nota(ctx!, hz, t + i * 0.08, 0.1));
  } catch {
    // Sin audio no pasa nada
  }
};
