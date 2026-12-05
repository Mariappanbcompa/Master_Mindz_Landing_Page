(() => {
  'use strict';

  const cv = document.getElementById('aron3d');
  if (!cv || !window.THREE) return;

  const THREE = window.THREE;
  const bubbleEl = document.getElementById('mmBotBubble');

  // Tuning constants
  const SPEED = 1.35;
  const MAX_SIZE = 104;
  const ROUTINE = [
    ['walk', 8],
    ['wave', 3.8],
    ['walk', 7],
    ['spin', 3.4],
    ['jog', 5.5],
    ['jump', 1.8],
    ['walk', 7],
    ['rest', 6.5]
  ];

  const GREETINGS = [
    "Hi there! I'm <mark>Aron</mark>!",
    'Welcome to <mark>Master Mindz</mark>!',
    'Need help with <mark>Excel &amp; VBA</mark>?',
    'Click me to <mark>chat</mark>!',
    '<mark>40 hrs live</mark> weekend batch!',
    'Ready to <mark>automate</mark> Excel?'
  ];

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  } catch (e) {
    cv.hidden = true;
    return;
  }

  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  const C = h => new THREE.Color(h).convertSRGBToLinear();

  // Studio reflections for glossy toy-plastic finish
  try {
    const env = new THREE.Scene();
    env.background = C('#56665d');
    const panel = (c, k, x, y, z, w, h) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k), side: THREE.DoubleSide })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    panel('#ffffff', 2.2, -4, 5, 4, 5, 3);
    panel('#ffffff', 1.1, 6, 2, 2, 2, 6);
    panel('#eafff1', 1.3, 0, 7, -2, 8, 4);
    panel('#ffffff', 0.55, 0, -6, 0, 12, 12);
    panel('#6dffa0', 1.2, -6, 1, -4, 2, 5);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.04).texture;
  } catch (e) {}

  scene.add(new THREE.HemisphereLight(0xffffff, 0x33513f, 0.32));
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(-3, 5, 6);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x7dffae, 0.5);
  rim.position.set(4, 2, -4);
  scene.add(rim);

  const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial({
    color: C(c),
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.7,
    ...o
  });

  const white = mat('#c9d3ce', { roughness: 0.38, clearcoat: 0.5, envMapIntensity: 0.5 });
  const dark = mat('#07412a', { roughness: 0.28, envMapIntensity: 0.55 });
  const green = mat('#12ad3a', {
    roughness: 0.22,
    emissive: C('#06501a'),
    emissiveIntensity: 0.35,
    envMapIntensity: 0.45
  });
  const glow = mat('#6dff8a', {
    emissive: C('#17b83c'),
    emissiveIntensity: 0.65,
    envMapIntensity: 0.35
  });

  const add = (parent, geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = add(p, new THREE.SphereGeometry(r, 40, 28), m, x, y, z);
    o.scale.set(sx, sy, sz);
    return o;
  };
  const ring = (p, r, t, m, x, y, z) => {
    const o = add(p, new THREE.TorusGeometry(r, t, 16, 48), m, x, y, z);
    o.rotation.x = Math.PI / 2;
    return o;
  };
  const tube = (p, r1, r2, len, m, x = 0, y = 0, z = 0) =>
    add(p, new THREE.CylinderGeometry(r1, r2, len, 32), m, x, y, z);

  function limb(p, r1, r2, len, m) {
    tube(p, r1, r2, len, m, 0, -len / 2, 0);
    ball(p, r1, m, 0, 0, 0);
    ball(p, r2, m, 0, -len, 0);
  }

  function soft(a, b, c, n) {
    const g = new THREE.SphereGeometry(1, 72, 52);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = Math.pow(
        Math.pow(Math.abs(v.x / a), n) +
        Math.pow(Math.abs(v.y / b), n) +
        Math.pow(Math.abs(v.z / c), n),
        -1 / n
      );
      p.setXYZ(i, v.x * k, v.y * k, v.z * k);
    }
    g.computeVertexNormals();
    return g;
  }

  function patch(S, hw, hh, cy, m, lift) {
    const N = 40;
    const pos = [];
    const uv = [];
    const idx = [];
    for (let j = 0; j <= N; j++) {
      const v = -Math.cos((j / N) * Math.PI);
      const w = hw * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), m)), 1 / m);
      for (let i = 0; i <= N; i++) {
        const px = w * (-Math.cos((i / N) * Math.PI));
        const py = cy + v * hh;
        const pz = S[2] * Math.pow(
          Math.max(0, 1 - Math.pow(Math.abs(px / S[0]), S[3]) - Math.pow(Math.abs(py / S[1]), S[3])),
          1 / S[3]
        );
        pos.push(px, py, pz + lift);
        uv.push(0.5 + px / (2 * hw), 0.5 + v / 2);
      }
    }
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i;
        const b = a + N + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function drawFace(kind) {
    return canvasTex(512, 340, (g, w, h) => {
      const bg = g.createRadialGradient(256, 200, 20, 256, 180, 330);
      bg.addColorStop(0, '#0d4226');
      bg.addColorStop(1, '#031a0f');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.shadowColor = '#4dff7c';
      g.shadowBlur = 22;
      g.strokeStyle = g.fillStyle = '#baffc4';
      g.lineCap = 'round';
      for (const ex of [145, 367]) {
        if (kind === 'open') {
          g.beginPath();
          g.ellipse(ex, 155, 43, 53, 0, 0, 7);
          g.fill();
          g.shadowBlur = 0;
          g.fillStyle = '#06301a';
          g.beginPath();
          g.ellipse(ex + 6, 160, 25, 34, 0, 0, 7);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(ex + 16, 142, 11, 0, 7);
          g.fill();
          g.shadowBlur = 22;
          g.fillStyle = '#baffc4';
        } else if (kind === 'blink') {
          g.lineWidth = 18;
          g.beginPath();
          g.moveTo(ex - 42, 160);
          g.lineTo(ex + 42, 160);
          g.stroke();
        } else {
          g.lineWidth = 22;
          g.beginPath();
          g.arc(ex, 180, 45, Math.PI * 1.1, Math.PI * 1.9);
          g.stroke();
        }
      }
      if (kind === 'joy') {
        g.beginPath();
        g.arc(256, 215, 32, 0, Math.PI);
        g.fill();
      } else if (kind === 'open' || kind === 'blink') {
        g.lineWidth = 11;
        g.beginPath();
        g.arc(256, 208, 22, 0.2 * Math.PI, 0.8 * Math.PI);
        g.stroke();
      } else {
        for (const [mx, my] of [[228, 222], [246, 235], [268, 235], [286, 222]]) {
          g.beginPath();
          g.arc(mx, my, 7, 0, 7);
          g.fill();
        }
      }
    });
  }

  const faces = {
    smile: drawFace('smile'),
    open: drawFace('open'),
    joy: drawFace('joy'),
    blink: drawFace('blink')
  };

  // Official Master Mindz orbital chest badge
  const badge = canvasTex(256, 256, g => {
    g.fillStyle = '#1f7a45';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#5ee08a';
    g.lineWidth = 12;
    g.beginPath();
    g.arc(128, 128, 118, 0, 7);
    g.stroke();
    g.strokeStyle = '#fff';
    g.lineWidth = 7;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(128, 128, 94, 38, (i * Math.PI) / 3 + Math.PI / 2, 0, 7);
      g.stroke();
    }
    for (const [bx, by, c] of [
      [108, 38, '#e0531f'],
      [213, 92, '#ff9a6a'],
      [48, 152, '#9db8ff'],
      [142, 219, '#f4f4f4']
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(bx, by, 14, 0, 7);
      g.fill();
    }
  });

  // ----- Build 3D Robot (Aron) -----
  const root = group(scene);
  const pelvis = group(root, 0, 0.78, 0);
  const torso = group(pelvis);
  const BODY = [0.52, 0.50, 0.45, 2.25];
  add(torso, soft(...BODY), white, 0, 0.40, 0);
  ball(pelvis, 0.30, dark, 0, 0.02, 0, 1.2, 0.65, 1);

  const badgeHolder = group(torso, 0, 0.40, 0);
  add(
    badgeHolder,
    patch(BODY, 0.28, 0.28, 0, 2, 0.012),
    new THREE.MeshStandardMaterial({
      map: badge,
      roughness: 0.35,
      emissive: C('#ffffff'),
      emissiveMap: badge,
      emissiveIntensity: 0.04
    })
  );
  add(torso, new THREE.BoxGeometry(0.36, 0.28, 0.05), dark, 0, 0.47, -0.445);
  ball(torso, 0.035, glow, 0, 0.47, -0.48);
  tube(torso, 0.26, 0.30, 0.16, dark, 0, 0.90, 0);
  ring(torso, 0.30, 0.035, dark, 0, 0.86, 0);

  const head = group(torso, 0, 0.90, 0);
  const skull = group(head, 0, 0.64, 0);
  const HEAD = [0.90, 0.68, 0.74, 2.45];
  add(skull, soft(...HEAD), white);
  add(skull, patch(HEAD, 0.70, 0.485, -0.04, 3.1, 0.010), dark);
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faces.smile,
    emissive: C('#ffffff'),
    emissiveMap: faces.smile,
    emissiveIntensity: 0.75,
    color: C('#555555'),
    roughness: 0.12,
    clearcoat: 1,
    envMapIntensity: 0.35
  });
  add(skull, patch(HEAD, 0.645, 0.43, -0.04, 3.1, 0.024), faceMat);
  ball(skull, 0.25, dark, 0, 0.665, 0, 1.25, 0.2, 1);
  tube(skull, 0.055, 0.075, 0.20, dark, 0, 0.77, 0);
  ring(skull, 0.075, 0.024, dark, 0, 0.75, 0);
  const bulb = ball(skull, 0.135, glow, 0, 0.97, 0);

  for (const s of [-1, 1]) {
    const ear = group(skull, s * 0.88, -0.04, 0);
    const disc = (r, len, m, ox) => {
      const o = tube(ear, r, r, len, m, s * ox, 0, 0);
      o.rotation.z = Math.PI / 2;
    };
    const hoop = (r, t, m, ox) => {
      const o = add(ear, new THREE.TorusGeometry(r, t, 16, 48), m, s * ox, 0, 0);
      o.rotation.y = Math.PI / 2;
    };
    disc(0.31, 0.16, dark, 0.02);
    hoop(0.28, 0.045, dark, 0.10);
    disc(0.23, 0.12, green, 0.12);
    ball(ear, 0.225, green, s * 0.15, 0, 0, 0.35, 1, 1);
    hoop(0.17, 0.016, glow, 0.215);
    for (const [ey, ez] of [[0.075, 0], [-0.075, 0], [0, 0.075], [0, -0.075]]) {
      ball(ear, 0.033, mat('#eaffee', { emissive: C('#bfffd0') }), s * 0.232, ey, ez, 0.4, 1, 1);
    }
    ball(ear, 0.09, dark, s * 0.02, 0.31, -0.04, 0.8, 1.4, 0.8);
  }

  const arms = [-1, 1].map(s => {
    const sh = group(torso, s * 0.47, 0.62, 0);
    sh.rotation.order = 'ZXY';
    ball(sh, 0.155, dark, 0, 0, 0);
    const up = group(sh, 0, 0, 0);
    const upSeg = group(up);
    limb(upSeg, 0.125, 0.115, 0.27, white);
    const el = group(up, 0, -0.27, 0);
    el.rotation.order = 'ZXY';
    ring(el, 0.10, 0.035, dark, 0, 0, 0);
    const elSeg = group(el);
    limb(elSeg, 0.115, 0.125, 0.25, white);
    ring(elSeg, 0.115, 0.035, dark, 0, -0.26, 0);
    const hand = group(el, 0, -0.33, 0);
    ball(hand, 0.15, dark, 0, 0, 0, 1, 1.05, 0.85);
    for (let i = -1; i <= 1; i++) {
      const f = group(hand, i * 0.085, -0.09, 0.01);
      limb(f, 0.048, 0.045, 0.07, dark);
      f.rotation.z = i * 0.25;
    }
    const th = group(hand, -s * 0.11, 0.02, 0.06);
    limb(th, 0.05, 0.045, 0.07, dark);
    th.rotation.z = -s * 0.9;
    return { s, sh, el, hand, upSeg, elSeg };
  });

  const L1 = 0.30;
  const L2 = 0.30;
  const legs = [-1, 1].map(s => {
    const hip = group(pelvis, s * 0.23, 0, 0);
    limb(hip, 0.15, 0.135, L1, dark);
    const knee = group(hip, 0, -L1, 0);
    limb(knee, 0.145, 0.15, L2 * 0.7, white);
    ring(knee, 0.15, 0.03, dark, 0, -0.03, 0);
    tube(knee, 0.11, 0.12, L2 * 0.4, dark, 0, -L2 * 0.86, 0);
    const foot = group(knee, 0, -L2, 0);
    ring(foot, 0.15, 0.04, white, 0, 0.01, 0);
    add(foot, soft(0.21, 0.145, 0.30, 2.5), green, 0, -0.04, 0.07);
    add(foot, soft(0.222, 0.055, 0.315, 3.2), dark, 0, -0.135, 0.07);
    return { s, hip, knee, foot };
  });

  const flat = tex => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const shadow = add(
    scene,
    new THREE.PlaneGeometry(2, 1.2),
    flat(
      canvasTex(128, 128, g => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 62);
        r.addColorStop(0, 'rgba(8,45,25,.34)');
        r.addColorStop(1, 'rgba(8,45,25,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      })
    ),
    0,
    0.005,
    0
  );
  shadow.rotation.x = -Math.PI / 2;

  const sprite = tex => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    scene.add(s);
    return s;
  };
  const sparks = sprite(
    canvasTex(128, 128, g => {
      g.strokeStyle = '#f2a900';
      g.lineWidth = 13;
      g.lineCap = 'round';
      for (const [a, b, c, d] of [[100, 34, 66, 14], [90, 66, 34, 58], [100, 96, 62, 112]]) {
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(c, d);
        g.stroke();
      }
    })
  );
  const heart = sprite(
    canvasTex(128, 128, g => {
      g.fillStyle = '#ff5d78';
      g.beginPath();
      g.moveTo(64, 112);
      g.bezierCurveTo(-24, 52, 22, -8, 64, 34);
      g.bezierCurveTo(106, -8, 152, 52, 64, 112);
      g.fill();
    })
  );
  sparks.scale.set(0.55, 0.55, 1);
  heart.scale.set(0.42, 0.42, 1);

  // ----- Animation -----
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const smooth = v => {
    v = clamp01(v);
    return v * v * (3 - 2 * v);
  };
  const mix = (a, b, k) => a + (b - a) * k;
  const SIDE = 1.12;
  const GAITS = {
    walk: { v: 0.78, T: 1.3, duty: 0.6, lift: 0.13, bob: 0.03, lean: 0.05, arm: 0.5, elbow: -0.35 },
    jog: { v: 1.55, T: 0.8, duty: 0.45, lift: 0.22, bob: 0.08, lean: 0.16, arm: 0.85, elbow: -1.25 }
  };

  function stand() {
    return {
      yaw: 0, py: 0.76, pz: 0, pp: 0, tz: 0, ty: 0, hx: 0, hy: 0, hz: 0,
      a0x: 0.05, a0z: -0.22, e0x: -0.3, e0z: 0, a1x: 0.05, a1z: 0.22, e1x: -0.3, e1z: 0,
      f0z: 0, f0y: 0, f0p: 0, f1z: 0, f1y: 0, f1p: 0, free: 0, l0h: 0, l0k: 0, l1h: 0, l1k: 0
    };
  }

  function stepCycle(q, p, G, stride) {
    for (const i of [0, 1]) {
      const u = (p + i * 0.5) % 1;
      if (u < G.duty) {
        q['f' + i + 'z'] = stride * (0.5 - u / G.duty);
      } else {
        const s = (u - G.duty) / (1 - G.duty);
        q['f' + i + 'z'] = stride * (smooth(s) - 0.5);
        q['f' + i + 'y'] = G.lift * Math.sin(Math.PI * s);
        q['f' + i + 'p'] = 0.45 * Math.sin(2 * Math.PI * s);
      }
    }
  }

  let W = 0;
  let H = 0;
  let U = 30;
  let x = 0;
  let dir = 1;
  let step = 0;
  let state = ROUTINE[0][0];
  let t = 0;
  let dur = ROUTINE[0][1];
  let phase = 0;
  let from = null;
  let now_ = 0;
  let next = null;
  let current = stand();
  let spinExtra = 0;
  let drag = null;

  function poseFor(name, timeSec, durationSec) {
    const q = stand();
    const w = Math.sin(timeSec * 2.2);
    const G = GAITS[name];
    if (G) {
      const c = phase * 2 * Math.PI;
      stepCycle(q, phase, G, G.v * G.duty * G.T);
      q.yaw = dir * SIDE;
      q.py = (name === 'jog' ? 0.72 : 0.73) + G.bob * Math.abs(Math.sin(c + (name === 'jog' ? 0.4 : 0)));
      q.pp = G.lean;
      q.ty = 0.12 * Math.cos(c);
      q.tz = 0.035 * Math.sin(c);
      q.hy = -0.22 * dir - 0.08 * Math.cos(c);
      q.hx = -G.lean * 0.6 + 0.025 * Math.sin(c * 2);
      q.hz = -0.03 * Math.sin(c);
      q.a0x = G.arm * Math.cos(c);
      q.a1x = -G.arm * Math.cos(c);
      q.e0x = q.e1x = G.elbow;
      q.a0z = -0.28;
      q.a1z = 0.28;
    } else if (name === 'turn' || name === 'spin') {
      const k = smooth(timeSec / durationSec);
      q.yaw = name === 'turn'
        ? mix(-dir * SIDE, dir * SIDE, k)
        : dir * SIDE + (-dir * SIDE + dir * Math.PI * 2) * k;
      stepCycle(q, (timeSec * 1.1) % 1, { duty: 0.55, lift: 0.12 }, 0.04);
      q.py = 0.75 + 0.02 * Math.abs(Math.sin(timeSec * 7));
      q.hy = 0.25 * dir * Math.sin(k * Math.PI);
      q.hz = 0.04 * Math.sin(timeSec * 5);
      q.a0z = -0.4;
      q.a1z = 0.4;
      q.a0x = 0.15 * Math.sin(timeSec * 7);
      q.a1x = -q.a0x;
    } else if (name === 'wave') {
      q.yaw = 0.12;
      q.py = 0.76 + 0.012 * w;
      q.hz = 0.1 + 0.04 * Math.sin(timeSec * 3);
      q.tz = 0.04 * Math.sin(timeSec * 3);
      q.a0z = -1.35;
      q.a0x = -0.25;
      q.e0z = -1.45 + 0.42 * Math.sin(timeSec * 7);
      q.e0x = -0.15;
      q.a1z = 0.42;
      q.e1x = -0.5;
    } else if (name === 'jump') {
      const k = timeSec / durationSec;
      const air = clamp01((k - 0.25) / 0.5);
      const crouch = k < 0.25
        ? Math.sin((k / 0.25) * Math.PI / 2)
        : k > 0.75
          ? Math.sin((1 - (k - 0.75) / 0.25) * Math.PI / 2) * (k < 0.9 ? 1 : clamp01((1 - k) / 0.1))
          : 0;
      const up = air > 0 && air < 1 ? Math.sin(air * Math.PI) : 0;
      q.py = 0.76 - 0.2 * crouch + 0.85 * up;
      q.pp = 0.18 * crouch;
      q.hx = 0.1 * crouch - 0.12 * up;
      q.f0y = q.f1y = 0.85 * up;
      q.f0z = 0.2 * up;
      q.f1z = -0.18 * up;
      q.f0y += 0.06 * up;
      q.f1y += 0.2 * up;
      q.a0z = mix(-0.3, -2.25, up);
      q.a1z = -q.a0z;
      q.e0x = q.e1x = -0.5 - 0.5 * up;
      q.a0x = q.a1x = 0.6 * crouch - 0.3 * up;
    } else if (name === 'rest') {
      q.yaw = -0.62;
      q.py = 0.47;
      q.pz = -0.55;
      q.pp = 1.22;
      q.hx = -1.2 + 0.03 * w;
      q.hy = 0.55;
      q.hz = 0.12 * Math.sin(timeSec * 1.4);
      q.free = 1;
      q.l0h = 0.30;
      q.l1h = 0.42;
      q.l0k = 1.35 + 0.45 * Math.sin(timeSec * 3);
      q.l1k = 1.35 - 0.45 * Math.sin(timeSec * 3);
      q.a0x = -2.15;
      q.a1x = -2.15;
      q.a0z = -0.42;
      q.a1z = 0.42;
      q.e0x = -1.25;
      q.e1x = -1.25;
      q.e0z = 0.4;
      q.e1z = -0.4;
    } else if (name === 'chat') {
      q.yaw = 0;
      q.py = 0.76 + 0.01 * Math.sin(now_ * 2.4);
      q.hz = 0.04 * Math.sin(now_ * 1.6);
      q.a0z = -0.26;
      q.a1z = 0.26;
      q.e0x = -0.35;
      q.e1x = -0.35;
    }
    return q;
  }

  function go(name, seconds) {
    from = { ...current };
    from.yaw = Math.atan2(Math.sin(from.yaw), Math.cos(from.yaw));
    state = name;
    t = 0;
    dur = seconds;
  }

  const leftEdge = () => Math.min(1.6 * U, W / 2);
  const rightEdge = () => Math.max(leftEdge(), W - Math.min(1.6 * U, W / 2) - 78);

  // Speech bubble helper
  let bubbleIdx = 0;
  let bubbleTimer = null;
  let nextGreetingAt = 3.5;

  function hideBubble() {
    if (!bubbleEl) return;
    clearTimeout(bubbleTimer);
    bubbleEl.classList.remove('is-show');
    bubbleEl.hidden = true;
  }

  function showBubble(html, ms = 4200) {
    if (!bubbleEl || isChatOpen()) return;
    clearTimeout(bubbleTimer);
    bubbleEl.innerHTML = html;
    bubbleEl.hidden = false;
    positionBubble();
    requestAnimationFrame(() => bubbleEl.classList.add('is-show'));
    bubbleTimer = setTimeout(() => {
      bubbleEl.classList.remove('is-show');
      setTimeout(() => {
        if (!bubbleEl.classList.contains('is-show')) bubbleEl.hidden = true;
      }, 220);
    }, ms);
  }

  function positionBubble() {
    if (!bubbleEl || bubbleEl.hidden) return;
    const rect = cv.getBoundingClientRect();
    const bx = Math.max(118, Math.min(W - 118, x));
    const fromBottom = Math.max(96, Math.round((window.innerHeight - rect.bottom) + 3.45 * U));
    bubbleEl.style.left = bx + 'px';
    bubbleEl.style.bottom = fromBottom + 'px';
  }

  function isChatOpen() {
    return !!(window.mmAron && typeof window.mmAron.isChatOpen === 'function' && window.mmAron.isChatOpen());
  }

  function update(dt) {
    now_ += dt;
    if (isChatOpen()) {
      hideBubble();
      if (state !== 'chat') go('chat', 999);
      return;
    } else if (state === 'chat') {
      step = (step + 1) % ROUTINE.length;
      go(...ROUTINE[step]);
    }

    t += dt * (GAITS[state] ? 1 : Math.min(SPEED, 1.2));
    const G = GAITS[state];
    if (G) {
      phase = (phase + (dt * SPEED) / G.T) % 1;
      x += dir * G.v * SPEED * dt * U * Math.sin(SIDE) * smooth(t / 0.5);
      const lMin = leftEdge();
      const rMax = rightEdge();
      if ((dir > 0 && x >= rMax) || (dir < 0 && x <= lMin)) {
        x = Math.max(lMin, Math.min(rMax, x));
        next = [state, Math.max(dur - t, 3)];
        dir = -dir;
        go('turn', 1.8);
      }
    }

    if (now_ >= nextGreetingAt && state !== 'rest' && state !== 'jump') {
      showBubble(GREETINGS[bubbleIdx % GREETINGS.length], 4200);
      bubbleIdx++;
      nextGreetingAt = now_ + 11 + Math.random() * 6;
    }

    if (t >= dur) {
      if (state === 'turn' && next) {
        const n = next;
        next = null;
        go(...n);
      } else {
        step = (step + 1) % ROUTINE.length;
        go(...ROUTINE[step]);
        if (ROUTINE[step][0] === 'wave') {
          showBubble(GREETINGS[bubbleIdx % GREETINGS.length], 3800);
          bubbleIdx++;
          nextGreetingAt = now_ + 10 + Math.random() * 6;
        }
      }
    }
  }

  const DOWN = new THREE.Vector3(0, -1, 0);
  function aim(joint, parent, fromPos, toPos, k) {
    const inv = parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    const aimDir = toPos.clone().sub(fromPos).normalize().applyQuaternion(inv);
    joint.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(DOWN, aimDir), k);
    joint.updateWorldMatrix(false, true);
  }

  function chinHands(k) {
    arms.forEach(a => {
      a.el.position.y = -0.27;
      a.hand.position.y = -0.33;
      a.upSeg.scale.y = a.elSeg.scale.y = 1;
      if (k < 0.001) return;
      root.updateWorldMatrix(true, true);
      const sh = a.sh.getWorldPosition(new THREE.Vector3());
      const hand = skull.localToWorld(new THREE.Vector3(a.s * 0.56, -0.56, 0.78));
      const elbow = root.localToWorld(new THREE.Vector3(a.s * 0.60, 0.25, 0.64));
      aim(a.sh, torso, sh, elbow, k);
      a.el.position.y = mix(-0.27, -Math.max(0.2, sh.distanceTo(elbow) - 0.05), k);
      a.upSeg.scale.y = -a.el.position.y / 0.27;
      a.el.updateWorldMatrix(false, true);
      const e2 = a.el.getWorldPosition(new THREE.Vector3());
      aim(a.el, a.el.parent, e2, hand, k);
      a.hand.position.y = mix(-0.33, -Math.max(0.25, e2.distanceTo(hand)), k);
      a.elSeg.scale.y = -a.hand.position.y / 0.33;
    });
  }

  function render() {
    const q = poseFor(state, t, dur);
    if (from) {
      const k = smooth(t / (state === 'rest' || from.free > 0.5 ? 1.1 : 0.6));
      if (k < 1) {
        for (const n in q) {
          if (n === 'yaw') {
            if (state !== 'turn' && state !== 'spin') {
              q.yaw = from.yaw + Math.atan2(Math.sin(q.yaw - from.yaw), Math.cos(q.yaw - from.yaw)) * k;
            }
          } else {
            q[n] = mix(from[n], q[n], k);
          }
        }
      } else {
        from = null;
      }
    }
    current = q;
    if (!drag) spinExtra *= 0.93;
    root.position.x = (x - W / 2) / U;
    root.rotation.y = q.yaw + spinExtra;
    pelvis.position.set(0, q.py, q.pz);
    pelvis.rotation.x = q.pp;
    torso.rotation.set(0, q.ty, q.tz);
    torso.scale.y = 1 + 0.008 * Math.sin(now_ * 2.4);
    head.rotation.set(q.hx, q.hy, q.hz);
    arms.forEach((a, i) => {
      a.sh.rotation.set(q['a' + i + 'x'], 0, q['a' + i + 'z']);
      a.el.rotation.set(q['e' + i + 'x'], 0, q['e' + i + 'z']);
    });
    legs.forEach((l, i) => {
      const dz = q['f' + i + 'z'];
      const dy = (0.175 + q['f' + i + 'y']) - q.py;
      const d = Math.max(0.1, Math.min(L1 + L2 - 0.001, Math.hypot(dz, dy)));
      const lift = Math.atan2(dz, -dy);
      const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      const b = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
      const hip = mix(-(lift + a) - q.pp, q['l' + i + 'h'], q.free);
      const knee = mix(Math.PI - b, q['l' + i + 'k'], q.free);
      l.hip.rotation.x = hip;
      l.knee.rotation.x = knee;
      l.foot.rotation.x = mix(-(hip + knee + q.pp) + q['f' + i + 'p'], 0.2, q.free);
    });
    chinHands(q.free);

    const face = state === 'jump'
      ? 'joy'
      : (now_ % 4.2 > 4.05 && GAITS[state])
        ? 'blink'
        : (GAITS[state] || state === 'turn' || state === 'spin')
          ? 'open'
          : 'smile';
    if (faceMat.map !== faces[face]) {
      faceMat.map = faceMat.emissiveMap = faces[face];
    }
    bulb.scale.setScalar(1 + 0.05 * Math.sin(now_ * 4));

    const high = Math.max(0, q.py - 0.78);
    shadow.position.set(root.position.x, 0.005, 0);
    shadow.scale.set((1 + q.free * 0.55) * (1 - high * 0.35), 1 - high * 0.35, 1);
    shadow.material.opacity = 1 - high * 0.5;

    sparks.visible = state === 'wave' && t > 0.6 && t < dur - 0.2;
    sparks.position.set(root.position.x - 1.55, 2.25 + 0.04 * Math.sin(now_ * 9), 1);
    sparks.material.opacity = 0.65 + 0.35 * Math.sin(now_ * 9);

    heart.visible = state === 'rest' && t > 1.1;
    const h = (t * 0.4) % 1;
    heart.position.set(root.position.x - 1.5 + 0.1 * Math.sin(h * 8), 1.3 + h * 0.8, 1);
    heart.material.opacity = Math.sin(h * Math.PI);

    positionBubble();
    renderer.render(scene, camera);
  }

  function resize() {
    const size = Math.max(52, Math.min(MAX_SIZE, window.innerWidth * 0.42, window.innerHeight * 0.45));
    U = size / 3.2;
    W = document.documentElement.clientWidth;
    H = Math.ceil(U * 5.0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    cv.style.height = H + 'px';

    const tilt = 0.13;
    const w = W / U / 2;
    const h = H / U / 2;
    camera.left = -w;
    camera.right = w;
    camera.top = h;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    const cy = h - 0.42;
    camera.position.set(0, cy + Math.sin(tilt) * 20, Math.cos(tilt) * 20);
    camera.lookAt(0, cy, 0);

    const lMin = leftEdge();
    const rMax = rightEdge();
    x = Math.max(lMin, Math.min(rMax, x || lMin + 24));
    positionBubble();
  }

  // Hit-testing on document so #aron3d stays pointer-events: none and never blocks page UI
  const isBlockedTarget = target =>
    Boolean(target && target.closest && target.closest('#mmChat, .wa, .sticky, dialog[open], a, button, input, select, textarea, label'));

  const over = e => {
    if (isBlockedTarget(e.target)) return false;
    const rect = cv.getBoundingClientRect();
    return Math.abs(e.clientX - x) < 1.2 * U && e.clientY > rect.bottom - 3.6 * U && e.clientY <= rect.bottom;
  };

  document.addEventListener('pointerdown', e => {
    if (over(e)) {
      drag = { x: e.clientX, base: spinExtra, moved: false };
    }
  });

  document.addEventListener('pointermove', e => {
    if (drag) {
      const d = e.clientX - drag.x;
      if (Math.abs(d) > 5) drag.moved = true;
      spinExtra = drag.base + d * 0.015;
      document.documentElement.style.cursor = 'grabbing';
    } else if (over(e)) {
      document.documentElement.style.cursor = 'pointer';
    } else if (document.documentElement.style.cursor) {
      document.documentElement.style.cursor = '';
    }
  });

  const release = () => {
    if (!drag) return;
    if (!drag.moved) {
      if (state !== 'jump' && state !== 'turn' && state !== 'chat') {
        go('jump', 1.4);
      }
      if (window.mmAron && typeof window.mmAron.toggleChat === 'function') {
        window.mmAron.toggleChat();
      }
    }
    spinExtra = Math.atan2(Math.sin(spinExtra), Math.cos(spinExtra));
    drag = null;
    document.documentElement.style.cursor = '';
  };

  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', () => {
    drag = null;
    document.documentElement.style.cursor = '';
  });

  cv.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (window.mmAron && typeof window.mmAron.toggleChat === 'function') {
        window.mmAron.toggleChat();
      }
    }
  });

  window.addEventListener('resize', resize);

  resize();

  let last;
  function frame(ms) {
    if (document.hidden || document.querySelector('dialog[open]')) {
      last = undefined;
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min((ms - (last ?? ms)) / 1000, 0.05);
    last = ms;
    if (!drag) update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
