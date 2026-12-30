// Requires curl and ffmpeg. FFMPEG_PATH can point to the ffmpeg executable.
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const run = promisify(execFile);
const root = path.resolve(__dirname, '../..');
const catalog = fs.readFileSync(path.join(root, 'backend/room-service/src/main/java/com/vstudy/room/space/SpaceCatalogInitializer.java'), 'utf8');
const photos = [...new Set([...catalog.matchAll(/\/scenes\/(photo-[\w-]+)\.jpg/g)].map(match => match[1]))]
  .map(name => 'https://images.unsplash.com/' + name);
const output = path.join(root, 'frontend/public/scenes');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
fs.mkdirSync(output, { recursive: true });

async function generate(url) {
  const name = new URL(url).pathname.slice(1);
  const image = path.join(output, name + '.jpg');
  const video = path.join(output, name + '.mp4');
  if (!fs.existsSync(image)) {
    await run('curl', ['--fail', '--location', '--retry', '2', '--max-time', '60', '-o', image, url + '?auto=format&fit=crop&w=1280&q=85']);
  }
  await run(ffmpeg, ['-y', '-i', image, '-vf',
    "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='1.04+0.025*sin(2*PI*on/144)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=144:s=960x540:fps=24",
    '-frames:v', '144', '-an', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video],
    { maxBuffer: 4 * 1024 * 1024 });
  process.stdout.write(name + '\n');
}

async function main() {
  for (let i = 0; i < photos.length; i += 2) await Promise.all(photos.slice(i, i + 2).map(generate));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
