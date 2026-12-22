import * as T from 'three';
import { PI, ball, box, cylinder, group, halo, lit, mesh, ring, screen, shadow, texture, wire } from './shapes.js';

const cream = 0xffefd3;
const brown = 0x321b26;
const ginger = 0xf78935;

export function cat(g) {
  shadow(g, 0, 0, 0, 1.81, 1.21);
  const stripes = new T.SphereGeometry(1, 56, 32);
  const position = stripes.attributes.position;
  const colors = [];
  const base = new T.Color(ginger),
    stripe = new T.Color(0xcd4a1c);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i);
    const offset = (x + 0.09 * y * y + 0.06) * 3.94;
    const width = Math.max(0, (y + 0.34) * 0.184);
    const band = Math.abs(offset - Math.round(offset)) < width && x < 0.64 && x > -0.34;
    colors.push(...(band ? stripe : base).toArray());
  }
  stripes.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  mesh(g, stripes, new T.MeshPhongMaterial({ vertexColors: true }), 0.146, 0.285, -0.072).scale.set(
    0.619,
    0.324,
    0.423
  );
  ball(g, cream, 0.214, 0.181, 0.024, 0.486, 0.176, 0.394);
  for (const x of [-0.492, -0.184]) {
    ball(g, cream, x, 0.096, 0.304, 0.16, 0.087, 0.187);
    for (const d of [-1, 1]) ball(g, 0xe9b990, x + 0.041 * d, 0.093, 0.481, 0.008, 0.026, 0.008);
  }
  const tail = group(g, 0.537, 0.21, 0.061);
  tail.userData.dynamic = true;
  wire(
    tail,
    ginger,
    [
      [0.01, 0, -0.068],
      [0.146, -0.03, 0.103],
      [0.071, -0.094, 0.307],
      [-0.27, -0.105, 0.36],
    ],
    0.096
  );
  wire(
    tail,
    cream,
    [
      [-0.259, -0.105, 0.36],
      [-0.381, -0.088, 0.353],
      [-0.463, -0.066, 0.33],
    ],
    0.095
  );
  ball(tail, cream, -0.463, -0.066, 0.33, 0.095);
  const head = group(g, -0.321, 0.347, 0.187);
  head.userData.dynamic = true;
  ball(head, ginger, 0, 0, 0, 0.378, 0.297, 0.287);
  ball(head, cream, 0, -0.098, 0.089, 0.35, 0.218, 0.236);
  const eyes = [];
  for (const d of [-1, 1]) {
    const ear = group(head, d * 0.229, 0.229, -0.01);
    ear.rotation.z = -0.352 * d;
    const outside = mesh(ear, new T.ConeGeometry(0.16, 0.307, 16), ginger, 0, 0.067, 0);
    outside.scale.z = 0.67;
    ball(ear, ginger, 0, 0.204, 0, 0.014);
    const inside = mesh(ear, new T.ConeGeometry(0.116, 0.207, 16), 0xf6867b, 0, 0.067, 0.036);
    inside.scale.z = 0.6;
    const eye = group(head, d * 0.151, 0.016, 0.269);
    eye.rotation.y = d * 0.27;
    const open = group(eye);
    ball(open, brown, 0, 0, 0, 0.035, 0.049, 0.021);
    ball(open, 0xfff3d8, -0.009, 0.018, 0.02, 0.009);
    const closed = wire(
      eye,
      brown,
      [
        [-0.05, 0, 0],
        [0, -0.023, 0.012],
        [0.05, 0, 0],
      ],
      0.01,
      10
    );
    eyes.push({ open, closed });
    ball(head, 0xfc9b7e, d * 0.203, -0.055, 0.276, 0.05, 0.025, 0.013).rotation.y = d * 0.51;
    wire(
      head,
      brown,
      [
        [0, -0.089, 0.33],
        [0.033 * d, -0.116, 0.327],
        [0.071 * d, -0.104, 0.318],
      ],
      0.006,
      9
    );
    for (let i = 0; i < 2; i++) {
      wire(
        head,
        brown,
        [
          [0.229 * d, -0.076 - 0.04 * i, 0.265],
          [0.329 * d, -0.055 - 0.063 * i, 0.259],
          [0.414 * d, -0.038 - 0.089 * i, 0.224],
        ],
        0.004,
        9
      );
    }
  }
  ball(head, 0x8d3a3e, 0, -0.071, 0.327, 0.028, 0.018, 0.014);
  for (const x of [-0.091, 0, 0.091]) {
    ball(head, 0xd05a22, x, 0.196, 0.168, 0.022, 0.079, 0.029).rotation.x = -0.8;
  }
  return (time, awake, motion) => {
    const t = motion ? time : 0;
    tail.rotation.y = Math.sin(2.3 * t) * (awake ? 0.235 : 0.075);
    head.position.y = 0.348 + 0.012 * Math.sin(t * 2) + awake * 0.185;
    head.rotation.set(-0.17 - awake * 0.29, -0.135 + awake * 0.22, -0.083 + awake * 0.15);
    for (const { open, closed } of eyes) {
      open.visible = awake > 0.54 && t % 3.4 < 3.25;
      closed.visible = !open.visible;
    }
  };
}

