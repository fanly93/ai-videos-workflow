import React, {useMemo} from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {PAPER_TOKENS} from './tokens';

interface PaperCanvasProps {
  /** Active chapter index to smoothly tint the sky paper */
  chapterIndex: number;
  /** Optional smooth transition progress 0..1 from prevChapterIndex to chapterIndex */
  prevChapterIndex?: number;
  transitionProgress?: number;
  /** Show dashed white road line across the brown ground strip */
  showRoad?: boolean;
  /** Optional subtle citation footer in bottom-left */
  sourceNote?: string;
  children?: React.ReactNode;
}

const buildTornGroundPath = (): string => {
  const w = 1920;
  const h = PAPER_TOKENS.groundHeight;
  const segments = 64;
  const pts: string[] = [];
  for (let i = 0; i <= segments; i++) {
    const x = (i / segments) * w;
    // Subtle hand-torn irregularity along top horizon
    const jitter =
      Math.sin(i * 1.9) * 3.8 +
      Math.cos(i * 4.3) * 2.4 +
      Math.sin(i * 9.1) * 1.3;
    const y = 12 + jitter;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  pts.push(`${w},${h}`);
  pts.push(`0,${h}`);
  return pts.join(' ');
};

export const PaperCanvas: React.FC<PaperCanvasProps> = ({
  chapterIndex,
  prevChapterIndex,
  transitionProgress = 1,
  showRoad = false,
  sourceNote,
  children,
}) => {
  const tones = PAPER_TOKENS.skyTones;
  const curColor = tones[chapterIndex % tones.length];
  const prevColor =
    prevChapterIndex !== undefined
      ? tones[prevChapterIndex % tones.length]
      : curColor;
  const skyColor =
    prevColor === curColor
      ? curColor
      : interpolateColors(transitionProgress, [0, 1], [prevColor, curColor]);

  const groundPoints = useMemo(() => buildTornGroundPath(), []);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: skyColor,
        fontFamily: PAPER_TOKENS.fontFamily,
        overflow: 'hidden',
      }}
    >
      {/* Subtle warm radial vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.22) 0%, rgba(160,145,125,0.12) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Tactile paper grain overlay */}
      <svg
        width="1920"
        height="1080"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.055,
          pointerEvents: 'none',
          mixBlendMode: 'multiply',
        }}
      >
        <filter id="paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1920" height="1080" filter="url(#paper-grain)" />
      </svg>

      {/* Bottom hand-torn kraft ground strip */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: PAPER_TOKENS.groundHeight,
          pointerEvents: 'none',
        }}
      >
        <svg
          width="1920"
          height={PAPER_TOKENS.groundHeight}
          viewBox={`0 0 1920 ${PAPER_TOKENS.groundHeight}`}
          style={{display: 'block'}}
        >
          <defs>
            <filter id="ground-shadow" x="-5%" y="-15%" width="110%" height="130%">
              <feDropShadow
                dx="0"
                dy="-3"
                stdDeviation="4"
                floodColor="#4A3219"
                floodOpacity="0.14"
              />
            </filter>
          </defs>
          <polygon
            points={groundPoints}
            fill={PAPER_TOKENS.ground.fill}
            filter="url(#ground-shadow)"
          />
          {showRoad && (
            <line
              x1="0"
              y1="66"
              x2="1920"
              y2="66"
              stroke={PAPER_TOKENS.ground.roadDash}
              strokeWidth="10"
              strokeDasharray="36 32"
              opacity={0.78}
            />
          )}
        </svg>
      </div>

      {/* Main stage children */}
      {children}

      {/* Optional source / disclaimer footnote */}
      {sourceNote && (
        <div
          style={{
            position: 'absolute',
            left: 28,
            bottom: 14,
            fontSize: 16,
            fontWeight: 500,
            color: 'rgba(255, 250, 240, 0.78)',
            letterSpacing: 0.3,
          }}
        >
          {sourceNote}
        </div>
      )}
    </AbsoluteFill>
  );
};
