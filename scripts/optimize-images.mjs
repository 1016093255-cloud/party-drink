import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const dir = path.resolve('cards');
const files = (await fs.readdir(dir)).filter(name => /\.(jpe?g|png)$/i.test(name));
for (const name of files) {
  const src = path.join(dir, name);
  const out = path.join(dir, name.replace(/\.(jpe?g|png)$/i, '.webp'));
  await sharp(src).webp({ quality: 82, effort: 4 }).toFile(out);
}
console.log(`Prepared ${files.length} WebP assets in ${dir}`);
