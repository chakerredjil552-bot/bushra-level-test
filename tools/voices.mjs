// Records the listening texts with Piper (free, offline) and saves MP3s.
// Only needed when a listening text in bank/ changes.
// Usage: node tools/voices.mjs <piper.exe> <folder with en/en2/fr/es/de .onnx> [ffmpeg]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse } from './build.mjs';

const [piper, voices, ffmpeg = 'ffmpeg'] = process.argv.slice(2);
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio');
const PACE = { A1: 1.3, A2: 1.2, B1: 1.1, B2: 1.02, C1: 1, C2: 1 }; // slower for beginners
fs.mkdirSync(out, { recursive: true });
const wav = path.join(os.tmpdir(), 'bs-voice.wav');

for (const lang of ['en', 'fr', 'es', 'de']) {
  parse(lang).bank.listening.forEach((t, i) => {
    if (fs.existsSync(path.join(out, t.id + '.mp3'))) return; // delete the MP3 to record it again
    const model = path.join(voices, (lang === 'en' && i % 2 ? 'en2' : lang) + '.onnx');
    const p = spawnSync(piper, ['--model', model, '--output_file', wav, '--length_scale', String(PACE[t.level.slice(0, 2)]), '--sentence_silence', '0.45'], { input: t.text + '\n' });
    if (p.status !== 0) throw new Error(String(p.stderr));
    const f = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', wav, '-af', 'adelay=300,loudnorm=I=-16:TP=-1.5', '-ac', '1', '-ar', '24000', '-b:a', '56k', path.join(out, t.id + '.mp3')]);
    if (f.status !== 0) throw new Error(String(f.stderr || f.error));
    console.log(t.id, t.level);
  });
}
