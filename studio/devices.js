import {
  PI,
  ball,
  box,
  cylinder,
  group,
  halo,
  lit,
  paint,
  panel,
  ring,
  screen,
  shadow,
  texture,
  wire,
} from './shapes.js';
import { arcade, deskMat, phoneScreen, wallpaper } from './art.js';

const ink = 0x171729;
const dark = 0x332e44;
const cream = 0xffe7bb;
const orange = 0xf56128;

export function monitor(g) {
  shadow(g, 0, 0.001, 0, 2.25, 1.3);
  box(g, 0x74718a, 0, 0.045, 0.02, 1.21, 0.085, 0.72, 0.042);
  box(g, 0x535065, 0, 0.47, -0.16, 0.284, 0.913, 0.215, 0.063);
  box(g, 0x151523, 0, 1.548, 0, 3.61, 2.1, 0.167, 0.079, 4);
  box(g, ink, 0, 1.543, 0.072, 3.54, 2.025, 0.06, 0.03);
  const home = wallpaper();
  const display = screen(g, home, 0, 1.568, 0.104, 3.455, 1.944);
  box(g, 0x393646, 0, 0.552, 0.096, 3.42, 0.057, 0.025, 0.009);
  ball(g, lit(0xb0ffb4), 1.604, 0.551, 0.112, 0.009);
  box(g, 0x282433, 0, 2.626, 0.067, 0.475, 0.082, 0.166, 0.028);
  ball(g, ink, 0, 2.626, 0.151, 0.032);
  ball(g, 0x4751a2, -0.006, 2.634, 0.176, 0.009);
  wire(
    g,
    ink,
    [
      [0.076, 0.377, -0.12],
      [0.6, 0.06, -0.35],
      [1.62, 0.016, -0.52],
      [2.53, 0.016, -1.05],
    ],
    0.016
  );
  const previews = new Map();
  return (image) => {
    if (!image?.naturalWidth) {
      display.material.map = home;
      return;
    }
    if (!previews.has(image)) {
      const top = (810 - image.naturalHeight) / 2;
      const map = texture(1440, 810, (c) => {
        c.beginPath();
        c.roundRect(0, 0, 1440, 810, 24);
        c.clip();
        c.drawImage(image, 0, top);
      });
      previews.set(image, map);
    }
    display.material.map = previews.get(image);
  };
}

export function handset(g) {
  shadow(g, 0, 0, 0, 1.21, 0.91);
  box(g, 0x302e46, 0, 0.059, 0, 0.964, 0.103, 0.585, 0.045);
  box(g, 0xa7a4aa, 0, 0.126, 0, 0.914, 0.053, 0.56, 0.024);
  box(g, 0x6a6471, -0.137, 0.458, -0.096, 0.265, 0.66, 0.131, 0.052);
  const phone = group(g, -0.115, 0.742, 0.043);
  phone.rotation.x = -0.164;
  box(phone, 0xdfd3c5, 0, 0, 0, 0.569, 1.163, 0.085, 0.042);
  box(phone, 0x090817, 0, 0, 0.026, 0.551, 1.147, 0.053, 0.025);
  screen(phone, phoneScreen(), 0, 0, 0.054, 0.515, 1.083);
  const cursor = group(phone, 0, 0, 0.067);
  ball(cursor, lit(0xffffff), 0, 0, 0, 0.022);
  ring(cursor, lit(0xfff3ed), 0, 0, 0, 0.054, 0.005);
  halo(cursor, 0xffe0a8, 0, 0, 0.005, 0.22, 0.6);
  cursor.visible = false;
  box(phone, 0xf1d8bf, -0.289, 0.114, 0, 0.015, 0.146, 0.03, 0.007);
  // A miniature board with a shield, contact pads, traces and a status light.
  const pcb = group(g, 0.33, 0.437, 0.168);
  pcb.rotation.x = -0.26;
  box(pcb, 0x176155, 0, 0, 0, 0.282, 0.55, 0.043, 0.014);
  box(pcb, 0xc5c7be, 0, 0.038, 0.029, 0.176, 0.215, 0.035, 0.012);
  box(pcb, 0x151022, 0, 0.206, 0.031, 0.203, 0.086, 0.02);
  for (let j = 0; j < 5; j++) {
    box(pcb, 0xf8b75c, -0.082 + j * 0.039, 0.204, 0.048, 0.012, 0.051, 0.009);
    box(pcb, 0xf8b75c, -0.066 + j * 0.039, 0.217 + 0.014 * (j % 2 ? 1 : -1), 0.048, 0.033, 0.01, 0.009);
  }
  for (let i = 0; i < 10; i++) {
    for (const d of [-1, 1]) box(pcb, 0xffc552, 0.119 * d, 0.148 - 0.041 * i, 0.031, 0.023, 0.023, 0.02);
  }
  box(pcb, ink, 0, -0.128, 0.035, 0.089, 0.081, 0.025);
  box(pcb, 0xdcd7c3, 0, -0.229, 0.045, 0.101, 0.087, 0.047, 0.012);
  const led = lit(0x68ffbd);
  ball(pcb, led, -0.076, -0.109, 0.051, 0.016);
  halo(pcb, 0x2affa3, -0.076, -0.109, 0.066, 0.23, 0.92);
  wire(
    g,
    ink,
    [
      [0, 0.085, -0.251],
      [-0.574, 0.04, -0.435],
      [-0.75, 0.02, -0.946],
      [-0.25, 0.027, -1.3],
    ],
    0.017
  );
  wire(
    g,
    orange,
    [
      [0.33, 0.206, 0.29],
      [0.367, 0.116, 0.409],
      [0.697, 0.029, 0.462],
      [0.733, 0.021, -0.04],
      [0.83, 0.019, -0.653],
      [1.64, 0.02, -0.86],
      [2.554, 0.021, -0.31],
      [2.55, 0.056, 0.292],
    ],
    0.014
  );
  return (position) => {
    cursor.visible = !!position;
    if (position) cursor.position.set((position.col - 1) * 0.171, (1 - position.row) * 0.36, 0.067);
  };
}

