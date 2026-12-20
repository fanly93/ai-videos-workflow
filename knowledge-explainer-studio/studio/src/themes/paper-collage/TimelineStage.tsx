import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {TimelineLine, TimelineManifest} from '../../types';
import {PaperCanvas} from './PaperCanvas';
import {TopChapterBar} from './TopChapterBar';
import {TornSubtitleBar} from './TornSubtitleBar';

interface PaperTimelineStageProps {
  manifest: TimelineManifest;
  showRoad?: boolean;
  renderScene: (ctx: {
    frame: number;
    chapterIndex: number;
    chapterId: string;
    activeLine: TimelineLine | null;
    lineIndex: number;
  }) => React.ReactNode;
}

export const PaperTimelineStage: React.FC<PaperTimelineStageProps> = ({
  manifest,
  showRoad = false,
  renderScene,
}) => {
  const frame = useCurrentFrame();

  // Locate current chapter
  let chapterIndex = manifest.chapters.findIndex(
    (c) => frame >= c.startFrame && frame < c.endFrame,
  );
  if (chapterIndex === -1) {
    chapterIndex = Math.max(0, manifest.chapters.length - 1);
  }
  const activeChapter = manifest.chapters[chapterIndex];
  const prevChapterIndex = Math.max(0, chapterIndex - 1);
  const transitionProgress = interpolate(
    frame,
    [activeChapter.startFrame, activeChapter.startFrame + 18],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  // Locate current subtitle line (hold slightly into inter-sentence pause for readability)
  let lineIndex = manifest.lines.findIndex(
    (l) => frame >= l.startFrame && frame <= l.endFrame + 10,
  );
  if (lineIndex === -1) {
    // Check if we are in a short gap right after a line within the same chapter
    lineIndex = manifest.lines.findIndex(
      (l, i) =>
        frame > l.endFrame &&
        i + 1 < manifest.lines.length &&
        frame < manifest.lines[i + 1].startFrame &&
        manifest.lines[i + 1].chapterId === l.chapterId &&
        frame - l.endFrame < 24,
    );
  }
  const activeLine = lineIndex >= 0 ? manifest.lines[lineIndex] : null;

  return (
    <PaperCanvas
      chapterIndex={activeChapter.paperTone ?? chapterIndex}
      prevChapterIndex={
        manifest.chapters[prevChapterIndex]?.paperTone ?? prevChapterIndex
      }
      transitionProgress={transitionProgress}
      showRoad={showRoad}
      sourceNote={manifest.sourceNote}
    >
      {manifest.audioFile && (
        <Audio src={staticFile(manifest.audioFile)} volume={1} />
      )}

      <TopChapterBar
        chapters={manifest.chapters}
        activeChapterId={activeChapter.id}
      />

      {renderScene({
        frame,
        chapterIndex,
        chapterId: activeChapter.id,
        activeLine,
        lineIndex,
      })}

      <TornSubtitleBar activeLine={activeLine} />
    </PaperCanvas>
  );
};
