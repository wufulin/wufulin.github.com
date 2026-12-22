import * as T from 'three';
import {
  PI,
  ball,
  box,
  cylinder,
  group,
  halo,
  lit,
  mesh,
  paint,
  panel,
  ring,
  seeded,
  shadow,
  texture,
  wire,
} from './shapes.js';
import { wood } from './art.js';

const ink = 0x242034;
const brass = 0xe8a34b;
const timber = 0x8f4828;
const cream = 0xffe4b5;
const rand = seeded(72);

export function lights(scene) {
  const sky = new T.HemisphereLight(0xffe6ec, 0x9c6684, 1.3);
  const sun = new T.DirectionalLight(0xffc18b, 2.6);
  sun.position.set(-6, 6, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5.3, right: 5.3, top: 5, bottom: -5, near: 0.1, far: 16 });
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.0003;
  sun.shadow.radius = 5;
  const fill = new T.DirectionalLight(0xffd1bd, 0.85);
  fill.position.set(2, 4, 4);
  scene.add(sky, sun, fill);
  function point(x, y, z, color, intensity, reach) {
    const light = new T.PointLight(color, intensity, reach, 1.6);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  }
  point(3.69, 1.31, 0.485, 0xff8b31, 6.48, 4.6);
  point(1.75, 2.99, -0.97, 0xff943b, 4.65, 3.5);
  const lcd = point(0, 1.16, 0.48, 0x90a4ff, 1.25, 3.4);
  const light = (obj, a, b) => {
    const start = new T.Color(a),
      end = new T.Color(b);
    return (t) => obj.color.lerpColors(start, end, t);
  };
  const colors = [light(sky, 0xffecfb, 0x9387fe), light(sun, 0xffbd8e, 0x6d93ff), light(fill, 0xffd6c0, 0x9a98ec)];
  return (t) => {
    colors.forEach((update) => update(t));
    sky.intensity = 0.88 - t * 0.43;
    sun.intensity = 2.9 - t * 1.45;
    fill.intensity = 0.68 - 0.32 * t;
    lcd.intensity = 0.9 + t * 0.92;
  };
}

function plant(parent, x, y, z, scale, pot, hanging = false) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(scale);
  shadow(g, 0, 0, 0, 1.05, 0.86);
  cylinder(g, pot, 0, 0.22, 0, 0.32, 0.44, 0.246);
  cylinder(g, pot, 0, 0.418, 0, 0.34, 0.085);
  cylinder(g, 0x261720, 0, 0.466, 0, 0.304, 0.015);
  ring(g, brass, 0, 0.095, 0, 0.26, 0.009).rotation.x = PI / 2;
  const greens = [0x214c46, 0x42744d, 0x84a64e, 0x2c6849, 0x71994e];
  for (let i = 0; i < 19; i++) {
    const stem = group(g, 0, 0.44, 0);
    stem.rotation.y = i * 2.4;
    const w = 0.13 + i * 0.023;
    const height = (1.5 - i * 0.05) * (0.72 + rand() * 0.42);
    wire(
      stem,
      0x3a6645,
      [
        [0, 0, 0],
        [w * 0.25, height * 0.55, 0],
        [w * 0.635, height * 0.74, 0],
      ],
      0.012,
      7
    );
    // Ribbed leaf tapering out to a slightly drooping point.
    const geo = new T.PlaneGeometry(1, 1, 4, 8);
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j),
        t = pos.getY(j) + 0.5;
      const breadth = Math.pow(Math.sin(PI * t), 0.68);
      pos.setXYZ(
        j,
        w * 0.61 + (0.27 + w * 0.6) * t,
        height * (0.724 + t * 0.27) + 0.121 * breadth - 0.26 * t * t + 0.12 * Math.abs(u) * breadth,
        u * breadth * 0.369
      );
    }
    geo.computeVertexNormals();
    mesh(stem, geo, paint(greens[i % 5], { side: T.DoubleSide }), 0, 0, 0);
  }
  if (hanging) {
    const blade = new T.SphereGeometry(1, 10, 8);
    const vertex = blade.attributes.position;
    for (let j = 0; j < vertex.count; j++) {
      const x = vertex.getX(j),
        y = vertex.getY(j);
      vertex.setXYZ(j, x * (1 + 0.65 * y), y, vertex.getZ(j) * 0.22 - 0.36 * Math.abs(x) + 0.19 * y * y);
    }
    blade.computeVertexNormals();
    for (let i = 0; i < 5; i++) {
      const x0 = (i - 2) * 0.158;
      const len = 0.65 + rand() * 1.84;
      const points = [
        [0, 0.48, 0],
        [x0, 0.53, 0.26],
        [x0, 0.3, 0.48],
      ];
      for (let y = 0.2; y > -len; y -= 0.2) {
        const x = x0 + Math.sin(i + y * 5) * 0.072;
        points.push([x, y, 0.52]);
        const leaf = mesh(g, blade, greens[Math.floor(rand() * 5)], x, y, 0.57 + rand() * 0.05);
        leaf.scale.set(0.118, 0.191, 0.141);
        leaf.rotation.z = (rand() - 0.5) * 1.935;
      }
      wire(g, 0x406340, points, 0.014);
    }
  }
}

