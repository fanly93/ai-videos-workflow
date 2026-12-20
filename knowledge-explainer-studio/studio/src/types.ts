export interface ChapterDef {
  id: string;
  label: string;
  startFrame: number;
  endFrame: number;
  paperTone?: number;
}

export interface TimelineLine {
  id: string;
  chapterId: string;
  text: string;
  spokenText?: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  pauseAfterMs: number;
  sceneKey?: string;
  mascotMood?: 'happy' | 'thinking' | 'surprised' | 'proud' | 'working';
}

export interface TimelineManifest {
  slug: string;
  title: string;
  theme: 'paper-collage' | 'saas-25d' | 'dark-ide';
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  totalDurationSec: number;
  audioFile: string;
  sourceNote?: string;
  chapters: ChapterDef[];
  lines: TimelineLine[];
}
