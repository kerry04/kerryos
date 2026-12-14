import * as THREE from 'three';
import { HOOP } from './room.js';
import { solveShot } from './physics.js';
import { LINKS } from './config.js';

const projects = [
  [
    'SokoResult',
    'Kenyan prediction markets',
    'https://sokoresult.com',
    '#86efba',
  ],
  [
    'NBA Edge Finder',
    'Player projections & props',
    'https://nba-edge-finder-five.vercel.app/#props',
    '#ffae74',
  ],
  ['Soko Stock', 'Market dashboard', LINKS.stock, '#92c4ff'],
  ['KerryOS', 'Explore the source', LINKS.kerryos, '#cbb6ff'],
];
const socials = {
  GitHub: LINKS.github,
  LinkedIn: null,
  Instagram: null,
  X: null,
};
const kits = [
  ['Home', '#79bde7', '#102c52', '#fff'],
  ['Away', '#641e38', '#ffe8ac', '#fff1d4'],
  ['Third', '#182536', '#8ccfff', '#e2ef90'],
];

export function lounge({ room, ball, ui, audio, focus, leave, tour }) {
  const css = document.createElement('style');
  css.textContent = `
  #remote{position:fixed;z-index:9;bottom:calc(18px + env(safe-area-inset-bottom));right:16px;
    background:#101418ef;color:#f6f3ec;border:1px solid #ffffff30;border-radius:16px;
    padding:6px;box-shadow:0 8px 28px #0004;max-width:calc(100vw - 24px);font:13px Archivo,sans-serif}
  #remote .keys{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px}
  #remote button,#remote a{border:0;padding:10px 12px;min-height:40px;border-radius:10px;background:transparent;
    color:inherit;cursor:pointer;touch-action:manipulation;font:inherit;text-decoration:none;display:inline-flex;align-items:center}
  #remote button:hover,#remote a:hover{background:#ffffff20}
  #remote .active,#remote a{background:#a6dafa;color:#0b2031;font-weight:700}
  #remote button:disabled{opacity:.54;cursor:default}
  #remote small{display:block;text-align:center;padding:6px;font:11px 'IBM Plex Mono',monospace;color:#c4d6e1}
  #remote canvas{display:block;width:min(550px,86vw,75vh);height:auto;border-radius:10px;touch-action:none;cursor:crosshair}
  body:has(#remote[data-mode]:not([data-mode=""])) .hud:is(.bl,.tl){display:none}
  body:has(#remote:not([data-mode=""])) .tr{opacity:0;pointer-events:none;visibility:hidden}
  body:has(#remote[data-mode="tour"]) .tr{opacity:1;visibility:visible}
  body #remote#remote:has(canvas:not([hidden])){right:50%;bottom:50%;transform:translate(50%,50%);width:max-content;max-height:95dvh;overflow:auto;box-shadow:0 0 0 150vmax #07101ef5}
  #remote#remote canvas{width:min(900px,90vw,116vh)}
  #remote button.active:hover,#remote a:hover{background:white;color:#142436}
  #remote canvas[hidden],body:not(.entered) #remote,body.using-soko #remote,body:has(#panel.open) #remote{display:none}
  body:has(#remote) .hint{display:none}
  body:has(#remote[data-mode=tour]) #caption{bottom:calc(108px + env(safe-area-inset-bottom))}
  @media(max-width:780px){#remote{right:50%;transform:translateX(50%);width:max-content;bottom:calc(10px + env(safe-area-inset-bottom))}
    #remote button,#remote a{padding:8px;font-size:12px}body:has(#remote) .bl{display:none}
    body:has(#remote[data-mode=tour]) #caption{top:auto}
    body:has(#remote[data-mode=tv]) #remote{max-height:45vh;overflow:auto}}
  `;
  document.head.append(css);
  const root = document.createElement('section');
  root.id = 'remote';
  root.setAttribute('aria-label', 'Room controls');
  root.innerHTML =
    '<canvas width="640" height="360" hidden></canvas><small role="status"></small><div class="keys"></div>';
  document.body.append(root);
  const [screen, label, row] = root.children,
    ctx = screen.getContext('2d');
  const tv = room.props.tvScreen,
    original = tv.material;
  const map = new THREE.CanvasTexture(screen);
  map.colorSpace = THREE.SRGBColorSpace;
  const display = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  let mode = '',
    channel = 0,
    kit = 0,
    expanded = false,
    game = null,
    attempts = 0,
    made = 0,
    shot = -1,
    wait = 0,
    phase = 0;
  function key(title, fn, active = false) {
    const b = document.createElement('button');
    b.textContent = title;
    b.onclick = () => {
      if (audio.enabled) audio.sfx.pad(room.props.tvCenter);
      fn?.();
    };
    if (active) b.className = 'active';
    row.append(b);
    return b;
  }
  function link(name, url) {
    if (!url) {
      key(name + ' · soon', null).disabled = true;
      return;
    }
    const a = document.createElement('a');
    a.textContent = name + ' ↗';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    row.append(a);
  }
  function reset(next = '') {
    room.props.shirt.emissive.set(next==='jersey'?0xffffff:0);
    room.props.shirt.emissiveIntensity=.32;
    mode = next;
    root.dataset.mode = next;
    row.replaceChildren();
    label.textContent = '';
    label.hidden = true;
    screen.hidden = true;
    tv.material = original;
    game = null;
  }
  function note(text) {
    label.hidden = false;
    label.textContent = text;
  }
  function home() {
    reset();
    key('TV', () => open('tv'), true);
    key('Kits', () => open('jersey'));
    key('Shoot', () => open('hoop'));
    key('Connect', () => open('links'));
  }
  function close() {
    home();
    leave();
  }
  function open(id) {
    reset(id);
    focus(id);
    if (id === 'tv') {
      expanded = false;
      showChannel();
    }
    if (id === 'jersey') {
      note('MANCHESTER CITY  /  OBAI 10');
      kits.forEach(([name], i) =>
        key(
          name,
          () => {
            dress(i);
            open(id);
          },
          i === kit,
        ),
      );
    }
    if (id === 'links')
      for (const [name, url] of Object.entries(socials)) link(name, url);
    if (id === 'hoop') {
      const meter = document.createElement('meter');
      meter.max = 1;
      meter.low = 0.39;
      meter.high = 0.61;
      meter.optimum = 0.5;
      meter.style.width = '116px';
      row.append(meter);
      const b = key(
        'Shoot',
        () => {
          if (wait > 0 || !ball.isFree()) return;
          const from = HOOP.rim.clone().add(new THREE.Vector3(0, -0.72, 2.55));
          const target = HOOP.rim.clone();
          target.x += (meter.value - 0.5) * 1.45;
          target.z -= 0.015;
          ball.state.pos.copy(from);
          ball.release(solveShot(from, target, 48), new THREE.Vector3(5, 0, 0));
          attempts++;
          shot = ball.state.shotId;
          wait = 1.65;
          phase = 0;
          note('In flight…');
        },
        true,
      );
      root.tick = (dt) => {
        phase += dt;
        meter.value = 0.5 + 0.5 * Math.sin(phase * 3.6 - 1.57);
        wait = Math.max(0, wait - dt);
        b.disabled = wait > 0 || !ball.isFree();
        if (shot >= 0 && ball.state.scoredShot === shot) {
          shot = -1;
          made++;
          note('Bucket!  ' + made + ' / ' + attempts);
        }
        if (!wait) {
          if (shot >= 0) shot = -1;
          const msg = !ball.isFree()
            ? 'Kerry has the ball'
            : 'Hit the centre  ·  ' + made + ' / ' + attempts + ' made';
          if (label.textContent !== msg) note(msg);
        }
      };
    }
    if (id !== 'tv') key('Done', close);
  }
  const base = room.props.shirt.map,
    cache = [base];
  function dress(i) {
    kit = i;
    try {
      localStorage.setItem('room:kit', String(i));
    } catch {}
    if (!cache[i]) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 640;
      const x = c.getContext('2d'),
        [, fabric, trim, ink] = kits[i];
      x.fillStyle = fabric;
      x.fillRect(0, 0, 512, 640);
      x.strokeStyle = trim;
      for (let j = -640; j < 640; j += i === 1 ? 34 : 12) {
        x.lineWidth = i === 1 ? 4 : 1;
        x.globalAlpha = 0.22;
        x.beginPath();
        x.moveTo(j, 0);
        x.lineTo(j + (i === 1 ? 640 : 0), 640);
        x.stroke();
      }
      x.globalAlpha = 1;
      x.lineWidth = 14;
      x.beginPath();
      x.ellipse(256, 2, 83, 43, 0, 0, Math.PI);
      x.stroke();
      for (const x0 of [0, 435]) {
        x.fillStyle = trim;
        x.fillRect(x0, 151, 77, 10);
        x.fillRect(x0, 168, 77, 3);
      }
      x.textAlign = 'center';
      x.fillStyle = ink;
      x.font = '700 55px Archivo,sans-serif';
      x.fillText('OBAI', 256, 171);
      x.font = '900 230px Archivo,sans-serif';
      x.fillText('10', 256, 429);
      x.font = '700 15px Archivo,sans-serif';
      x.fillText('M A N C H E S T E R   •   C I T Y', 256, 516);
      cache[i] = base.clone();
      cache[i].source = new THREE.Source(c);
      cache[i].needsUpdate = true;
    }
    room.props.shirt.map = room.props.shirt.emissiveMap = cache[i];
  }
  dressInitial();
  function dressInitial(){room.props.shirt.emissiveMap=base;room.props.shirt.needsUpdate=true;}
  try {
    const saved = Number(localStorage.getItem('room:kit'));
    if (kits[saved]) dress(saved);
  } catch {}
  function showChannel() {
    reset('tv');
    tv.material = display;
    const p = projects[channel];
    if (p) {
      const [name, desc, url, color] = p;
      const gradient = ctx.createLinearGradient(0, 0, 640, 360);
      gradient.addColorStop(0, '#071226');
      gradient.addColorStop(1, color);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#07101edd';
      ctx.fillRect(0, 0, 640, 360);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.ellipse(566, 125 + i * 8, 156, 47 + i * 2, -0.65, 0, 7);
        ctx.stroke();
      }
      write(
        'KERRY  /  PROJECTS                                      0' +
          (channel + 1),
        32,
        46,
        17,
        color,
      );
      write(name, 32, 212, 45);
      write(desc, 34, 251, 21, color);
      write('NAIROBI    •    KERRY OBAI', 34, 329, 14);
      note(name + '   ·   ' + (channel + 1) + ' / 6');
      map.needsUpdate = true;
    } else {
      game = arcade(channel === 4, ctx, write, () => {
        if (audio.enabled) audio.sfx.pad(room.props.tvCenter);
      });
      expanded = true;
      note(
        channel === 4
          ? 'Penalty shootout · Tap the goal to shoot'
          : 'Night drive · Drag to steer past traffic',
      );
    }
    screen.hidden = !expanded;
    key('‹ Prev', () => {
      channel = (channel + 5) % 6;
      showChannel();
    });
    if (p) link('Open project', p[2]);
    else key('Restart', showChannel, true);
    key('Next ›', () => {
      channel = (channel + 1) % 6;
      showChannel();
    });
    if (p) {
      key('Games', () => {
        channel = 4;
        showChannel();
      });
      key(expanded ? 'Shrink' : 'Expand', () => {
        expanded = !expanded;
        showChannel();
      });
    }
    key('Music', () => {
      home();
      focus('music');
    });
    key('Done', close);
  }
  function write(s, x, y, size, color = '#fff') {
    ctx.fillStyle = color;
    ctx.font = '700 ' + size + 'px Archivo,sans-serif';
    ctx.fillText(s, x, y);
  }
  function input(e) {
    const r = screen.getBoundingClientRect();
    game?.input(
      ((e.clientX - r.left) * 640) / r.width,
      ((e.clientY - r.top) * 360) / r.height,
    );
  }
  screen.onpointerdown = (e) => {
    screen.setPointerCapture(e.pointerId);
    input(e);
  };
  screen.onpointermove = (e) => {
    if (e.buttons && channel === 5) input(e);
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode) {
      if (mode === 'tour') tour('exit');
      else close();
    }
  });
  home();
  return {
    home,
    open,
    get watching() {
      return mode === 'tv';
    },
    step(dt) {
      if (game) {
        game.draw(dt);
        map.needsUpdate = true;
      }
      if (mode === 'hoop') root.tick(dt);
    },
    chapter(i, n, paused) {
      reset('tour');
      note('ROOM TOUR   /   ' + (i + 1) + ' of ' + n);
      key('Back', () => tour(-1)).disabled = i === 0;
      key(paused ? 'Resume' : 'Pause', () => tour(0), true);
      key(i === n - 1 ? 'Finish' : 'Next', () => tour(1));
      key('Exit', () => tour('exit'));
    },
  };
}