function books(g, x, y, z, n) {
  const colors = [0x234659, 0xce5335, 0xffb53e, 0xf4d3ab, 0x42536d, 0x704061];
  for (let i = 0; i < n; i++) {
    const w = 0.102 + rand() * 0.085;
    const h = 0.51 + rand() * 0.35;
    const spine = group(g, x + w / 2, y + h / 2, z + 0.045 * rand());
    if (i === n - 1) {
      spine.rotation.z = 0.21;
      spine.position.x += 0.096;
    }
    box(spine, colors[i % colors.length], 0, 0, 0, w, h, 0.45, 0.014, 1);
    for (const offset of [-0.39, -0.33, 0.32]) box(spine, cream, 0, h * offset, 0.226, w * 0.84, 0.008, 0.004);
    box(spine, brass, 0, h * 0.03, 0.226, 0.023, h * 0.24, 0.004);
    x += w + 0.012;
  }
}
function camera(g) {
  box(g, 0x171424, 0, 0.255, 0, 0.83, 0.456, 0.32, 0.067);
  box(g, 0xcead8b, 0, 0.447, 0, 0.82, 0.098, 0.32, 0.025);
  box(g, ink, 0, 0.514, 0, 0.285, 0.115, 0.31, 0.039);
  cylinder(g, 0xd59f65, -0.27, 0.518, 0, 0.078, 0.049);
  for (const [r, z, color] of [
    [0.22, 0.165, brass],
    [0.201, 0.207, ink],
    [0.182, 0.253, 0x645775],
    [0.149, 0.286, 0x090c1a],
    [0.1, 0.29, 0x173460],
  ]) {
    cylinder(g, color, 0, 0.246, z, r, 0.08).rotation.x = PI / 2;
  }
  ball(g, 0xc8e8ff, -0.039, 0.292, 0.332, 0.022);
  ball(g, 0xfe4034, 0.28, 0.37, 0.161, 0.029);
  shadow(g, 0, 0, 0, 1, 0.6);
}

function postcard(g, map, x, y, r) {
  const frame = group(g, x, y, -1.514);
  frame.rotation.z = r;
  box(frame, 0xffefda, 0, 0, 0, 0.64, 0.76, 0.025, 0.009);
  panel(frame, paint(0xffffff, { map }), 0, 0.043, 0.014, 0.562, 0.56);
  box(frame, 0xf7b85a, 0, 0.368, 0.023, 0.25, 0.081, 0.005).rotation.z = -0.12;
}

