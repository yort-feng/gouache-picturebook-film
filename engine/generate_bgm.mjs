#!/usr/bin/env node
/**
 * Pure-Node Healing Light Music Synthesizer (Zero external assets/dependencies)
 * Generates a warm, gentle pentatonic electric-piano / celesta chord progression
 * with subtle warm breeze ambience as a built-in fallback BGM for open-source demos.
 *
 * Usage:
 *   node engine/generate_bgm.mjs ./assets/bgm/dali_soft_breeze.wav 32
 */
import fs from 'node:fs';
import path from 'node:path';

const outPath = process.argv[2] || './assets/bgm/dali_soft_breeze.wav';
const durationSec = Number(process.argv[3] || 32);
const sampleRate = 44100;
const totalSamples = Math.floor(durationSec * sampleRate);

// Warm major-9 / pentatonic progression (F major / D minor healing feel)
const chords = [
  [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
  [146.83, 220.00, 261.63, 329.63, 349.23], // Dm9
  [233.08, 293.66, 349.23, 440.00, 523.25], // Bbmaj9
  [196.00, 261.63, 293.66, 392.00, 440.00]  // Csus2/G
];

// Delicate celesta/harp melody arpeggio notes (gentle, sparse, lots of space)
const melodyNotes = [
  { t: 0.4, f: 523.25, d: 2.6, a: 0.10 },
  { t: 1.6, f: 659.25, d: 2.4, a: 0.08 },
  { t: 3.0, f: 587.33, d: 2.8, a: 0.09 },
  { t: 4.6, f: 440.00, d: 3.0, a: 0.08 },
  { t: 6.2, f: 523.25, d: 2.6, a: 0.09 },
  { t: 7.8, f: 698.46, d: 2.8, a: 0.08 },
  { t: 9.6, f: 659.25, d: 2.6, a: 0.09 },
  { t: 11.4, f: 523.25, d: 3.2, a: 0.08 },
  { t: 13.4, f: 587.33, d: 2.6, a: 0.09 },
  { t: 15.0, f: 440.00, d: 2.8, a: 0.08 }
];

const left = new Float32Array(totalSamples);
const right = new Float32Array(totalSamples);

// Soft warm chord pad (4 seconds per bar, looping cleanly)
const barSec = 4.0;
for (let i = 0; i < totalSamples; i++) {
  const t = i / sampleRate;
  const barIdx = Math.floor(t / barSec) % chords.length;
  const barT = t % barSec;
  const env = Math.sin(Math.min(1, barT / 1.1) * Math.PI * 0.5) *
              Math.sin(Math.min(1, (barSec - barT) / 1.4) * Math.PI * 0.5);

  const chord = chords[barIdx];
  let sl = 0;
  let sr = 0;
  for (let n = 0; n < chord.length; n++) {
    const f = chord[n];
    // Fundamental + whisper of warm 2nd harmonic
    const osc = Math.sin(2 * Math.PI * f * t) * 0.78 + Math.sin(2 * Math.PI * f * 2 * t) * 0.12;
    const pan = 0.35 + (n / (chord.length - 1)) * 0.3;
    sl += osc * (1 - pan);
    sr += osc * pan;
  }

  left[i] = (sl / chord.length) * env * 0.24;
  right[i] = (sr / chord.length) * env * 0.24;
}

// Overlay sparse bell-like felt piano / music box notes looping every 16s
const loopSec = 16.0;
for (let loopStart = 0; loopStart < durationSec; loopStart += loopSec) {
  for (const note of melodyNotes) {
    const startSec = loopStart + note.t;
    if (startSec >= durationSec) continue;
    const startIdx = Math.floor(startSec * sampleRate);
    const len = Math.min(totalSamples - startIdx, Math.floor(note.d * sampleRate));
    for (let k = 0; k < len; k++) {
      const nt = k / sampleRate;
      const attack = Math.min(1, nt / 0.045);
      const decay = Math.exp(-nt * 1.45);
      const val = (Math.sin(2 * Math.PI * note.f * nt) * 0.85 + Math.sin(2 * Math.PI * note.f * 2 * nt) * 0.15) * attack * decay * note.a;
      left[startIdx + k] += val * 0.58;
      right[startIdx + k] += val * 0.42;
    }
  }
}

// Subtle warm breeze (heavily low-passed pink-ish noise)
let b0 = 0, b1 = 0, lpL = 0, lpR = 0;
let rngState = 1234567;
function rand() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return (rngState / 4294967296) * 2 - 1;
}
for (let i = 0; i < totalSamples; i++) {
  const t = i / sampleRate;
  const swell = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / 9.5);
  const w = rand();
  b0 = 0.995 * b0 + w * 0.03;
  b1 = 0.985 * b1 + w * 0.05;
  const breeze = (b0 + b1) * 0.012 * (0.4 + 0.6 * swell);
  lpL = lpL * 0.96 + breeze * 0.04;
  lpR = lpR * 0.955 + breeze * 0.045;
  left[i] += lpL;
  right[i] += lpR;
}

// Encode stereo 16-bit PCM WAV
const numChannels = 2;
const bitsPerSample = 16;
const blockAlign = numChannels * (bitsPerSample / 8);
const byteRate = sampleRate * blockAlign;
const dataSize = totalSamples * blockAlign;
const buf = Buffer.alloc(44 + dataSize);

buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(numChannels, 22);
buf.writeUInt32LE(sampleRate, 24);
buf.writeUInt32LE(byteRate, 28);
buf.writeUInt16LE(blockAlign, 32);
buf.writeUInt16LE(bitsPerSample, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < totalSamples; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  buf.writeInt16LE(Math.round(l * 32767), offset);
  buf.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, buf);
console.log(`Generated gentle healing BGM: ${outPath} (${durationSec}s)`);
