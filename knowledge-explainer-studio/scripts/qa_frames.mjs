#!/usr/bin/env node
/**
 * Extract key midpoint stills for every chapter/scene so Codex/DeepSeek-Harness
 * or the user can visually QA layout, subtitle clearance, and text overflow.
 *
 * Usage:
 *   node scripts/qa_frames.mjs --project projects/<slug> --composition <CompositionId>
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : '';
};

const projectDir = path.resolve(getArg('--project'));
const compId = getArg('--composition');
if (!projectDir || !compId) {
  console.error('Usage: node scripts/qa_frames.mjs --project projects/<slug> --composition <CompId>');
  process.exit(1);
}

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const studioDir = path.join(rootDir, 'studio');
const timelinePath = path.join(projectDir, 'timeline.json');
const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));

const outDir = path.join(projectDir, 'preview', 'qa');
fs.mkdirSync(outDir, {recursive: true});

const targets = [];
for (const ch of timeline.chapters) {
  const chLines = timeline.lines.filter((l) => l.chapterId === ch.id);
  if (chLines.length === 0) continue;
  // Pick early, middle, and late frame inside each chapter
  const first = chLines[0];
  const mid = chLines[Math.floor(chLines.length / 2)];
  const last = chLines[chLines.length - 1];
  const sampleFrames = [
    {tag: `${ch.id}_start`, frame: Math.min(timeline.totalFrames - 1, first.startFrame + 24)},
    {tag: `${ch.id}_mid`, frame: Math.floor((mid.startFrame + mid.endFrame) / 2)},
  ];
  if (last.id !== first.id) {
    sampleFrames.push({tag: `${ch.id}_end`, frame: Math.floor((last.startFrame + last.endFrame) / 2)});
  }
  for (const s of sampleFrames) {
    targets.push(s);
  }
}

console.log(`Extracting ${targets.length} QA stills for ${compId} -> ${outDir}`);
for (const t of targets) {
  const outFile = path.join(outDir, `${t.tag}_f${String(t.frame).padStart(5, '0')}.png`);
  execFileSync(
    'npx',
    ['remotion', 'still', 'src/index.ts', compId, outFile, `--frame=${t.frame}`],
    {cwd: studioDir, stdio: 'inherit'},
  );
}
console.log('✓ QA stills complete:', outDir);
