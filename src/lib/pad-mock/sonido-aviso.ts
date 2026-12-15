// Dos tonos cortos: alguien atendió una consulta (ATLAS-1639). Se escucha
// aunque el asesor esté mirando el CRM. Generado acá para no sumar un archivo.
export function sonarAviso() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((frecuencia, i) => {
      const inicio = ctx.currentTime + i * 0.14;
      const tono = ctx.createOscillator();
      const volumen = ctx.createGain();
      tono.frequency.value = frecuencia;
      volumen.gain.setValueAtTime(0.0001, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.12, inicio + 0.02);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.13);
      tono.connect(volumen).connect(ctx.destination);
      tono.start(inicio);
      tono.stop(inicio + 0.14);
    });
    window.setTimeout(() => void ctx.close(), 600);
  } catch {
    // Sin audio disponible, quedan el badge y el aviso.
  }
}