function garland(g) {
  const points = [];
  const bulb = lit(0xffedac);
  for (let i = 2; i <= 15; i++) {
    const x = -6 + i * 0.37;
    const y = 3.46 - 0.42 * Math.cos((x + 2.68) * 1.55);
    const z = -1.055 + 0.075 * Math.sin(i);
    points.push([x, y, z]);
    if (x > -0.52) continue;
    cylinder(g, ink, x, y - 0.038, z, 0.026, 0.09);
    ball(g, bulb, x, y - 0.105, z, 0.043, 0.062, 0.043);
    halo(g, 0xff9b38, x, y - 0.11, z + 0.035, 0.72, 0.8);
  }
  wire(g, 0x332334, points, 0.012, 70);
}

function artPrint() {
  return texture(320, 400, (c, w, h) => {
    c.fillStyle = '#ffd9a3';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f54f2e';
    c.beginPath();
    c.arc(160, 150, 96, 0, PI * 2);
    c.fill();
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ['#e98244', '#eb6135', '#b84242', '#933747', '#5c3b55', '#3a2f52', '#2a3045', '#14203c'][i];
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x++) c.lineTo(x, 175 + 24 * i + Math.sin(x / 60 + i * 0.93) * 29);
      c.lineTo(w, h);
      c.fill();
    }
    c.fillStyle = '#fdf2ca';
    c.font = '550 18px Outfit, sans-serif';
    c.fillText('WHAT IF I BUILT…?', 24, 374);
  });
}

