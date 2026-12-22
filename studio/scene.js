import { finish } from './finish.js';
import * as THREE from 'three';
import { batch, group, vec } from './shapes.js';
import { lights, room, lamp } from './room.js';
import { consoleSet, handset, monitor, peripherals } from './devices.js';
import { cat, mug, robot, notebooks, turntable } from './companions.js';

const { clamp, damp, lerp } = THREE.MathUtils;

export async function studio(canvas, context, controls) {
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const stage = new THREE.Scene();
  stage.background = new THREE.Color(0x25223a);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 32);
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const loader = new THREE.TextureLoader();
  async function load(name) {
    const map = await loader.loadAsync(document.getElementById(name).src);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }
  const [dusk, night] = await Promise.all([load('dusk'), load('night'), document.fonts.load('650 40px Outfit')]);

  const updateLight = lights(stage);
  const background = group(stage);
  const updateSky = room(background, dusk, night);
  peripherals(background);
  const steam = mug(group(background, -3.09, 0.001, 1.568));
  batch(background);

  // Separate targets keep the actual mesh, camera destination and label together.
  const objects = new Map();
  function target(id, x, y, z, yaw, make, focusY, lens) {
    const root = group(stage, x, y, z);
    root.rotation.y = yaw;
    root.name = id;
    const action = make(root);
    batch(root);
    objects.set(id, lens ? { root, focus: vec(x, y + focusY, z), lens, display: action } : { root });
    return action;
  }
  target('flyn', 0, 0.008, -0.168, 0, monitor, 1.44, 5.1);
  target('esp32-iphone', -2.55, 0.008, 0.343, 0.31, handset, 0.72, 3.2);
  target('karto', 2.765, 0.008, -0.41, -0.316, consoleSet, 0.8, 3.64);
  target('light', 3.945, 0.008, 0.13, -0.25, lamp);
  const moveCat = target('cat', 2.22, 0.045, 1.735, -0.22, cat);
  const moveRobot = target('about', -0.946, 0.008, 0.334, 0.13, robot);

  const spin = target('sound', -4.78, 0, 1.25, 0.24, turntable);
  target('notes', 4.761, 0, 1.544, -0.216, notebooks);
  let rotation = 0;
  const rayObjects = [];
  for (const { root } of objects.values())
    root.traverse((obj) => {
      if (obj.isMesh && obj.material.depthWrite) rayObjects.push(obj);
    });
  const pins = [...document.querySelectorAll('[data-pin]')].map((el) => {
    const { root } = objects.get(el.dataset.pin);
    return { el, point: root.localToWorld(vec(...el.dataset.anchor.split(' ').map(Number))) };
  });
  const here = vec();
  let width,
    height,
    aspect,
    mobile,
    zoom = 1,
    pan = 0,
    tilt = 0,
    active = null;
  let last = 0,
    nightMix = 0,
    zoomView = 1,
    wake = 0,
    viewX = 0,
    viewY = 0;
  let wakeUntil = 0,
    frame = 0,
    lastMotion = 0;
  const center = vec(0, 1.27, 0);
  const gaze = center.clone(),
    eye = vec(0, 3.05, 7.4);
  const destination = vec(),
    look = vec();
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    aspect = width / height;
    mobile = matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
    if (mobile) for (const { el } of pins) el.removeAttribute('style');
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.344, Math.min(0.578, 0.511 / aspect))));
    draw(performance.now(), true);
  }

  function compose(dt, t, snap) {
    const detail = objects.get(active);
    const a = snap || reduced.matches ? 1 : 1 - Math.exp(-dt * 6.7);
    const hover = reduced.matches ? 0 : 1;
    const baseZ = Math.max(7.4, 3.55 / aspect);
    let offsetX = 0,
      offsetY = 0;
    if (detail) {
      look.copy(detail.focus);
      offsetX = mobile ? 0 : Math.min(250, width * 0.21);
      offsetY = mobile ? height * 0.268 : 0;
      const capacity = 2 * Math.tan((camera.fov * Math.PI) / 360) * aspect * (1 - (2 * offsetX) / width);
      const radius = Math.max(detail.lens, (active === 'flyn' ? 4.12 : 2.18) / capacity);
      const angle = detail.root.rotation.y;
      destination.set(Math.sin(angle) * radius, radius * 0.225, Math.cos(angle) * radius).add(look);
    } else {
      const angle = pan + pointer.x * 0.045 * hover;
      look.copy(center);
      if (aspect < 0.86) look.y += 0.28;
      look.x = -pan * (aspect < 1.2 ? 5.75 : 3.2);
      look.y += tilt * 1.5;
      destination
        .set(Math.sin(angle) * baseZ, 2.24 + tilt * 3 - pointer.y * 0.14 * hover, Math.cos(angle) * baseZ)
        .add(look);
    }
    eye.lerp(destination, a);
    gaze.lerp(look, a);
    viewX = lerp(viewX, offsetX, a);
    viewY = lerp(viewY, offsetY, a);
    zoomView = lerp(zoomView, detail ? (mobile ? 0.97 : 1) : zoom, a);
    camera.position.copy(eye);
    camera.lookAt(gaze);
    camera.zoom = zoomView;
    camera.setViewOffset(width, height, viewX, viewY, width, height);
    camera.updateMatrixWorld();
    if (!active && !mobile) {
      for (const { el, point } of pins) {
        here.copy(point).project(camera);
        const x = ((1 + here.x) * width) / 2,
          y = ((1 - here.y) * height) / 2;
        const pinY = y + (height <= 440 && el.dataset.pin === 'flyn' ? 14 : 0);
        el.style.transform =
          'translate3d(' + x.toFixed(1) + 'px,' + pinY.toFixed(1) + 'px,0) translate(-50%, -100%)';
        const out =
          Math.min(x, width - x) < el.offsetWidth / 2 + 6 ||
          pinY < (height <= 600 ? 50 : 76) + el.offsetHeight ||
          y > height - 38;
        el.style.visibility = out ? 'hidden' : '';
      }
    }
    const desired = +controls.night();
    nightMix =
      Math.abs(nightMix - desired) < 0.002 || snap || reduced.matches ? desired : damp(nightMix, desired, 4, dt);
    updateSky(nightMix);
    updateLight(nightMix);
    const awake = Number(t < wakeUntil);
    wake = reduced.matches ? awake : damp(wake, awake, 9, dt);
    const music = controls.playing();
    if (music && !reduced.matches) rotation += dt * 2.4;
    spin(rotation, music);
    steam(reduced.matches ? 0 : t);
    moveCat(t, wake, !reduced.matches);
    moveRobot(reduced.matches ? 0 : t, hover * pointer.x);
  }

  const render = finish(renderer, stage, camera);
  function draw(now, snap = false) {
    const dt = Math.min((now - last) * 0.001, 0.25);
    last = now;
    compose(dt, now * 0.001, snap);
    render();
  }
  function loop(now) {
    frame = 0;
    if (document.hidden || renderer.getContext().isContextLost()) return;
    const moving = now - lastMotion < 1600;
    // Ease interactions at display cadence, then throttle only ambient movement.
    if (moving || now - last >= 1000 / 16) draw(now, !moving);
    if ((!reduced.matches && (moving || !active)) || now / 1000 < wakeUntil + 0.2)
      frame = requestAnimationFrame(loop);
  }
  function refresh() {
    lastMotion = performance.now();
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function hit() {
    ray.setFromCamera(pointer, camera);
    let object = ray.intersectObjects(rayObjects, false)[0]?.object;
    if (!object) return '';
    while (object.parent !== stage) object = object.parent;
    return object.name;
  }

  const contacts = new Map();
  let dragged = false,
    pinch = 0;
  const distance = () => {
    const [a, b] = contacts.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function point(event) {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / width) * 2 - 1, 1 - ((event.clientY - box.top) / height) * 2);
  }
  function magnify(amount) {
    zoom = clamp(zoom * amount, 0.9, 1.92);
    refresh();
  }
  function orbit(x, y) {
    const limit = aspect < 1.2 ? 0.51 : 0.39;
    pan = clamp(pan + x, -limit, limit);
    tilt = clamp(tilt + y, -0.25, 0.21);
    refresh();
  }
  const listeners = new AbortController();
  const on = (el, type, fn, options = {}) =>
    el.addEventListener(type, fn, { ...options, signal: listeners.signal });
  on(canvas, 'pointerdown', (event) => {
    if (event.button !== 0) return;
    point(event);
    contacts.set(event.pointerId, { x: event.clientX, y: event.clientY, dx: 0, dy: 0 });
    canvas.setPointerCapture(event.pointerId);
    dragged = contacts.size > 1;
    if (contacts.size === 2) pinch = distance();
  });
  const captions = {
    cat: '摸摸小猫',
    about: '认识 Franklin',
    light: '切换灯光',
    notes: '阅读博客',
    sound: '播放或暂停音乐',
  };
  function highlight(id) {
    canvas.style.cursor = id ? 'pointer' : 'grab';
    controls.hint(captions[id]);
    for (const { el } of pins) el.classList.toggle('hovered', el.dataset.pin === id);
  }
  on(canvas, 'pointermove', (event) => {
    point(event);
    const p = contacts.get(event.pointerId);
    if (p) {
      const dx = event.clientX - p.x,
        dy = event.clientY - p.y;
      p.x = event.clientX;
      p.y = event.clientY;
      p.dx += dx;
      p.dy += dy;
      if (contacts.size === 2) {
        const next = distance();
        if (pinch && next) magnify(next / pinch);
        pinch = next;
      } else if (dragged || Math.hypot(p.dx, p.dy) > 5) {
        dragged = true;
        orbit((dx / width) * (mobile ? 0.65 : 1.28), (dy / height) * 0.78);
      }
    } else {
      highlight(hit());
    }
    refresh();
  });
  on(canvas, 'pointerup', (event) => {
    if (!contacts.delete(event.pointerId)) return;
    point(event);
    if (!dragged) {
      const action = hit();
      controls.select(action, event.clientX, event.clientY);
    }
    if (event.pointerType !== 'mouse') pointer.set(0, 0);
    refresh();
  });
  on(canvas, 'pointercancel', (event) => contacts.delete(event.pointerId));
  on(canvas, 'pointerleave', () => {
    if (!contacts.size) pointer.set(0, 0);
    highlight('');
    refresh();
  });
  on(
    canvas,
    'wheel',
    (event) => {
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      magnify(Math.exp(-clamp(event.deltaY, -100, 100) * 0.0017));
    },
    { passive: false }
  );
  on(canvas, 'keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const moves = { ArrowRight: [-0.09, 0], ArrowLeft: [0.09, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] };
    if (moves[event.key]) orbit(...moves[event.key]);
    else if (['+', '=', '-'].includes(event.key)) magnify(event.key === '-' ? 0.9 : 1.1);
    else return;
    event.preventDefault();
  });
  on(window, 'resize', resize);
  on(document, 'visibilitychange', refresh);
  on(reduced, 'change', refresh);
  on(canvas, 'webglcontextlost', () => {
    listeners.abort();
    cancelAnimationFrame(frame);
    controls.fallback();
  });
  resize();
  refresh();
  return {
    focus(id, value) {
      if (active && active !== id) objects.get(active).display(null);
      active = id;
      if (id) objects.get(id).display(value);
      refresh();
    },
    reset() {
      pan = tilt = 0;
      zoom = 1;
      pointer.set(0, 0);
      refresh();
    },
    pet() {
      wakeUntil = performance.now() / 1000 + 3.2;
      refresh();
    },
    refresh,
  };
}
