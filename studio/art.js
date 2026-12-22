import { PI, seeded, texture } from './shapes.js';

function gradient(c, h, stops) {
  const color = c.createLinearGradient(0, 0, 0, h);
  for (const [offset, value] of stops) color.addColorStop(offset, value);
  return color;
}
function circle(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * PI);
  c.fill();
}
function grain(c, w, h, opacity) {
  const random = seeded(16);
  const data = c.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const offset = (random() - 0.5) * opacity;
    for (let j = i; j < i + 3; j++) data.data[j] += offset;
  }
  c.putImageData(data, 0, 0);
}
export function wood() {
  return texture(1536, 768, (c, w, h) => {
    const rand = seeded(87);
    c.fillStyle = '#ac6b44';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2000; i++) {
      const y = rand() * h;
      const x = rand() * w - 300;
      const k = 1 + 5 * rand();
      c.strokeStyle = rand() < 0.6 ? '#36162518' : '#ffd99127';
      c.lineWidth = rand() * 2.6;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 140, y + k, x + rand() * 450, y - k, x + rand() * 820, y);
      c.stroke();
    }
    grain(c, w, h, 9);
  });
}

export function wallpaper() {
  return texture(1440, 810, (c, w, h) => {
    const rand = seeded(26);
    c.beginPath();
    c.roundRect(0, 0, w, h, 26);
    c.clip();
    c.fillStyle = gradient(c, h, [
      [0, '#12173e'],
      [0.35, '#494697'],
      [0.67, '#df809f'],
      [0.81, '#ffb072'],
      [1, '#ffa66b'],
    ]);
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) {
      circle(c, rand() * w, rand() * 485, rand() * 2.1, 'rgba(255,254,232,' + rand() + ')');
    }
    for (const [x, y] of [
      [1180, 94],
      [371, 177],
      [1272, 218],
    ]) {
      const tail = c.createLinearGradient(x, y, x - 148, y + 71);
      tail.addColorStop(0, '#fff0');
      tail.addColorStop(1, '#fff9');
      c.strokeStyle = tail;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 148, y + 71);
      c.stroke();
    }
    const glow = c.createRadialGradient(1000, 595, 50, 1000, 595, 440);
    glow.addColorStop(0, '#ffcb69e6');
    glow.addColorStop(1, '#ff8d6600');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    circle(c, 1000, 595, 70, '#fff1b8');
    const hills = ['#b16b90', '#865389', '#624077', '#363166', '#1d2253', '#101832'];
    hills.forEach((color, layer) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, h);
      let walk = 0;
      for (let x = 0; x <= w; x += 2) {
        walk = walk * 0.98 + (rand() - 0.5) * 6;
        const edge = Math.pow(Math.abs(x - 810) / 760, 1.6);
        const y = 615 + layer * 35 - edge * 154 + walk + 27 * Math.sin(layer * 2 + x / 90) + 8 * Math.sin(x / 22);
        c.lineTo(x, y);
        if (layer > 3 && rand() > 0.6) {
          c.lineTo(x + 3, y - (10 + 82 * edge) * rand());
          c.lineTo(x + 6, y);
        }
      }
      c.lineTo(w, h);
      c.fill();
    });
    grain(c, w, h, 11);
    c.textAlign = 'center';
    c.fillStyle = '#fff9e9';
    c.font = '650 150px Outfit, sans-serif';
    c.letterSpacing = '-6px';
    c.fillText('Hi, I’m Franklin', 715, 348);
    c.fillStyle = '#ffe9bb';
    c.font = '500 33px Outfit, sans-serif';
    c.letterSpacing = '5px';
    c.fillText('AI ENGINEER   /   MAKER', 720, 430);
    c.letterSpacing = '0px';
    c.font = '42px Outfit, sans-serif';
    c.fillStyle = '#ffc96a';
    c.fillText('✦', 1199, 238);
    c.font = '25px sans-serif';
    c.fillText('✦', 1232, 204);
  });
}

