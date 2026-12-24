// Records the listening texts written for this site with Piper (free, offline) and saves MP3s.
// Recordings whose name contains "lb" are read by people (2M-Belebele) and are never made here.
// Delete an MP3 in public/audio/ to record it again.
// Usage: node tools/voices.mjs <piper.exe> <folder with en/en2/fr/es/de .onnx> [ffmpeg] [language]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse } from './build.mjs';

const [piper, voices, ffmpeg = 'ffmpeg', only] = process.argv.slice(2);
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio');
const PACE = { A1: 1.3, A2: 1.2, B1: 1.1, B2: 1.02, C1: 1, C2: 1 }; // slower for beginners

for (const lang of only ? [only] : ['en', 'fr', 'es', 'de']) for (const t of parse(lang).bank.listening) {
  const mp3 = path.join(out, t.id + '.mp3'), wav = path.join(os.tmpdir(), `bs-${t.id}.wav`);
  if (fs.existsSync(mp3)) continue;
  if (t.id.includes('lb')) { console.log(t.id, 'is a human recording, missing'); continue; }
  const model = path.join(voices, (lang === 'en' && Number(t.id.slice(3)) % 2 ? 'en2' : lang) + '.onnx');
  const p = spawnSync(piper, ['--model', model, '--output_file', wav, '--length_scale', String(PACE[t.level]), '--sentence_silence', '0.45'], { input: t.text + '\n' });
  if (p.status !== 0) throw new Error(String(p.stderr));
  const f = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', wav, '-af', 'adelay=300,loudnorm=I=-16:TP=-1.5', '-ac', '1', '-ar', '24000', '-b:a', '56k', mp3]);
  if (f.status !== 0) throw new Error(String(f.stderr || f.error));
  fs.rmSync(wav);
  console.log(t.id, t.level);
}
