import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

// В браузере catalog.js присваивает данные объекту window.
// Для сборки достаточно прочитать JSON без выполнения кода страницы.
const catalog = readFileSync(join(root, 'catalog.js'), 'utf8');
const { products, posts, frames } = JSON.parse(
  catalog.replace(/^\s*window\.EURO_MEBEL_DATA\s*=\s*/, '').replace(/;\s*$/, '')
);

const files = new Set([
  'index.html', 'style.css', 'app.js', 'intro.js', 'catalog.js',
  'assets/icon.svg', 'assets/fonts/OFL.txt'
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

const productIds = new Set(products.map(p => p.id));
const postIds = new Set(posts.map(m => m.id));
if (productIds.size !== products.length || postIds.size !== posts.length) {
  throw new Error('Повторяются номера товаров или публикаций');
}
for (const item of products) {
  if (!item.media.length || !postIds.has(item.id) || item.sources.some(id => !postIds.has(id))) {
    throw new Error(`Проверьте фотографии и публикации товара ${item.id}`);
  }
}
for (const item of posts) {
  if (item.product && !productIds.has(item.product)) throw new Error(`Нет товара для публикации ${item.id}`);
}
for (const [key, ratio] of Object.entries(frames)) {
  if (!files.has(`assets/gallery/${key}.jpg`) || !Number.isFinite(ratio) || ratio <= 0) {
    throw new Error(`Проверьте пропорции кадра ${key}`);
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