export function arcade() {
  return texture(320, 240, (c, w, h) => {
    c.beginPath();
    c.roundRect(0, 0, w, h, 24);
    c.clip();
    c.fillStyle = gradient(c, h, [
      [0, '#251764'],
      [0.55, '#9d54c8'],
      [0.93, '#ff9066'],
    ]);
    c.fillRect(0, 0, w, h);
    const rand = seeded(71);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = '#fffa';
      c.fillRect(rand() * w, rand() * 125, 2, 2);
    }
    circle(c, 160, 181, 48, '#ffe382');
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#6745ac', '#38246c', '#13133c'][i];
      for (let x = 0; x < w; x += 5) {
        const y = 193 + i * 23 - Math.abs(x - 160) * 0.5 + Math.sin(x / 24 + i * 3) * 18;
        c.fillRect(x, Math.floor(y / 5) * 5, 5, h);
      }
    }
    // A custom 5 by 5 arcade marquee.
    const glyphs = [
      ['10001', '10010', '11100', '10010', '10001'],
      ['01110', '10001', '11111', '10001', '10001'],
      ['11110', '10001', '11110', '10010', '10001'],
      ['11111', '00100', '00100', '00100', '00100'],
      ['01110', '10001', '10001', '10001', '01110'],
    ];
    for (const y of [57, 52]) {
      c.fillStyle = y === 57 ? '#21164a' : '#fff8c4';
      glyphs.forEach((glyph, i) =>
        glyph.forEach((row, j) => {
          [...row].forEach((v, k) => {
            if (v === '1') c.fillRect(44 + i * 48 + k * 8, y + j * 8, 8, 8);
          });
        })
      );
    }
    c.fillStyle = '#18052b23';
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
  });
}

export function phoneScreen() {
  return texture(320, 656, (c, w, h) => {
    c.beginPath();
    c.roundRect(0, 0, w, h, 42);
    c.clip();
    c.fillStyle = gradient(c, h, [
      [0, '#273675'],
      [0.58, '#607cfa'],
      [1, '#ff996b'],
    ]);
    c.fillRect(0, 0, w, h);
    circle(c, 304, 480, 225, '#ff8989');
    circle(c, 104, 595, 240, '#f6ac64');
    circle(c, -10, 638, 199, '#5c45ba');
    c.fillStyle = '#fff8ed';
    c.textAlign = 'center';
    c.font = '600 76px Outfit, sans-serif';
    c.fillText('09:41', 160, 156);
    c.font = '500 17px Outfit, sans-serif';
    c.fillText('ESP32   +   iPhone', 160, 198);
    c.fillStyle = '#090816';
    c.beginPath();
    c.roundRect(113, 10, 94, 27, 16);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ['#56da95', '#489cff', '#fff5e9', '#fa6868'][i];
      c.beginPath();
      c.roundRect(26 + 72 * i, 554, 51, 51, 15);
      c.fill();
      circle(c, 51 + 72 * i, 580, 12, i === 2 ? '#121528' : '#fff');
    }
    c.fillStyle = '#fff';
    c.fillRect(97, 636, 126, 5);
  });
}

export function deskMat() {
  return texture(1536, 640, (c, w, h) => {
    c.fillStyle = '#25253a';
    c.fillRect(0, 0, w, h);
    c.beginPath();
    c.roundRect(9, 9, w - 18, h - 18, 30);
    c.strokeStyle = '#a69279';
    c.setLineDash([6, 5]);
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = '#645271';
    c.lineWidth = 1.4;
    for (const [x, y] of [
      [132, 528],
      [1420, 74],
    ]) {
      for (let r = 10; r < 560; r += 16) {
        c.beginPath();
        for (let a = 0; a < PI * 2.01; a += 0.04) {
          const d = r * (1 + 0.14 * Math.sin(3 * a + r / 130) + 0.083 * Math.cos(6 * a));
          c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
        }
        c.stroke();
      }
    }
    c.fillStyle = '#f1b66b';
    c.font = '600 23px Outfit, sans-serif';
    c.fillText('✦   SO I BUILT IT.', 1260, 568);
    grain(c, w, h, 12);
  });
}