export function consoleSet(g) {
  shadow(g, 0, 0, 0, 2.09, 1.44);
  box(g, dark, 0, 0.098, 0, 1.243, 0.179, 0.892, 0.048);
  box(g, 0xd9b99b, 0, 0.72, -0.105, 1.442, 1.146, 1.03, 0.149, 3);
  box(g, 0xffdfb2, 0, 0.746, 0.248, 1.602, 1.276, 0.524, 0.163, 4);
  box(g, 0x675369, -0.055, 0.802, 0.471, 1.379, 1.028, 0.15, 0.074, 3);
  box(g, ink, -0.055, 0.802, 0.503, 1.316, 0.966, 0.137, 0.068, 3);
  const home = arcade();
  const display = screen(g, home, -0.055, 0.802, 0.574, 1.227, 0.916);
  for (let i = 0; i < 2; i++) {
    cylinder(g, i ? orange : 0xcdb9a3, 0.694, 0.69 + i * 0.225, 0.514, 0.064, 0.066).rotation.x = PI / 2;
  }
  for (let i = 0; i < 9; i++) box(g, 0x70505a, -0.576 + i * 0.039, 0.211, 0.501, 0.016, 0.078, 0.015, 0.007, 1);
  box(g, 0x36263b, 0.214, 0.212, 0.508, 0.354, 0.038, 0.011, 0.004);
  ball(g, lit(0x80ffa3), 0.549, 0.213, 0.514, 0.025);
  for (let i = 0; i < 3; i++) box(g, 0x91605a, 0.722, 0.64 + i * 0.133, -0.136, 0.012, 0.056, 0.443, 0.006);
  const pad = group(g, -0.051, 0.142, 0.977);
  pad.rotation.set(-1.11, -0.18, -0.153);
  shadow(g, -0.04, 0.005, 0.966, 1.37, 0.77);
  box(pad, cream, 0, 0, 0, 1.042, 0.409, 0.154, 0.077);
  for (const d of [-1, 1]) {
    cylinder(pad, cream, 0.414 * d, -0.065, 0, 0.238, 0.155).rotation.x = PI / 2;
    cylinder(pad, 0xc9b8ae, 0.416 * d, -0.056, 0.079, 0.178, 0.012).rotation.x = PI / 2;
    box(pad, ink, -0.42, -0.05, 0.11, 0.09, 0.284, 0.05, 0.018).rotation.z = d === 1 ? PI / 2 : 0;
    cylinder(pad, d > 0 ? orange : 0x91405a, 0.417 + d * 0.076, -0.05 + 0.045 * d, 0.11, 0.066, 0.05).rotation.x =
      PI / 2;
    box(pad, ink, 0.081 * d, -0.068, 0.096, 0.109, 0.034, 0.039, 0.014).rotation.z = 0.26;
  }
  wire(
    g,
    ink,
    [
      [-0.126, 0.23, 0.81],
      [-0.42, 0.059, 0.726],
      [-0.855, 0.026, 0.56],
      [-0.9, 0.023, 0.053],
      [-0.448, 0.037, -0.07],
    ],
    0.016
  );
  const targets = new Map();
  return (name) => {
    if (name && !targets.has(name)) {
      targets.set(
        name,
        texture(320, 240, (c) => {
          c.drawImage(home.image, 0, 0);
          c.fillStyle = '#20143f';
          c.beginPath();
          c.roundRect(71, 135, 178, 47, 10);
          c.fill();
          c.fillStyle = '#ffe592';
          c.textAlign = 'center';
          c.font = '600 24px Outfit, sans-serif';
          c.fillText('▸  ' + name, 160, 166);
        })
      );
    }
    display.material.map = name ? targets.get(name) : home;
  };
}

