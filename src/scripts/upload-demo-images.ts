// Uploads the demo opportunity photos to Vercel Blob and prints their URLs
// for src/db/demo/demoImages.ts:
//   pnpm demo:upload-images -- <folder of .jpg files>
// Re-running overwrites the same paths, so the URLs stay the same.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';

const folder = process.argv.slice(2).find((arg) => arg !== '--');

if (!folder) {
  console.error('Usage: pnpm demo:upload-images -- <folder>');
  process.exit(1);
}

async function main(dir: string) {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.jpg')).sort();
  const urls: Record<string, string> = {};

  for (const file of files) {
    const blob = await put(
      `demo-images/${file}`,
      await readFile(path.join(dir, file)),
      {
        access: 'public',
        contentType: 'image/jpeg',
        addRandomSuffix: false,
        allowOverwrite: true,
      },
    );
    urls[path.basename(file, '.jpg')] = blob.url;
    console.error(`Uploaded ${file}`);
  }

  console.log(JSON.stringify(urls, null, 2));
}

main(folder).catch((error) => {
  console.error(error);
  process.exit(1);
});
