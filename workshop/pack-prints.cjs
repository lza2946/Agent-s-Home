// Optional rebuild of the offline photo sources. Usage: node workshop/pack-prints.cjs path-to-ffmpeg
// Browser canvas export on file:// cannot rely on the origin of adjacent PNG files.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const app = path.resolve(__dirname, '../island');
const prints = path.join(app, 'prints');
fs.mkdirSync(prints, { recursive: true });
for (const file of fs.readdirSync(path.join(app, 'scenes'))) {
  if (!/^[a-z-]+\.png$/.test(file) || file === 'chart.png') continue;
  const id = path.basename(file, '.png');
  const data = execFileSync(
    process.argv[2] || 'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      path.join(app, 'scenes', file),
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '93',
      '-compression_level',
      '5',
      '-f',
      'webp',
      'pipe:1',
    ],
    { maxBuffer: 8 * 1024 * 1024, windowsHide: true }
  );
  if (data.toString('ascii', 8, 12) !== 'WEBP') throw Error('WebP encode failed');
  const body =
    "window.Echo.registerPrint('" + id + "','data:image/webp;base64," + data.toString('base64') + "');\n";
  fs.writeFileSync(path.join(prints, id + '.js'), body);
  console.log(id, data.length);
}
