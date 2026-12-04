(() => {
 const $ = id => document.getElementById(id);
 const housing = document.querySelector('.sim-housing');
 const stations = [...document.querySelectorAll('.sim-station')];
 const buttons = [...document.querySelectorAll('[data-sim-action]')];
 const stageNames = ['NORMALIZACIÓN', 'PROCESAMIENTO ACADÉMICO', 'EVALUACIÓN', 'CERTIFICACIÓN'];
 const messages = ['Eliminando diferencias. Ajustando estudiante al perfil estándar.', 'IA resolviendo talleres, proyectos y actividades.', 'IA evaluando los productos generados por IA.', 'Verificando requisitos administrativos. Preparando diploma.'];
 const errors = [
  ['ERROR 404', 'Pensamiento divergente no contemplado en el procedimiento.'],
  ['FALLO CRÍTICO DEL SISTEMA', 'Se ha detectado un error humano. Restaurando la eficiencia académica.'],
  ['ERROR DETECTADO', 'El aprendizaje ha sido interrumpido para proteger los indicadores de calidad.'],
  ['ERROR DE PROPÓSITO', 'El sentido de la educación no figura entre los requisitos de graduación.']
 ];
 let active = false, paused = false, stage = -1, elapsed = 0, previous = 0;
 let pressed = new Set(), audioContext;
 const travel = 1200, dwell = 6500, cycle = travel + dwell;
 function screen(title, message) {
  $('sim-oled').replaceChildren();
  const strong = document.createElement('strong'), span = document.createElement('span');
  strong.textContent = title; span.textContent = message; $('sim-oled').append(strong, span);
 }
 function sound(failure) {
  if (!$('sim-sound').checked) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audioContext ??= new Audio();
  audioContext.resume().catch(() => {});
  (failure ? [220, 165, 220, 165] : [523, 659, 784]).forEach((freq, i) => {
   const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
   const start = audioContext.currentTime + i * .18;
   oscillator.type = failure ? 'square' : 'sine'; oscillator.frequency.value = freq;
   gain.gain.setValueAtTime(.035, start); gain.gain.exponentialRampToValueAtTime(.001, start + .16);
   oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(start); oscillator.stop(start + .17);
  });
 }
 function syncButtons() {
  buttons.forEach((button, index) => {
   button.disabled = !active || paused || index !== stage || elapsed % cycle < travel || pressed.has(index);
   button.classList.toggle('sim-pressed', pressed.has(index));
   button.setAttribute('aria-pressed', String(pressed.has(index)));
  });
 }
 function finish() {
  active = false; paused = false;
  const failed = [0, 1, 2].every(index => pressed.has(index));
  const interrupted = pressed.size > 0;
  const compliance = (4 - pressed.size) * 25;
  housing.classList.remove('sim-running'); housing.classList.add(interrupted ? 'sim-failed' : 'sim-success');
  $('sim-pause').disabled = true; $('sim-start').disabled = false; $('sim-start').textContent = 'Volver a simular';
  $('sim-outcome').hidden = false;
  if (failed) {
   screen('FALLO IRRECUPERABLE · REINICIO NECESARIO', `Procesos interrumpidos: ${pressed.size}/4 · Requisitos del sistema: ${compliance} %. La máquina ha fallado. La educación ha comenzado.`);
   $('sim-outcome').innerHTML = '<h3>El fracaso del sistema</h3><p>Se ha detectado un estudiante que cuestiona, se equivoca y aprende. Imposible continuar con la producción en serie.</p><strong>LA MÁQUINA HA FALLADO. LA EDUCACIÓN HA COMENZADO.</strong>';
   $('sim-hint').textContent = 'El estudiante permanece en la banda. La producción se ha detenido. Reinicia para realizar otro recorrido.';
  } else if (interrupted) {
   screen('PROCESO INCOMPLETO · REINICIO NECESARIO', `Procesos interrumpidos: ${pressed.size}/4 · Requisitos del sistema: ${compliance} % · Certificación bloqueada.`);
   $('sim-outcome').innerHTML = `<h3>Es necesario reiniciar el proceso</h3><p>Procesos interrumpidos: <strong>${pressed.size} de 4</strong>. Requisitos del sistema cumplidos: <strong>${compliance} %</strong>. No se dispensa un diploma.</p><p>El estudiante permanece en la máquina. Estos indicadores representan el cumplimiento del procedimiento, no una medida de su aprendizaje.</p>`;
   $('sim-hint').textContent = 'Pulsa Reiniciar o Volver a simular para comenzar un nuevo recorrido.';
  } else {
   screen('¡NUEVO DIPLOMA!', 'Requisitos cumplidos: 100 % · Aprendizaje verificado: N/A · Profesionales certificados: +1');
   $('sim-student').classList.add('sim-discarded'); $('sim-diploma').hidden = false;
   $('sim-outcome').innerHTML = '<h3>El éxito del sistema</h3><p>El estudiante es descartado y se entrega un diploma. Requisitos cumplidos: <strong>100 %</strong>. Aprendizaje verificado: <strong>N/A</strong>. Profesionales certificados: <strong>+1</strong>.</p><p>Gracias por no interrumpir el proceso.</p>';
   $('sim-hint').textContent = 'Para explorar el otro desenlace, vuelve a iniciar y pulsa cuestionar, equivocarse y aprender en sus estaciones.';
  }
  syncButtons(); sound(interrupted);
 }
 function render() {
  const nextStage = Math.min(3, Math.floor(elapsed / cycle));
  if (stage !== nextStage) {
   stage = nextStage;
   if (pressed.has(stage)) screen(...errors[stage]);
   else screen(stageNames[stage], messages[stage]);
   stations.forEach((node, index) => node.classList.toggle('sim-active', index === stage));
  }
  const local = elapsed % cycle, progress = Math.min(1, local / travel), eased = progress * progress * (3 - 2 * progress);
  const from = stage === 0 ? 2 : 12.5 + (stage - 1) * 25, to = 12.5 + stage * 25;
  $('sim-student').style.left = `${from + (to - from) * eased}%`;
  if (!pressed.has(stage)) $('sim-hint').textContent = local < travel ? 'El estudiante avanza hacia la siguiente estación…' : `Estación ${stage + 1} de 4 · ${Math.max(0, Math.ceil((cycle - local) / 1000))} s para intervenir.`;
  syncButtons();
 }
 function reset() {
  active = false; paused = false; stage = -1; elapsed = 0; pressed.clear();
  housing.classList.remove('sim-running', 'sim-failed', 'sim-success');
  stations.forEach(node => node.classList.remove('sim-active'));
  $('sim-student').classList.remove('sim-discarded'); $('sim-student').style.left = '2%';
  $('sim-diploma').hidden = true; $('sim-outcome').hidden = true;
  $('sim-start').disabled = false; $('sim-start').textContent = 'Introducir estudiante e iniciar';
  $('sim-pause').disabled = true; $('sim-pause').textContent = 'Pausar';
  $('sim-hint').textContent = 'Pulsa iniciar. Los botones se habilitan cuando el estudiante llega a su estación.';
  screen('SISTEMA ACADÉMICO', 'Esperando estudiante…'); syncButtons();
 }
 $('sim-start').onclick = () => { reset(); active = true; housing.classList.add('sim-running'); $('sim-start').disabled = true; $('sim-pause').disabled = false; render(); };
 $('sim-reset').onclick = reset;
 $('sim-pause').onclick = () => {
  paused = !paused; housing.classList.toggle('sim-running', !paused);
  $('sim-pause').textContent = paused ? 'Continuar' : 'Pausar'; syncButtons();
 };
 buttons.forEach((button, index) => button.addEventListener('click', () => {
  if (button.disabled) return;
  pressed.add(index);
  screen(...errors[index]); $('sim-hint').textContent = 'Intervención registrada. El sistema intenta continuar…';
  syncButtons(); sound(true);
 }));
 function tick(now) {
  const delta = previous ? Math.min(now - previous, 100) : 0; previous = now;
  // Switching weeks or hiding the browser never consumes the intervention time.
  if (active && !paused && !document.hidden && !$('week-3').hidden) {
   elapsed += delta;
   if (elapsed >= cycle * 4) finish(); else render();
  }
  requestAnimationFrame(tick);
 }
 reset(); requestAnimationFrame(tick);
})();
