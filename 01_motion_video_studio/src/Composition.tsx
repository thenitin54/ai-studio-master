import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { InfoCardItem, MotionShowcaseProps, WordCaption } from './types';

interface CaptionChunk {
  words: WordCaption[];
  startMs: number;
  endMs: number;
}

const WORDS_PER_CHUNK = 5;

function chunkWords(words: WordCaption[]): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  for (let i = 0; i < words.length; i += WORDS_PER_CHUNK) {
    const slice = words.slice(i, i + WORDS_PER_CHUNK);
    if (slice.length > 0) {
      chunks.push({
        words: slice,
        startMs: slice[0].startMs,
        endMs: slice[slice.length - 1].endMs,
      });
    }
  }
  return chunks;
}

function formatTimecode(frame: number, fps: number): string {
  const totalSeconds = Math.floor(frame / fps);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const frames = frame % fps;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

const AnimatedBackground: React.FC<{ frame: number; durationInFrames: number }> = ({
  frame,
  durationInFrames,
}) => {
  const driftA = interpolate(frame, [0, durationInFrames], [-8, 10]);
  const driftB = interpolate(frame, [0, durationInFrames], [9, -9]);
  const pulse = 0.88 + Math.sin(frame * 0.04) * 0.12;

  return (
    <AbsoluteFill className="overflow-hidden bg-[#07090d]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 760px at 18% 18%, rgba(18, 86, 102, 0.34), transparent 64%), radial-gradient(1080px 720px at 84% 78%, rgba(16, 108, 86, 0.24), transparent 62%), linear-gradient(160deg, #05070b 0%, #0b111b 52%, #070b11 100%)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 780,
          height: 780,
          top: -220,
          left: `${12 + driftA}%`,
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, transparent 70%)',
          filter: 'blur(72px)',
          transform: `scale(${pulse})`,
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 700,
          height: 700,
          bottom: -240,
          right: `${8 + driftB}%`,
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.15) 0%, transparent 70%)',
          filter: 'blur(84px)',
          transform: `scale(${1.06 - (pulse - 0.88)})`,
        }}
      />
      {/* Subtle architectural vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 48%, rgba(2, 4, 8, 0.68) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const GlassInfoCard: React.FC<{
  item: InfoCardItem;
  index: number;
  frame: number;
  fps: number;
  startFrame: number;
}> = ({ item, index, frame, fps, startFrame }) => {
  const entrance = spring({
    frame: frame - startFrame - index * 8,
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.9 },
  });

  const translateY = interpolate(entrance, [0, 1], [54, 0]);
  const scale = interpolate(entrance, [0, 1], [0.94, 1]);
  const opacity = interpolate(entrance, [0, 0.6, 1], [0, 0.85, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const floatOffset = Math.sin(frame * 0.045 + index * 1.4) * 4;

  return (
    <div
      className="glass-panel flex flex-col justify-between rounded-3xl p-8"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY + floatOffset}px, 0) scale(${scale})`,
      }}
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-sm font-medium tracking-[0.2em] text-cyan-300">
            {item.eyebrow}
          </span>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-200">
            {item.metric}
          </span>
        </div>
        <h3 className="mb-3 text-3xl font-semibold tracking-tight text-white">
          {item.title}
        </h3>
        <p className="text-lg leading-relaxed text-slate-300">{item.detail}</p>
      </div>
      <div className="mt-8 h-px w-full bg-gradient-to-r from-cyan-400/50 via-white/15 to-transparent" />
    </div>
  );
};

const KineticCaptionsBar: React.FC<{
  chunks: CaptionChunk[];
  currentMs: number;
  frame: number;
  fps: number;
}> = ({ chunks, currentMs, frame, fps }) => {
  const activeChunk = useMemo(() => {
    const exact = chunks.find(
      (chunk) => currentMs >= chunk.startMs - 140 && currentMs <= chunk.endMs + 280
    );
    if (exact) return exact;
    return chunks.find((chunk) => currentMs < chunk.startMs) ?? chunks[chunks.length - 1];
  }, [chunks, currentMs]);

  if (!activeChunk) return null;

  const chunkStartFrame = Math.floor((activeChunk.startMs / 1000) * fps);
  const chunkEnter = spring({
    frame: Math.max(0, frame - Math.max(0, chunkStartFrame - 4)),
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.7 },
  });

  const barTranslateY = interpolate(chunkEnter, [0, 1], [16, 0]);
  const barOpacity = interpolate(chunkEnter, [0, 1], [0.45, 1]);

  return (
    <div
      className="glass-panel mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl px-10 py-6"
      style={{
        opacity: barOpacity,
        transform: `translate3d(0, ${barTranslateY}px, 0)`,
      }}
    >
      {activeChunk.words.map((entry, idx) => {
        const wordStartFrame = (entry.startMs / 1000) * fps;
        const isActive = currentMs >= entry.startMs - 30 && currentMs <= entry.endMs + 70;
        const isPast = currentMs > entry.endMs + 70;

        const pop = isActive
          ? spring({
              frame: Math.max(0, frame - wordStartFrame),
              fps,
              config: { damping: 12, stiffness: 280, mass: 0.5 },
            })
          : 0;

        const wordScale = isActive ? interpolate(pop, [0, 1], [1, 1.12]) : 1;
        const color = isActive ? '#38bdf8' : isPast ? '#f8fafc' : 'rgba(226, 232, 240, 0.55)';

        return (
          <span
            key={`${entry.word}-${idx}-${entry.startMs}`}
            className="inline-block text-[46px] font-bold leading-tight tracking-tight"
            style={{
              color,
              transform: `scale(${wordScale}) translateY(${isActive ? -3 : 0}px)`,
              textShadow: isActive ? '0 0 28px rgba(56, 189, 248, 0.45)' : 'none',
            }}
          >
            {entry.word}
          </span>
        );
      })}
    </div>
  );
};

export const MotionShowcase: React.FC<MotionShowcaseProps> = ({
  badge,
  headline,
  subheadline,
  channelName,
  cards,
  captions,
  audioSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const chunks = useMemo(() => chunkWords(captions.words), [captions.words]);

  // Smooth transition timeline relative to composition length
  const cardsPhaseStart = Math.floor(durationInFrames * 0.16);
  const outroStart = Math.max(durationInFrames - Math.floor(fps * 1.1), 1);

  const heroEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.95 },
  });

  const heroShiftUp = interpolate(
    frame,
    [cardsPhaseStart - 12, cardsPhaseStart + 18],
    [0, -14],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );

  const globalFadeOut = interpolate(frame, [outroStart, durationInFrames], [1, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const progressRatio = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  return (
    <AbsoluteFill
      className="font-sans text-white"
      style={{ opacity: globalFadeOut }}
    >
      <AnimatedBackground frame={frame} durationInFrames={durationInFrames} />

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}

      <AbsoluteFill className="flex flex-col justify-between px-20 py-14">
        {/* Top broadcast chrome */}
        <header className="flex items-center justify-between">
          <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="font-mono text-sm font-medium tracking-[0.18em] text-slate-200">
              {badge}
            </span>
          </div>
          <div className="font-mono text-sm tracking-[0.16em] text-slate-400">
            {channelName}
          </div>
        </header>

        {/* Center hero + glassmorphism feature cards */}
        <main className="flex flex-1 flex-col justify-center gap-12 py-6">
          <section
            style={{
              opacity: interpolate(heroEnter, [0, 1], [0, 1]),
              transform: `translate3d(0, ${interpolate(heroEnter, [0, 1], [40, 0]) + heroShiftUp}px, 0)`,
            }}
          >
            <h1 className="max-w-5xl text-[84px] font-bold leading-[1.02] tracking-[-0.03em] text-white">
              {headline}
            </h1>
            <p className="mt-5 max-w-3xl text-2xl font-normal leading-relaxed text-slate-300">
              {subheadline}
            </p>
          </section>

          <section className="grid grid-cols-3 gap-7">
            {cards.slice(0, 3).map((item, index) => (
              <GlassInfoCard
                key={item.eyebrow}
                item={item}
                index={index}
                frame={frame}
                fps={fps}
                startFrame={cardsPhaseStart}
              />
            ))}
          </section>
        </main>

        {/* Kinetic word-synced captions + animated progress bar */}
        <footer className="flex flex-col gap-6">
          <KineticCaptionsBar
            chunks={chunks}
            currentMs={currentMs}
            frame={frame}
            fps={fps}
          />

          <div className="flex items-center gap-6">
            <span className="font-mono text-xs tracking-[0.18em] text-slate-400">
              {formatTimecode(frame, fps)}
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400"
                style={{
                  width: `${progressRatio * 100}%`,
                  boxShadow: '0 0 18px rgba(56, 189, 248, 0.55)',
                }}
              />
            </div>
            <span className="font-mono text-xs tracking-[0.18em] text-slate-400">
              {formatTimecode(durationInFrames, fps)}
            </span>
          </div>
        </footer>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