export function robot(g) {
  const ink = 0x1d203b;
  const teal = lit(0x6afcff);
  shadow(g, 0, 0, 0, 0.61, 0.518);
  ball(g, cream, 0, 0.147, 0, 0.139, 0.153, 0.119);
  for (const d of [-1, 1]) {
    ball(g, 0x45415c, d * 0.082, 0.035, 0.027, 0.071, 0.044, 0.073);
    ball(g, cream, d * 0.151, 0.133, 0.024, 0.042, 0.08, 0.044).rotation.z = 0.32 * d;
  }
  const head = group(g, 0, 0.347, 0.007);
  head.userData.dynamic = true;
  box(head, cream, 0, 0, 0, 0.433, 0.3, 0.286, 0.107, 4);
  box(head, ink, 0, 0, 0.083, 0.379, 0.237, 0.186, 0.09, 4);
  cylinder(head, ink, 0, 0.18, 0, 0.009, 0.12);
  ball(head, ginger, 0, 0.239, 0, 0.035);
  const eyes = [];
  for (const d of [-1, 1]) {
    cylinder(head, ginger, 0.227 * d, 0, 0, 0.079, 0.071).rotation.z = PI / 2;
    eyes.push(ball(head, teal, d * 0.078, 0.009, 0.176, 0.018, 0.042, 0.007));
  }
  halo(head, 0x57fffc, 0, 0, 0.187, 0.347, 0.19);
  return (t, x) => {
    head.rotation.set(-0.14 + Math.cos(1.75 * t) * 0.042, 0.21 + x * 0.44, 0.08 * Math.sin(t * 1.6));
    for (const eye of eyes) eye.scale.y = t % 4.6 > 4.43 ? 0.005 : 0.042;
  };
}

