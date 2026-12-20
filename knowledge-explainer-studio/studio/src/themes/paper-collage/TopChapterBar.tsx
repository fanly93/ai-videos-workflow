import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ChapterDef} from '../../types';
import {PAPER_TOKENS} from './tokens';

interface TopChapterBarProps {
  chapters: ChapterDef[];
  activeChapterId: string;
}

export const TopChapterBar: React.FC<TopChapterBarProps> = ({
  chapters,
  activeChapterId,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const barIn = spring({
    fps,
    frame,
    config: {damping: 20, stiffness: 140},
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 30,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
        zIndex: 40,
        opacity: barIn,
        transform: `translateY(${(1 - barIn) * -18}px)`,
      }}
    >
      {chapters.map((ch) => {
        const isActive = ch.id === activeChapterId;
        const activeAge = Math.max(0, frame - ch.startFrame);
        const pop = isActive
          ? spring({
              fps,
              frame: activeAge,
              config: {damping: 16, stiffness: 180},
            })
          : 0;

        return (
          <div
            key={ch.id}
            style={{
              padding: '10px 22px',
              backgroundColor: isActive
                ? PAPER_TOKENS.cards.mustard.bg
                : 'rgba(246, 242, 232, 0.86)',
              color: isActive
                ? PAPER_TOKENS.ink.primary
                : PAPER_TOKENS.ink.secondary,
              fontSize: 23,
              fontWeight: isActive ? 700 : 600,
              letterSpacing: 0.4,
              borderRadius: 3,
              boxShadow: isActive
                ? '0 4px 12px rgba(90, 68, 22, 0.20)'
                : '0 2px 6px rgba(45, 35, 20, 0.08)',
              transform: `scale(${1 + pop * 0.04}) translateY(${-pop * 2}px)`,
            }}
          >
            {ch.label}
          </div>
        );
      })}
    </div>
  );
};
