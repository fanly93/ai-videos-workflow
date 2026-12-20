import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {TornPaperCard} from './TornPaperCard';
import {CardVariant, PAPER_TOKENS} from './tokens';

/** Dark charcoal ribbon banner (e.g. "每一步都按标准执行") */
export const RibbonBanner: React.FC<{
  text: string;
  enterFrame?: number;
  rotateDeg?: number;
  style?: React.CSSProperties;
}> = ({text, enterFrame = 0, rotateDeg = -1.2, style}) => (
  <TornPaperCard
    variant="charcoal"
    tape="none"
    rotateDeg={rotateDeg}
    enterFrame={enterFrame}
    padding="12px 34px"
    seed={19}
    style={style}
  >
    <div style={{fontSize: 28, fontWeight: 800, letterSpacing: 1, whiteSpace: 'nowrap'}}>{text}</div>
  </TornPaperCard>
);

/** Tactile kraft manila folder with torn white label strip */
export const FolderProp: React.FC<{
  label: string;
  subtitle?: string;
  color?: string;
  tabColor?: string;
  enterFrame?: number;
  scale?: number;
}> = ({
  label,
  subtitle,
  color = PAPER_TOKENS.accent.folderBody,
  tabColor = PAPER_TOKENS.accent.folderTab,
  enterFrame = 0,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({fps, frame: localFrame, config: {damping: 15, stiffness: 140}});

  return (
    <div
      style={{
        position: 'relative',
        width: 390,
        height: 270,
        transform: `scale(${scale * pop}) rotate(-1.6deg)`,
        opacity: pop,
        filter: 'drop-shadow(0 12px 20px rgba(60, 42, 18, 0.22))',
      }}
    >
      <svg width="390" height="270" viewBox="0 0 390 270">
        <path
          d="M 16 28 Q 16 10 34 10 L 146 10 Q 162 10 172 26 L 184 42 L 364 42 Q 378 42 378 56 L 378 242 Q 378 258 362 258 L 28 258 Q 16 258 16 244 Z"
          fill={tabColor}
        />
        <rect x="16" y="54" width="362" height="204" rx="14" fill={color} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '56%',
          transform: 'translate(-50%, -50%)',
          width: '78%',
          textAlign: 'center',
        }}
      >
        <TornPaperCard
          variant="paper"
          tape="none"
          padding="14px 24px"
          seed={41}
          enterFrame={enterFrame + 4}
        >
          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              fontFamily: PAPER_TOKENS.monoFamily,
              color: PAPER_TOKENS.ink.primary,
            }}
          >
            {label}
          </div>
          {subtitle && (
            <div style={{fontSize: 20, marginTop: 4, color: PAPER_TOKENS.ink.secondary}}>
              {subtitle}
            </div>
          )}
        </TornPaperCard>
      </div>
    </div>
  );
};

/** 3-Step numbered pill tabs (① ... ② ... ③ ...) */
export const StepPillRow: React.FC<{
  steps: {num: number; label: string; color?: string}[];
  activeIndex: number;
  enterFrame?: number;
}> = ({steps, activeIndex, enterFrame = 0}) => {
  return (
    <div style={{display: 'flex', gap: 28, justifyContent: 'center', alignItems: 'center'}}>
      {steps.map((s, idx) => {
        const isActive = idx === activeIndex;
        const badgeColor =
          s.color ??
          (idx === 0 ? '#3B9B8C' : idx === 1 ? '#D3B05C' : '#DF754B');
        return (
          <TornPaperCard
            key={s.num}
            variant="paper"
            tape="none"
            seed={10 + idx}
            enterFrame={enterFrame + idx * 5}
            dimmed={!isActive}
            padding={isActive ? '14px 28px' : '11px 22px'}
            rotateDeg={idx === 0 ? -0.8 : idx === 2 ? 0.7 : 0}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div
                style={{
                  width: isActive ? 40 : 34,
                  height: isActive ? 40 : 34,
                  borderRadius: '50%',
                  backgroundColor: badgeColor,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isActive ? 22 : 19,
                  fontWeight: 800,
                }}
              >
                {s.num}
              </div>
              <div
                style={{
                  fontSize: isActive ? 30 : 25,
                  fontWeight: 800,
                  color: PAPER_TOKENS.ink.primary,
                }}
              >
                {s.label}
              </div>
            </div>
          </TornPaperCard>
        );
      })}
    </div>
  );
};

