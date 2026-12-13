import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

// В браузере catalog.js присваивает данные объекту window.
// Для сборки достаточно прочитать JSON без выполнения кода страницы.
const catalog = readFileSync(join(root, 'catalog.js'), 'utf8');
const { products, posts } = JSON.parse(
  catalog.replace(/^\s*window\.VELMONT_DATA\s*=\s*/, '').replace(/;\s*$/, '')
);

const files = new Set([
  'index.html', 'style.css', 'app.js', 'intro.js', 'catalog.js',
  'assets/logo.svg', 'assets/icon.svg', 'assets/fonts/OFL.txt'
]);
for (const weight of [400, 500, 600]) {
  files.add(`assets/fonts/inter-tight-${weight}.woff2`);
}
for (let i = 0; i < 8; i++) {
  files.add(`assets/intro/hero-${i}.webp`);
  files.add(`assets/intro/chair-${i}.webp`);
  files.add(`assets/intro/room-${i}.jpg`);
}
for (const item of [...products, ...posts]) {
  for (const key of item.media) {
    if (!/^\d+-\d+$/.test(key)) throw new Error(`Некорректное имя фото у записи ${item.id}`);
    files.add(`assets/gallery/${key}.jpg`);
  }
}

// Проверяем весь список до замены предыдущей сборки.
for (const file of files) {
  const info = statSync(join(root, file), { throwIfNoEntry: false });
  if (!info?.isFile() || info.size === 0) throw new Error(`Нет файла или файл пуст — ${file}`);
}
rmSync(dist, { recursive: true, force: true });
for (const file of files) {
  const output = join(dist, file);
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(join(root, file), output);
}
console.log(`Готово. Товаров — ${products.length}, публикаций — ${posts.length}, файлов — ${files.size}.`);