function arcade(football, x, write, hit) {
  let time = 0,
    points = 0,
    shots = 0,
    aim = null,
    age = 0,
    result = '',
    car = 0,
    target = 0,
    over = false;
  const traffic = [0, 1, 2].map((i) => ({ lane: i - 1, z: i * 0.42 - 0.3 }));
  function box(a, b, w, h, color) {
    x.fillStyle = color;
    x.fillRect(a, b, w, h);
  }
  function dot(a, b, r, color) {
    x.fillStyle = color;
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
  }
  function input(a, b) {
    if (football) {
      if (aim || shots >= 5) return;
      hit();
      aim = [a, b];
      age = 0;
      result = '';
      shots++;
    } else target = Math.max(-1, Math.min(1, (a - 320) / 152));
  }
  function draw(dt) {
    if (over) return;
    time += dt;
    const sky = x.createLinearGradient(0, 0, 0, 180);
    sky.addColorStop(0, '#06112b');
    sky.addColorStop(1, football ? '#43657c' : '#fa8054');
    box(0, 0, 640, 360, sky);
    if (football) {
      for (let i = 0; i < 380; i++)
        dot(
          (i * 137) % 640,
          46 + ((i * 79) % 102),
          1.6,
          ['#d0efff', '#8ebbea', '#375580'][i % 3],
        );
      for (let i = 0; i < 12; i++)
        box(i * 54, 150, 54, 210, i % 2 ? '#317c55' : '#2a724d');
      box(104, 60, 432, 139, '#10253e99');
      for (let i = 104; i < 540; i += 12) box(i, 60, 1, 140, '#ffffff48');
      for (let i = 61; i < 200; i += 10) box(104, i, 432, 1, '#ffffff48');
      box(98, 55, 444, 6, 'white');
      box(98, 55, 6, 146, 'white');
      box(536, 55, 6, 146, 'white');
      box(0, 200, 640, 2, '#fff9');
      const keeper = 320 + 149 * Math.sin(time * 2.2);
      dot(keeper, 105, 12, '#bb7951');
      box(keeper - 16, 117, 32, 46, '#ffb521');
      box(keeper - 45, 125, 90, 10, '#ffb521');
      for (const side of [-1, 1]) {
        dot(keeper + side * 48, 130, 8, 'white');
        box(keeper + side * 12 - 6, 163, 12, 36, '#142039');
      }
      age += dt;
      const f = aim ? Math.min(1, age / 0.46) : 0;
      const bx = 320 + ((aim?.[0] ?? 320) - 320) * f,
        by = 309 + ((aim?.[1] ?? 309) - 309) * f - 45 * Math.sin(f * Math.PI);
      dot(bx, by, 19 - 11 * f, 'white');
      dot(bx, by, 7 - 4 * f, '#172132');
      if (f === 1 && !result) {
        result =
          bx < 112 || bx > 528 || by < 69 || by > 192
            ? 'WIDE'
            : Math.abs(bx - keeper) < 53 && by > 90
              ? 'SAVED'
              : 'GOAL';
        if (result === 'GOAL') points++;
      }
      write(
        'NAIROBI   /   PENALTIES                         ' +
          points +
          ' GOALS    •    ' +
          shots +
          '/5',
        20,
        30,
        19,
      );
      if (result) write(result, 260, 254, 32);
      if (age > 1.25) {
        aim = null;
        result = '';
        if (shots === 5) {
          write('Full time   ' + points + '/5', 228, 286, 25);
          over = true;
        }
      }
    } else {
      dot(414, 104, 42, '#ffcd91');
      for (let i = 0; i < 32; i++) {
        const h = 16 + ((i * 43) % 72);
        box(i * 21, 143 - h, 22, h, '#18213d');
        for (let j = 6; j < h; j += 9)
          box(i * 21 + 5, 143 - j, 4, 3, '#ffce81');
      }
      const bend = (z) => 320 + Math.sin(time * 0.9) * 92 * (1 - z) ** 2;
      for (let j = 0; j < 220; j++) {
        const z = j / 220,
          w = 25 + z * 284,
          b = bend(z),
          stripe = Math.sin(28 * Math.log(z + 0.11) - time * 13) > 0;
        box(0, j + 141, 640, 1, '#102034');
        box(b - w, j + 141, w * 2, 1, '#353747');
        for (const sign of [-1, 1]) {
          box(b + sign * w, j + 141, 3 + z * 4, 1, stripe ? '#ff8068' : '#eee');
          if (stripe) box(b + (sign * w) / 3, j + 141, 1 + z * 3, 1, '#eff3ee');
        }
      }
      function vehicle(a, b, w, color) {
        box(a - w * 0.5, b - w * 0.44, w, w * 0.44, color);
        box(a - w * 0.36, b - w * 0.64, w * 0.72, w * 0.22, color);
        box(a - w * 0.31, b - w * 0.6, w * 0.62, w * 0.16, '#132436');
        for (const side of [-1, 1])
          box(
            a + side * w * 0.35 - w * 0.1,
            b - w * 0.31,
            w * 0.2,
            w * 0.09,
            '#ff4938',
          );
      }
      car += (target - car) * (1 - Math.exp(-dt * 10));
      for (const o of traffic) {
        o.z += dt * (0.38 + Math.min(0.45, points * 0.02));
        if (o.z > 1.12) {
          o.z -= 1.26;
          o.lane = Math.floor(Math.random() * 3) - 1;
          points++;
        }
        if (o.z < 0) continue;
        vehicle(
          bend(o.z) + o.lane * (17 + 188 * o.z),
          141 + 220 * o.z,
          10 + o.z * 70,
          '#ffb750',
        );
        if (o.z > 0.72 && o.z < 0.98 && Math.abs(o.lane - car) < 0.47)
          over = true;
      }
      vehicle(bend(0.84) + car * 175, 332, 88, '#85d5ff');
      write('NIGHT DRIVE    /    ' + points + ' PASSED', 20, 33, 20);
      if (over) hit();
      if (over) write('CRASH  •  ' + points + ' passed', 185, 170, 30);
    }
  }
  return { draw, input };
}