/** Horizontal workflow cards connected by dashed arrows with green checkmarks */
export const FlowCardsRow: React.FC<{
  items: {
    title: string;
    sub?: string;
    accentColor?: string;
    checked?: boolean;
  }[];
  enterFrame?: number;
  staggerFrames?: number;
}> = ({items, enterFrame = 0, staggerFrames = 10}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        width: '100%',
        padding: '0 64px',
        boxSizing: 'border-box',
      }}
    >
      {items.map((item, idx) => {
        const cardEnter = enterFrame + idx * staggerFrames;
        const arrowVisible = frame >= cardEnter + 6;
        return (
          <React.Fragment key={item.title}>
            <TornPaperCard
              variant="paper"
              tape={idx % 2 === 0 ? 'left' : 'none'}
              rotateDeg={idx % 2 === 0 ? -1.1 : 1.0}
              seed={20 + idx * 7}
              enterFrame={cardEnter}
              checked={item.checked}
              width={290}
              minHeight={210}
              padding="30px 22px"
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 12,
                }}
              >
                {/* Mini folder icon */}
                <svg width="64" height="50" viewBox="0 0 64 50">
                  <path
                    d="M4 10 Q4 4 10 4 L25 4 L31 11 L56 11 Q60 11 60 15 L60 42 Q60 46 56 46 L8 46 Q4 46 4 42 Z"
                    fill={item.accentColor ?? '#C99642'}
                  />
                </svg>
                <div style={{fontSize: 30, fontWeight: 800, color: PAPER_TOKENS.ink.primary}}>
                  {item.title}
                </div>
                {item.sub && (
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 600,
                      color: PAPER_TOKENS.ink.secondary,
                      fontFamily: PAPER_TOKENS.monoFamily,
                    }}
                  >
                    {item.sub}
                  </div>
                )}
              </div>
            </TornPaperCard>
            {idx < items.length - 1 && (
              <svg
                width="44"
                height="24"
                viewBox="0 0 44 24"
                style={{
                  opacity: arrowVisible ? 0.85 : 0,
                  flexShrink: 0,
                }}
              >
                <line
                  x1="2"
                  y1="12"
                  x2="34"
                  y2="12"
                  stroke="#5B5E63"
                  strokeWidth="3.5"
                  strokeDasharray="7 5"
                />
                <polyline
                  points="28,6 37,12 28,18"
                  fill="none"
                  stroke="#5B5E63"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Liquid capacity container (e.g. Context Window limit metaphor) */
export const CapacityTank: React.FC<{
  title: string;
  limitLabel?: string;
  titleEnterFrame?: number;
  fillStartFrame: number;
  fillEndFrame: number;
  maxFill?: number;
  width?: number;
  height?: number;
}> = ({
  title,
  limitLabel = '容量有限',
  titleEnterFrame,
  fillStartFrame,
  fillEndFrame,
  maxFill = 0.86,
  width = 480,
  height = 420,
}) => {
  const frame = useCurrentFrame();
  const fillRatio = interpolate(frame, [fillStartFrame, fillEndFrame], [0.06, maxFill], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const waveShift = Math.sin(frame * 0.12) * 8;
  const fillH = height * fillRatio;

  return (
    <div style={{position: 'relative', width, height: height + 78}}>
      <div style={{position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', zIndex: 10}}>
        <RibbonBanner text={title} enterFrame={titleEnterFrame ?? Math.max(0, fillStartFrame - 15)} rotateDeg={-1.0} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 76,
          width,
          height,
          borderLeft: '5px solid #23262B',
          borderRight: '5px solid #23262B',
          borderBottom: '5px solid #23262B',
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          overflow: 'hidden',
          backgroundColor: 'rgba(220, 212, 196, 0.45)',
        }}
      >
        {/* Rising liquid fill */}
        <div
          style={{
            position: 'absolute',
            left: -10,
            right: -10,
            bottom: 0,
            height: fillH,
            backgroundColor: fillRatio > 0.78 ? 'rgba(221, 115, 72, 0.38)' : 'rgba(59, 155, 140, 0.34)',
            transform: `translateY(${waveShift * 0.25}px)`,
          }}
        />
        {/* Red dashed capacity line */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 46,
            borderTop: `4px dashed ${PAPER_TOKENS.accent.red}`,
          }}
        >
          <span
            style={{
              position: 'absolute',
              right: 14,
              top: -36,
              fontSize: 22,
              fontWeight: 800,
              color: PAPER_TOKENS.accent.red,
            }}
          >
            {limitLabel}
          </span>
        </div>
      </div>
    </div>
  );
};

/** Colored header row of cards (e.g. 4 modules or N tools) */
export const ColoredCardsRow: React.FC<{
  cards: {
    title: string;
    subtitle: string;
    variant: CardVariant;
    icon?: string;
    highlighted?: boolean;
  }[];
  enterFrame?: number;
}> = ({cards, enterFrame = 0}) => (
  <div style={{display: 'flex', gap: 36, justifyContent: 'center', alignItems: 'stretch'}}>
    {cards.map((c, idx) => (
      <TornPaperCard
        key={c.title}
        variant={c.variant}
        tape="left"
        seed={50 + idx * 5}
        rotateDeg={idx % 2 === 0 ? -1.0 : 0.9}
        enterFrame={enterFrame + idx * 8}
        dimmed={c.highlighted === false}
        width={330}
        minHeight={200}
        padding="28px 24px"
        style={{
          transform: c.highlighted ? 'scale(1.06)' : undefined,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 10,
          }}
        >
          {c.icon && <div style={{fontSize: 44, lineHeight: 1}}>{c.icon}</div>}
          <div style={{fontSize: 34, fontWeight: 800}}>{c.title}</div>
          <div style={{fontSize: 21, opacity: 0.92, fontWeight: 600}}>{c.subtitle}</div>
        </div>
      </TornPaperCard>
    ))}
  </div>
);
