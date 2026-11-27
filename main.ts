import * as fs from 'node:fs';
import * as path from 'node:path';

const image = fs.readFileSync(new URL('./entry.png', import.meta.url));
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

if (image.length > 1024 * 1024) throw new Error('Image exceeds 1 MiB');
if (image.length < 24 || !image.subarray(0, 8).equals(signature)) {
  throw new Error('Input is not a valid PNG');
}
if (image.readUInt32BE(8) !== 13 || image.toString('ascii', 12, 16) !== 'IHDR') {
  throw new Error('PNG is missing its IHDR chunk');
}

const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
if (width === 0 || height === 0 || width > 1024 || height > 1024) {
  throw new Error('Image dimensions must be between 1 and 1024 pixels');
}

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(destination, { recursive: true });
const outputFile = path.join(destination, 'entry.png');
fs.writeFileSync(outputFile, image);
console.log(`Copied ${image.length} bytes (${width} x ${height} pixels) to ${outputFile}`);