export function peripherals(g) {
  const mat = box(g, 0x242435, 0, 0.014, 1.647, 4.29, 0.035, 1.842, 0.017);
  mat.castShadow = false;
  panel(g, paint(0xffffff, { map: deskMat() }), 0, 0.033, 1.647, 4.25, 1.804).rotation.x = -PI / 2;
  const keys = group(g, -0.245, 0.035, 1.449);
  shadow(keys, 0, 0, 0, 3.182, 1.275);
  keys.rotation.x = 0.072;
  box(keys, 0x181727, 0, 0.078, 0, 2.446, 0.133, 0.872, 0.059);
  box(keys, 0xcab8af, 0, 0.111, 0, 2.464, 0.08, 0.882, 0.036);
  const layout = ['~1234567890-=←', '⇥QWERTYUIOP[]', '⇪ASDFGHJKL;↵', '⇧ZXCVBNM,./↑', '⌃⌥⌘ ⌘⌥←↓→'];
  const wide = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.25, 1.25, 1.25, 5.5, 1.25, 1, 1, 1, 1],
  ];
  const labels = texture(1536, 560, (c, w, h) => {
    c.font = '500 35px Outfit, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    layout.forEach((row, j) => {
      let left = 0;
      const unit = wide[j].reduce((a, b) => a + b, 0);
      [...row].forEach((key, i) => {
        const size = wide[j][i] / unit;
        const u = left + size * 0.5;
        const color =
          key === '~' || key === '↵' || key === ' ' ? orange : /[A-Z0-9;\[\]\/.,=-]/.test(key) ? cream : 0x404058;
        box(keys, color, (u - 0.5) * 2.362, 0.194, (j - 2) * 0.162, 2.362 * size - 0.014, 0.095, 0.146, 0.02, 1);
        c.fillStyle = color === cream ? '#363449' : '#ffeac9';
        c.fillText(key, u * w, ((j + 0.5) * h) / 5);
        left += size;
      });
    });
  });
  panel(keys, paint(0xffffff, { map: labels, transparent: true }), 0, 0.243, 0, 2.362, 0.81).rotation.x = -PI / 2;
  const mouse = group(g, 1.39, 0.036, 1.591);
  mouse.rotation.y = -0.16;
  shadow(mouse, 0, 0.001, 0, 0.72, 0.95);
  ball(mouse, cream, 0, 0.096, 0, 0.226, 0.139, 0.334);
  box(mouse, dark, 0, 0.213, -0.109, 0.044, 0.044, 0.113, 0.014).rotation.x = -0.3;
  wire(
    mouse,
    0xba9985,
    [
      [0, 0.228, -0.07],
      [0, 0.199, -0.226],
      [0, 0.11, -0.33],
    ],
    0.006
  );
  for (const d of [-1, 1]) {
    const speaker = group(g, d * 1.574, 0.002, 0.143);
    speaker.rotation.y = -d * 0.124;
    shadow(speaker, 0, 0, 0, 0.714, 0.669);
    box(speaker, 0x382b37, 0, 0.204, 0, 0.417, 0.408, 0.377, 0.054);
    cylinder(speaker, ink, 0, 0.204, 0.196, 0.157, 0.042).rotation.x = PI / 2;
    ring(speaker, 0xc98750, 0, 0.204, 0.221, 0.132, 0.009);
    ball(speaker, 0x50445a, 0, 0.204, 0.212, 0.074, 0.074, 0.052);
  }
}
