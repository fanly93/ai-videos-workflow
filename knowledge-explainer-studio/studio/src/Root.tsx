import React from 'react';
import {Composition} from 'remotion';
import {PROJECT_REGISTRY} from './projects/registry';
import {PaperCanvas, TornPaperCard, MascotRobot, RibbonBanner} from './themes/paper-collage';

const StyleTestCard: React.FC = () => (
  <PaperCanvas chapterIndex={0} sourceNote="knowledge-explainer-studio · Paper Collage Theme">
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        paddingBottom: 140,
      }}
    >
      <RibbonBanner text="Knowledge Studio · 手账剪纸定格风底座已就绪" enterFrame={4} />
      <TornPaperCard width={780} tape="both" enterFrame={12} rotateDeg={-0.8}>
        <div style={{fontSize: 34, fontWeight: 800, textAlign: 'center'}}>
          用 Codex / DeepSeek-Harness 自动生成 1080p60 知识讲解视频
        </div>
      </TornPaperCard>
    </div>
    <MascotRobot x={1560} y={760} mood="happy" enterFrame={8} />
  </PaperCanvas>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ThemePreview"
        component={StyleTestCard}
        durationInFrames={180}
        fps={60}
        width={1920}
        height={1080}
      />
      {PROJECT_REGISTRY.map((entry) => (
        <Composition
          key={entry.id}
          id={entry.id}
          component={entry.component}
          durationInFrames={Math.max(60, entry.manifest.totalFrames)}
          fps={entry.manifest.fps}
          width={entry.manifest.width}
          height={entry.manifest.height}
        />
      ))}
    </>
  );
};
