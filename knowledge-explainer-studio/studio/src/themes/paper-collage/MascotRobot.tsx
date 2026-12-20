import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type MascotKind = 'ai-robot' | 'user' | 'cloud' | 'orange-bot';
export type MascotMood = 'happy' | 'thinking' | 'surprised' | 'proud' | 'working';

interface MascotRobotProps {
  kind?: MascotKind;
  mood?: MascotMood;
  x: number;
  y?: number;
  scale?: number;
  showPad?: boolean;
  label?: string;
  enterFrame?: number;
}

export const MascotRobot: React.FC<MascotRobotProps> = ({
  kind = 'ai-robot',
  mood = 'happy',
  x,
  y = 755,
  scale = 1,
  showPad = true,
  label,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({
    fps,
    frame: localFrame,
    config: {damping: 14, stiffness: 150},
  });

  // Gentle tactile hover bobbing
  const bob = Math.sin((frame / fps) * 3.4) * 5;
  const starTilt = Math.sin((frame / fps) * 5.2) * 8;
  const blink = frame % 180 > 174 ? 0.15 : 1;

  const renderFace = (cy = 72) => (
    <g>
      {/* Eyes */}
      {mood === 'surprised' ? (
        <>
          <circle cx="56" cy={cy} r="7.5" fill="#1E232A" />
          <circle cx="84" cy={cy} r="7.5" fill="#1E232A" />
          <circle cx="54" cy={cy - 2} r="2.2" fill="#FFFFFF" />
          <circle cx="82" cy={cy - 2} r="2.2" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="56" cy={cy} rx="6" ry={7 * blink} fill="#1E232A" />
          <ellipse cx="84" cy={cy} rx="6" ry={7 * blink} fill="#1E232A" />
          <circle cx="54.5" cy={cy - 2} r="2" fill="#FFFFFF" opacity={blink} />
          <circle cx="82.5" cy={cy - 2} r="2" fill="#FFFFFF" opacity={blink} />
        </>
      )}
      {/* Rosy cheeks */}
      <ellipse cx="43" cy={cy + 9} rx="6.5" ry="4" fill="#F29B9B" opacity={0.75} />
      <ellipse cx="97" cy={cy + 9} rx="6.5" ry="4" fill="#F29B9B" opacity={0.75} />
      {/* Mouth */}
      {mood === 'thinking' ? (
        <line
          x1="64"
          y1={cy + 14}
          x2="76"
          y2={cy + 14}
          stroke="#1E232A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : mood === 'surprised' ? (
        <circle cx="70" cy={cy + 15} r="5.5" fill="#1E232A" />
      ) : (
        <path
          d={`M 62 ${cy + 11} Q 70 ${cy + 20} 78 ${cy + 11}`}
          fill="none"
          stroke="#1E232A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
    </g>
  );

  const renderCharacter = () => {
    if (kind === 'user') {
      return (
        <g>
          {/* Shoulders */}
          <path d="M 32 145 Q 34 106 70 106 Q 106 106 108 145 Z" fill="#2A426E" />
          {/* Head */}
          <circle cx="70" cy="70" r="36" fill="#F7DCC4" />
          {/* Hair */}
          <path d="M 34 65 Q 38 30 70 30 Q 102 30 106 65 Q 92 48 70 48 Q 48 48 34 65 Z" fill="#3B312B" />
          {renderFace(74)}
          {/* Little paper note in hand */}
          <rect x="86" y="102" width="28" height="36" rx="4" fill="#F6F2E8" transform="rotate(10 100 120)" />
          <line x1="92" y1="114" x2="108" y2="116" stroke="#C99654" strokeWidth="3" />
          <line x1="91" y1="123" x2="105" y2="125" stroke="#C99654" strokeWidth="3" />
        </g>
      );
    }

    if (kind === 'cloud') {
      return (
        <g>
          <path
            d="M 42 132 C 20 132 14 106 28 92 C 28 66 50 50 72 52 C 94 50 114 68 112 92 C 128 106 120 132 98 132 Z"
            fill="#6CA5D4"
          />
          {renderFace(94)}
        </g>
      );
    }

    if (kind === 'orange-bot') {
      return (
        <g>
          <rect x="52" y="26" width="36" height="16" rx="4" fill="#D5A645" />
          <circle cx="70" cy="94" r="46" fill="#DE7247" />
          <circle cx="70" cy="94" r="30" fill="#F6F2E8" />
          {renderFace(90)}
        </g>
      );
    }

    // Default: cute teal AI Robot matching reference_videos
    return (
      <g>
        {/* Antenna stem + star */}
        <g transform={`rotate(${starTilt} 70 42)`}>
          <line
            x1="70"
            y1="44"
            x2="70"
            y2="20"
            stroke="#59857E"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <polygon
            points="70,4 74,14 85,15 76,22 79,32 70,26 61,32 64,22 55,15 66,14"
            fill="#E3B146"
          />
        </g>
        {/* Side arms */}
        <rect x="16" y="76" width="20" height="44" rx="10" fill="#2A7A73" />
        <rect x="104" y="76" width="20" height="44" rx="10" fill="#2A7A73" />
        {/* Main rounded body */}
        <rect x="30" y="42" width="80" height="106" rx="34" fill="#3B9389" />
        {/* White face visor */}
        <rect x="42" y="56" width="56" height="42" rx="18" fill="#F7F5EF" />
        {renderFace(74)}
        {/* Yellow chest AI badge */}
        <rect x="53" y="109" width="34" height="24" rx="6" fill="#E3B146" />
        <text
          x="70"
          y="126"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#1E232A"
        >
          AI
        </text>
      </g>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale * pop})`,
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      <div style={{position: 'relative', width: 150, height: 175}}>
        {/* Dashed elliptical ground pad */}
        {showPad && (
          <svg
            width="160"
            height="46"
            viewBox="0 0 160 46"
            style={{
              position: 'absolute',
              left: -5,
              bottom: -6,
              opacity: 0.92,
            }}
          >
            <ellipse
              cx="80"
              cy="24"
              rx="68"
              ry="16"
              fill="#7A7C6A"
              stroke="#C9B28B"
              strokeWidth="3"
            />
            <ellipse
              cx="80"
              cy="23"
              rx="58"
              ry="12"
              fill="none"
              stroke="#F4EFE4"
              strokeWidth="2.5"
              strokeDasharray="10 8"
            />
          </svg>
        )}

        {/* Character SVG */}
        <svg
          width="140"
          height="156"
          viewBox="0 0 140 156"
          style={{
            position: 'absolute',
            left: 5,
            top: bob,
            filter: 'drop-shadow(0 8px 12px rgba(45, 32, 16, 0.20))',
          }}
        >
          {renderCharacter()}
        </svg>

        {label && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -44,
              transform: 'translateX(-50%)',
              backgroundColor: '#F6F2E8',
              color: '#1E232A',
              padding: '5px 16px',
              fontSize: 20,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              boxShadow: '0 3px 8px rgba(45, 32, 16, 0.16)',
            }}
          >
            {label}
          </div>
        )}
      </div>
    </div>
  );
};
