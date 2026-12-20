import React, {useMemo} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CardVariant, PAPER_TOKENS, tornPolygon} from './tokens';

export interface TornPaperCardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  tape?: 'left' | 'right' | 'both' | 'top' | 'none';
  rotateDeg?: number;
  seed?: number;
  enterFrame?: number;
  width?: number | string;
  minHeight?: number;
  padding?: string;
  checked?: boolean;
  badge?: string | number;
  dimmed?: boolean;
  style?: React.CSSProperties;
}

export const TornPaperCard: React.FC<TornPaperCardProps> = ({
  children,
  variant = 'paper',
  tape = 'left',
  rotateDeg = 0,
  seed = 3,
  enterFrame = 0,
  width,
  minHeight,
  padding = '26px 32px',
  checked = false,
  badge,
  dimmed = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localFrame = frame - enterFrame;
  const progress =
    localFrame < 0
      ? 0
      : spring({
          fps,
          frame: localFrame,
          config: {damping: 16, stiffness: 145},
        });

  const clip = useMemo(() => tornPolygon(seed, 0.75), [seed]);
  const palette = PAPER_TOKENS.cards[variant];

  if (localFrame < -2) return null;

  const tapeStyleBase: React.CSSProperties = {
    position: 'absolute',
    width: 78,
    height: 24,
    backgroundColor: PAPER_TOKENS.tape,
    boxShadow: '0 2px 5px rgba(80, 62, 30, 0.14)',
    zIndex: 10,
    pointerEvents: 'none',
  };

  return (
    <div
      style={{
        position: 'relative',
        width,
        opacity: progress * (dimmed ? 0.52 : 1),
        transform: `translateY(${(1 - progress) * 28}px) scale(${0.92 + progress * 0.08}) rotate(${rotateDeg}deg)`,
        ...style,
      }}
    >
      {/* Masking / Washi tape accents */}
      {(tape === 'left' || tape === 'both') && (
        <div
          style={{
            ...tapeStyleBase,
            top: -10,
            left: -14,
            transform: 'rotate(-19deg)',
          }}
        />
      )}
      {(tape === 'right' || tape === 'both') && (
        <div
          style={{
            ...tapeStyleBase,
            top: -8,
            right: -14,
            transform: 'rotate(17deg)',
          }}
        />
      )}
      {tape === 'top' && (
        <div
          style={{
            ...tapeStyleBase,
            top: -12,
            left: '50%',
            transform: 'translateX(-50%) rotate(-3deg)',
          }}
        />
      )}

      {/* Optional top-left numbered circle badge */}
      {badge !== undefined && (
        <div
          style={{
            position: 'absolute',
            top: -18,
            left: -16,
            width: 46,
            height: 46,
            borderRadius: '50%',
            backgroundColor: PAPER_TOKENS.cards.charcoal.bg,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            fontWeight: 800,
            zIndex: 12,
            boxShadow: '0 3px 8px rgba(0,0,0,0.22)',
          }}
        >
          {badge}
        </div>
      )}

      {/* Optional top-right green checkmark */}
      {checked && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 34,
            height: 34,
            borderRadius: '50%',
            backgroundColor: PAPER_TOKENS.accent.green,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 900,
            zIndex: 12,
            boxShadow: '0 2px 6px rgba(45, 95, 62, 0.25)',
          }}
        >
          ✓
        </div>
      )}

      {/* Torn paper body */}
      <div
        style={{
          filter: 'drop-shadow(0 8px 16px rgba(55, 42, 24, 0.14))',
        }}
      >
        <div
          style={{
            backgroundColor: palette.bg,
            color: palette.fg,
            minHeight,
            padding,
            clipPath: clip,
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
