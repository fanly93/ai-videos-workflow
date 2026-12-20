import React, {useMemo} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {TimelineLine} from '../../types';
import {PAPER_TOKENS, tornPolygon} from './tokens';

interface TornSubtitleBarProps {
  activeLine: TimelineLine | null;
}

export const TornSubtitleBar: React.FC<TornSubtitleBarProps> = ({activeLine}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const clip = useMemo(
    () => tornPolygon(activeLine ? activeLine.id.length * 13 + 7 : 1, 0.65),
    [activeLine?.id],
  );

  if (!activeLine) return null;

  const localFrame = Math.max(0, frame - activeLine.startFrame);
  const enter = spring({
    fps,
    frame: localFrame,
    config: {damping: 20, stiffness: 220},
  });

  const fadeOut = interpolate(
    frame,
    [activeLine.endFrame - 4, activeLine.endFrame + 4],
    [1, 0.92],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 42,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          filter: 'drop-shadow(0 5px 10px rgba(55, 36, 18, 0.22))',
          opacity: enter * fadeOut,
          transform: `translateY(${(1 - enter) * 14}px) scale(${0.96 + enter * 0.04})`,
        }}
      >
        <div
          style={{
            backgroundColor: PAPER_TOKENS.cards.paper.bg,
            color: PAPER_TOKENS.ink.primary,
            padding: '16px 40px',
            fontSize: 40,
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: 0.6,
            clipPath: clip,
            maxWidth: 1580,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {activeLine.text}
        </div>
      </div>
    </div>
  );
};
