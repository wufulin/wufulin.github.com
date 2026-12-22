import { setText } from './language.cjs';

function choose(buttons, selected) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected));
}

export function demos(update) {
  const modes = document.querySelectorAll('#layouts button');
  const photos = document.querySelectorAll('.flyn-demo img');
  modes.forEach(
    (button, index) =>
      (button.onclick = () => {
        choose(modes, button);
        photos.forEach((image, i) => (image.hidden = index !== i));
        update('flyn', photos[index]);
      })
  );
  const pad = document.querySelector('.pad');
  const cursor = document.querySelector('.receiver i');
  const status = document.querySelector('#touch-status');
  for (let i = 0; i < 9; i++) {
    const key = document.createElement('button');
    key.textContent = i + 1;
    key.onclick = () => {
      choose(pad.children, key);
      const row = Math.floor(i / 3),
        col = i % 3;
      update('esp32-iphone', { row, col });
      cursor.hidden = false;
      cursor.style.top = ((row + 0.5) * 100) / 3 + '%';
      cursor.style.left = ((col + 0.5) * 100) / 3 + '%';
      setText(status, `模拟点按 · 第 ${row + 1} 行，第 ${col + 1} 列`, `Simulated tap · Row ${row + 1}, column ${col + 1}`);
    };
    pad.append(key);
  }

  const systems = document.querySelectorAll('#systems button');
  const output = document.querySelector('#format');
  const formats = ['.app', null, '.apk', '.exe'];
  systems.forEach(
    (button, i) =>
      (button.onclick = () => {
        choose(systems, button);
        const format = document.createElement('b');
        if (formats[i]) format.textContent = formats[i];
        else setText(format, '共享壳', 'Shared shell');
        update('karto', button.textContent);
        output.replaceChildren(button.textContent, document.createElement('br'), format);
      })
  );
}