export function room(root, dusk, night) {
  const sky = group(root, -3.515, 1.045, -3.86);
  const day = panel(sky, lit(0xffffff, { map: dusk }), 0, 0, 0, 8, 7.4);
  const stars = panel(sky, lit(0xffffff, { map: night, transparent: true }), 0, 0, 0.002, 8, 7.4);
  stars.renderOrder = -3;

  const grain = wood();
  const walnut = paint(0xffffff, { map: grain });
  const desk = box(root, walnut, 0, -0.133, 1.12, 30, 0.266, 5.65, 0.048);
  desk.castShadow = false;
  box(root, 0x36344b, 9.25, 3, -1.65, 20, 16, 0.18).castShadow = false;
  box(root, 0x352d42, -12.48, 3, -1.65, 15, 16, 0.18).castShadow = false;
  box(root, 0x392738, 0, -2.66, 2, 33, 0.1, 15).castShadow = false;
  box(root, 0x522d22, 0, -1.25, 3.54, 30, 2.18, 0.16).castShadow = false;
  box(root, timber, -2.9, 7.85, -1.65, 4.32, 5, 0.18).castShadow = false;
  for (let i = 0; i < 33; i++) {
    box(root, i % 2 ? 0x613523 : 0x713f29, 4.12 + i * 0.173, 3, -1.49, 0.143, 6, 0.16, 0.011, 1);
  }
  for (const x of [-5, -4.65, -1.23, -0.75]) {
    box(root, ink, x, 3, -1.48, 0.132, 6, 0.205).castShadow = false;
    box(root, timber, x - 0.047, 3, -1.368, 0.022, 6, 0.028);
  }
  box(root, ink, -2.9, 0.043, -1.48, 4.32, 0.18, 0.34);
  box(root, walnut, -2.9, 0.159, -1.45, 4.32, 0.112, 0.5, 0.03);
  for (let i = 0; i < 16; i++) {
    const blind = box(root, 0x653b30, -2.9, 3.69 + i * 0.125, -1.33, 4.28, 0.045, 0.26, 0.016, 1);
    blind.rotation.x = 0.35;
    blind.castShadow = false;
  }
  garland(root);
  plant(root, -4.19, 0.22, -1.15, 0.85, 0xeacba6);
  plant(root, -4.5, 0, 0.28, 0.98, 0xc46030);

  const shelf = group(root, 0, 3.21, -1.23);
  box(shelf, walnut, 2.52, 0, 0, 5.34, 0.134, 0.67, 0.026);
  box(shelf, lit(0xffd58b), 2.5, -0.071, 0.235, 5.2, 0.02, 0.028);
  books(shelf, 0.02, 0.067, 0, 7);
  const slr = group(shelf, 1.7, 0.067, 0.04);
  slr.rotation.y = -0.17;
  camera(slr);
  box(shelf, 0x181326, 2.85, 0.63, -0.115, 1.12, 1.37, 0.064, 0.016);
  panel(shelf, paint(0xffffff, { map: artPrint() }), 2.85, 0.63, -0.08, 1.058, 1.31);
  plant(shelf, 4.045, 0.068, 0.084, 0.726, 0xffcd88, true);
  books(shelf, 4.42, 0.067, 0, 5);

  // Neon brackets on a dark wall, with wire falling behind the monitor.
  const tube = lit(0xffdf97);
  const sign = group(root, 3.02, 2.29, -1.453);
  for (const d of [-1, 1]) {
    wire(
      sign,
      tube,
      [
        [d * 0.27, 0.21, 0],
        [d * 0.56, 0, 0],
        [d * 0.27, -0.21, 0],
      ],
      0.027
    );
    halo(sign, 0xff7414, d * 0.4, 0, 0.04, 1.75, 0.56);
  }
  wire(
    sign,
    tube,
    [
      [0.11, 0.29, 0],
      [-0.12, -0.29, 0],
    ],
    0.029
  );
  postcard(root, dusk, 1.34, 2.63, -0.12);
  postcard(root, night, 2.022, 2.56, 0.14);
  const memo = group(root, 3.697, 2.644, -1.45);
  memo.rotation.z = -0.09;
  panel(
    memo,
    paint(0xffffff, {
      map: texture(240, 240, (c) => {
        c.fillStyle = '#ffcd54';
        c.fillRect(0, 0, 240, 240);
        c.fillStyle = '#402334';
        c.textAlign = 'center';
        c.font = 'bold 44px Outfit, sans-serif';
        c.fillText('BUILD', 120, 96);
        c.fillText('FOR FUN', 120, 151);
        c.fillRect(68, 178, 108, 5);
      }),
    }),
    0,
    0,
    0,
    0.477,
    0.477
  );
  ball(memo, 0xea4935, 0, 0.198, 0.015, 0.029);
  for (const x of [5.67, -6.05]) {
    const rack = group(root, x, 0, -1);
    for (const d of [-1, 1]) box(rack, timber, d * 1.08, 1.42, 0, 0.085, 2.84, 0.8, 0.025, 1);
    for (const h of [0.109, 1.06, 2, 2.84]) {
      box(rack, walnut, 0, h, 0, 2.27, 0.094, 0.827, 0.021);
      books(rack, -0.988, h + 0.05, 0.091, 8);
    }
    plant(rack, 0.624, 2.89, 0, 0.604, 0x42918c);
    box(rack, 0x9f6244, 0.633, 1.464, 0.04, 0.7, 0.695, 0.64, 0.035);
    box(rack, brass, 0.633, 1.484, 0.367, 0.185, 0.078, 0.012);
  }
  return (t) => {
    stars.material.opacity = t;
    day.visible = t < 1;
  };
}

export function lamp(g) {
  shadow(g, 0, 0, 0, 1.13, 0.97);
  cylinder(g, 0xb16127, 0, 0.06, 0, 0.327, 0.104, 0.38);
  cylinder(g, brass, 0, 0.72, 0, 0.044, 1.36);
  const dome = mesh(
    g,
    new T.SphereGeometry(0.55, 40, 20, 0, PI * 2, 0, PI * 0.5),
    paint(0xff8835, { emissive: 0xfc5a11, emissiveIntensity: 0.6 }),
    0,
    1.38,
    0
  );
  dome.scale.y = 0.83;
  cylinder(g, lit(0xffecae), 0, 1.361, 0, 0.549, 0.036);
  ball(g, lit(0xffe4a0), 0, 1.352, 0, 0.21, 0.122, 0.21);
  halo(g, 0xff9539, 0, 1.33, 0.22, 2.14, 0.59);
  ball(g, brass, 0, 1.85, 0, 0.067);
}