export function mug(g) {
  shadow(g, 0, 0, 0, 0.88, 0.802);
  cylinder(g, 0x9c6338, 0, 0.024, 0, 0.35, 0.039);
  cylinder(g, cream, 0, 0.254, 0, 0.241, 0.42, 0.217);
  cylinder(g, 0x49211c, 0, 0.465, 0, 0.214, 0.004);
  ring(g, cream, 0, 0.466, 0, 0.229, 0.016).rotation.x = PI / 2;
  ring(g, cream, -0.246, 0.281, 0, 0.129, 0.035);
  for (const d of [-1, 1]) ball(g, brown, d * 0.063, 0.279, 0.223, 0.013, 0.025, 0.011);
  wire(
    g,
    brown,
    [
      [-0.067, 0.219, 0.221],
      [0, 0.184, 0.23],
      [0.067, 0.219, 0.221],
    ],
    0.009
  );
  const steam = Array.from({ length: 3 }, () => halo(g, 0xffebdb, 0, 0.46, 0, 0.38, 0));
  return (t) => {
    steam.forEach((puff, i) => {
      const phase = (t * 0.31 + i / 3) % 1;
      puff.position.x = Math.sin(t * 1.7 + phase * 4) * 0.072;
      puff.position.y = 0.5 + phase * 0.58;
      puff.scale.set(0.27 + phase * 0.15, 0.56, 1);
      puff.material.opacity = 0.26 * Math.sin(PI * phase);
    });
  };
}
export function turntable(g) {
  shadow(g, 0, 0, 0, 2.4, 1.75);
  box(g, 0x844427, 0, 0.186, 0, 1.94, 0.299, 1.416, 0.084);
  box(g, 0x382537, 0, 0.319, 0, 1.887, 0.058, 1.37, 0.027);
  cylinder(g, 0xbda489, -0.226, 0.39, 0, 0.62, 0.081, 0.648, 56);
  const vinyl = group(g, -0.226, 0.449, 0);
  vinyl.userData.dynamic = true;
  cylinder(vinyl, 0x141426, 0, 0, 0, 0.592, 0.037, 0.592, 64);
  for (let i = 0; i < 6; i++) ring(vinyl, 0x323042, 0, 0.019, 0, 0.257 + i * 0.057, 0.004).rotation.x = -PI / 2;
  cylinder(vinyl, 0xf26328, 0, 0.023, 0, 0.204, 0.008);
  box(vinyl, cream, 0, 0.029, 0.104, 0.183, 0.007, 0.052);
  cylinder(vinyl, cream, 0, 0.05, 0, 0.025, 0.045);
  cylinder(g, 0x1b1324, 0.71, 0.421, -0.428, 0.138, 0.147);
  wire(
    g,
    0xcfac7d,
    [
      [0.71, 0.524, -0.428],
      [0.649, 0.514, 0.165],
      [0.538, 0.501, 0.324],
      [0.266, 0.498, 0.377],
    ],
    0.025
  );
  box(g, cream, 0.292, 0.496, 0.369, 0.148, 0.067, 0.106, 0.014).rotation.y = 0.21;
  cylinder(g, 0xcac1ad, 0.735, 0.407, 0.51, 0.096, 0.117);
  const lamp = ball(g, lit(0x90ffd0), 0.523, 0.38, 0.51, 0.036);
  return (time, playing) => {
    vinyl.rotation.y = -time;
    lamp.visible = playing;
  };
}

export function notebooks(g) {
  shadow(g, 0, 0, 0, 1.93, 1.523);
  for (let i = 0; i < 3; i++) {
    const book = group(g, 0.026 * i, 0.115 + i * 0.228, 0);
    book.rotation.y = [0, 0.124, 0.03][i];
    const cover = [0x337367, 0xc44825, 0x27324d][i];
    for (const d of [-1, 1]) box(book, cover, 0, 0.098 * d, 0, 1.44, 0.031, 1.081, 0.014, 1);
    box(book, cream, 0, 0, 0, 1.405, 0.164, 1.045, 0.01, 1);
    box(book, cover, 0, 0, 0.53, 1.44, 0.22, 0.067, 0.033);
    for (const d of [-1, 1]) box(book, 0xecaa58, d * 0.615, 0, 0.562, 0.034, 0.183, 0.005);
    const map = texture(512, 80, (c) => {
      c.fillStyle = '#ffeac0';
      c.font = '520 46px Outfit, sans-serif';
      c.textAlign = 'center';
      c.fillText(['AI AGENT', 'FIELD NOTES', 'SO I BUILT IT'][i], 256, 56);
    });
    screen(book, map, 0, 0, 0.565, 1.15, 0.176);
  }
  ring(g, 0xcf9349, 0, 0.683, 0, 0.252, 0.013).rotation.x = PI / 2;
  box(g, 0xcf9349, 0, 0.688, 0, 0.113, 0.012, 0.214, 0.004).rotation.y = 0.561;
}
