import * as THREE from 'three';
import { HOOP } from './room.js';

export function court({ scene, camera, ball, renderer, flyTo, controls, audio, exit }) {
  const { rim, board } = HOOP;
  const V = THREE.Vector3;
  const s = ball.state;
  const home = new V(rim.x, 1.99, -0.08);
  const hand = s.pos.clone(), start = hand.clone();
  const velocity = new V(), spin = new V(9, 0, 0);
  const canvas = renderer.domElement;
  let phase = 'return', elapsed = 0, duration = 0.88, drag = null;
  let made = 0, attempts = 0, streak = 0, shot, scoredAt, power;
  ball.visitor = true;
  ball.hold(() => hand);
  s.ang.setScalar(0);
  flyTo(new V(rim.x, 2.72, 2.05), new V(rim.x, 1.97, rim.z), duration);

  const hud = document.createElement('div');
  hud.id = 'court';
  hud.innerHTML = `
    <style>
      #court {position:fixed;inset:0;pointer-events:none;z-index:12;color:#fff7e8;
        font:600 12px var(--f-mono,monospace);user-select:none}
      #court .plate {position:absolute;background:rgba(19,18,17,.92);border:1px solid #ffffff29;
        border-radius:14px;box-shadow:0 5px 22px #0003;backdrop-filter:blur(10px)}
      #court header,#court button {top:max(12px,env(safe-area-inset-top))}
      #court header {left:12px;display:flex;padding:9px 14px;gap:14px}
      #court section+section {border-left:1px solid #ffffff30;padding-left:14px}
      #court small {display:block;font-size:9px;letter-spacing:1.4px;color:#cec6b8}
      #court b {font:900 22px var(--f-display,sans-serif);font-variant-numeric:tabular-nums}
      #court section+section b {color:#ffc563}
      #court button {right:12px;pointer-events:auto;cursor:pointer;padding:12px 15px;min-height:44px}
      #court button:hover {background:#42392c}
      #court footer {bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);
        padding:11px 16px;text-align:center;white-space:nowrap;font-size:clamp(10px,3vw,13px)}
      #court aside {position:relative;margin:9px auto 2px;width:min(200px,60vw);height:5px;
        border-radius:4px;background:linear-gradient(to right,#ffffff38 68%,#84efae 68% 75%,#ffffff38 75%)}
      #court i {position:absolute;top:-3px;width:4px;height:11px;background:white;border-radius:3px}
      @media(max-height:480px){#court footer{bottom:4px;padding:6px 12px}#court aside{margin-top:5px}}
    </style>
    <header class="plate"><section><small>MADE</small><b>0 / 0</b></section>
      <section><small>STREAK</small><b>0</b></section></header>
    <button type="button" class="plate">Exit ×</button>
    <footer class="plate"><span role="status">Getting the ball…</span><aside hidden><i></i></aside></footer>`;
  document.body.append(hud);
  const [score, run] = hud.querySelectorAll('b');
  const hint = hud.querySelector('span'), meter = hud.querySelector('aside');
  const tick = hud.querySelector('i');
  hud.querySelector('button').onclick = () => exit();
  function message(text, color = '') {
    hint.textContent = text;
    hint.style.color = color;
  }

  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffc563, toneMapped: false }), 24);
  dots.frustumCulled = false;
  dots.visible = false;
  scene.add(dots);
  const p = new V(), v = new V(), matrix = new THREE.Matrix4();
  // Match physics.js gravity, drag and semi-implicit integration through first contact.
  const h = 1 / 300, dragFactor = 1 - 0.015 * h;
  const steps = 240;
  let range = 0, drop = 0, speed = 1, fall = 0;
  for (let i = 0; i < steps; i++) {
    speed *= dragFactor;
    fall = (fall - 9.81 * h) * dragFactor;
    range += speed * h;
    drop += fall * h;
  }
  function preview() {
    p.copy(home);
    v.copy(velocity);
    dots.count = 0;
    for (let i = 1; i <= steps; i++) {
      v.y -= 9.81 * h;
      v.multiplyScalar(dragFactor);
      p.addScaledVector(v, h);
      const radial = Math.hypot(p.x - rim.x, p.z - rim.z);
      if (Math.hypot(radial - HOOP.R, p.y - rim.y) < ball.R + HOOP.tube ||
          (p.z <= board.z + ball.R + 0.013 && p.y <= board.y1 + ball.R &&
           p.x >= board.x0 - ball.R && p.x <= board.x1 + ball.R)) break;
      if (i % 10 === 0) {
        const r = i === steps ? 0.036 : 0.013 + i * 0.00003;
        dots.setMatrixAt(dots.count++, matrix.makeScale(r, r, r).setPosition(p));
      }
    }
    dots.instanceMatrix.needsUpdate = true;
    dots.visible = true;
  }

  function ready() {
    phase = 'ready';
    drag = null;
    dots.visible = false;
    meter.hidden = true;
    message('Drag up to aim · Release to shoot');
  }
  function aim(e) {
    if (drag?.id !== e.pointerId) return;
    const clamp = THREE.MathUtils.clamp;
    power = clamp((drag.y - e.clientY) / (drag.height * 0.4), 0, 1.4);
    const side = clamp((e.clientX - drag.x) / drag.width, -1, 1);
    // Fine adjustment near centre, wider travel at the edges.
    const dx = side * (0.68 + Math.abs(side) * 1.5);
    const dz = (1 - power) * (0.92 + Math.abs(1 - power) * 1.35);
    velocity.set(dx, rim.y - home.y - drop, rim.z - home.z + dz).divideScalar(range);
    const aligned = Math.abs(dx) < 0.065 && Math.abs(dz) < 0.045;
    meter.hidden = false;
    tick.style.left = `calc(${100 * power / 1.4}% - 2px)`;
    message(power < 0.2 ? 'Drag up to shoot' : aligned ? 'Release!' :
      Math.abs(dx) >= 0.065 ? (dx > 0 ? 'Aim left' : 'Aim right') :
      power < 1 ? 'More power' : 'Less power', aligned ? '#84efae' : '#ffc563');
    dots.material.color.set(aligned ? 0x84efae : 0xffc563);
    preview();
  }
  function down(e) {
    if (phase !== 'ready' || drag || e.button !== 0 || !e.isPrimary) return;
    const { width, height } = canvas.getBoundingClientRect();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, height, width: Math.min(width, height) };
    canvas.setPointerCapture(e.pointerId);
    aim(e);
  }
  function cancel(e) {
    if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return;
    const id = drag.id;
    ready();
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function up(e) {
    if (drag?.id !== e.pointerId) return;
    aim(e);
    cancel(e);
    if (power < 0.2) return;
    phase = 'flight';
    elapsed = 0;
    scoredAt = null;
    s.lastScoreCheckY = home.y;
    ball.release(velocity, spin);
    shot = s.shotId;
    score.textContent = `${made} / ${++attempts}`;
    message('In the air…');
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  for (const [name, fn] of Object.entries({ pointerdown: down, pointermove: aim,
    pointerup: up, pointercancel: cancel, lostpointercapture: cancel })) {
    canvas.addEventListener(name, fn, options);
  }
  window.addEventListener('blur', cancel, options);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.repeat && !e.defaultPrevented) exit();
  }, options);

  function update(dt) {
    elapsed += dt;
    if (phase === 'return') {
      const t = Math.min(1, elapsed / duration);
      const k = t * t * (3 - 2 * t);
      hand.lerpVectors(start, home, k);
      hand.y += 0.32 * Math.sin(Math.PI * k);
      if (t === 1) ready();
    } else if (phase === 'flight') {
      if (s.scoredShot === shot && scoredAt === null) {
        scoredAt = elapsed;
        score.textContent = `${++made} / ${attempts}`;
        run.textContent = String(++streak);
        message(s.rimHitShot === shot ? 'Bucket!' : 'Swish!', '#84efae');
        run.animate?.([{ transform: 'scale(1.5)', color: '#fff' }, {}], 380);
      }
      if (scoredAt !== null ? elapsed - scoredAt > 0.48 :
          elapsed > 3 || (elapsed > 0.65 && s.pos.y < 1.25 && s.vel.y < 0) || s.onFloor) {
        if (scoredAt === null) {
          streak = 0;
          run.textContent = '0';
          message(s.rimHitShot === shot ? 'Rim out' : 'Miss', '#ffc563');
        }
        start.copy(s.pos);
        hand.copy(start);
        ball.hold(() => hand);
        s.ang.setScalar(0);
        phase = 'return';
        duration = 0.66;
        elapsed = 0;
      }
    }
  }
  function dispose() {
    if (phase === 'closed') return;
    cancel({});
    events.abort();
    hud.remove();
    scene.remove(dots);
    dots.dispose();
    dots.geometry.dispose();
    dots.material.dispose();
    if (phase !== 'flight') ball.release(new V(), new V());
    ball.visitor = false;
    phase = 'closed';
  }
  return { update, dispose };
}
