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
import type { CaptionsDocument, WordCaption } from './types';

export interface KamalYojanaVerticalProps {
  captions: CaptionsDocument;
  audioSrc: string | null;
}

interface CaptionChunk {
  words: WordCaption[];
  startMs: number;
  endMs: number;
}

const WORDS_PER_CHUNK = 4;

// Exact cue boundaries matched to public/captions.json (hi-IN-MadhurNeural @ +12%)
const SCENE_1_END = 192; // ~6.40s
const SCENE_2_CARD2_IN = 345; // ~11.50s
const SCENE_2_END = 519; // ~17.30s
const SCENE_3_END = 658; // ~21.93s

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
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function sceneOpacity(frame: number, start: number, end: number, fadeFrames = 14): number {
  const fadeIn =
    start === 0
      ? 1
      : interpolate(frame, [start, start + fadeFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
  const fadeOut =
    end >= 900
      ? 1
      : interpolate(frame, [end - fadeFrames, end], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });
  return fadeIn * fadeOut;
}

const VerticalBackdrop: React.FC<{ frame: number; durationInFrames: number }> = ({
  frame,
  durationInFrames,
}) => {
  const driftA = interpolate(frame, [0, durationInFrames], [-6, 8]);
  const driftB = interpolate(frame, [0, durationInFrames], [7, -7]);

  return (
    <AbsoluteFill className="overflow-hidden bg-[#06090e]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(960px 840px at 18% 12%, rgba(245, 158, 11, 0.24), transparent 62%), radial-gradient(920px 860px at 84% 84%, rgba(16, 185, 129, 0.20), transparent 62%), linear-gradient(175deg, #06080d 0%, #0d1320 50%, #070b12 100%)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 680,
          height: 680,
          top: -180,
          left: `${-12 + driftA}%`,
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.24) 0%, transparent 70%)',
          filter: 'blur(90px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 680,
          height: 680,
          bottom: -200,
          right: `${-14 + driftB}%`,
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.20) 0%, transparent 70%)',
          filter: 'blur(96px)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 42%, rgba(3, 5, 10, 0.65) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const PillBadge: React.FC<{ label: string; colorClass: string }> = ({ label, colorClass }) => (
  <div
    className={`mb-6 inline-flex items-center gap-3 rounded-full border px-6 py-2.5 text-[28px] font-semibold tracking-wide ${colorClass}`}
  >
    <span className="h-3 w-3 rounded-full bg-current" />
    <span>{label}</span>
  </div>
);

const HeroVertical: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, 0, SCENE_1_END);
  if (op <= 0.01) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.9 },
  });
  const countProgress = interpolate(frame, [16, 95], [0, 20000], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const amountText = Math.round(countProgress / 100) * 100;

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [38, 0])}px, 0)`,
      }}
    >
      <PillBadge
        label="UP सरकार · दिसंबर 2026"
        colorClass="border-amber-400/45 bg-amber-400/14 text-amber-200"
      />
      <h1 className="text-[96px] font-bold leading-[1.15] tracking-tight text-white">
        CM KAMAL
      </h1>
      <div className="text-[84px] font-bold leading-[1.2] text-amber-300">योजना</div>
      <p className="mt-4 max-w-[880px] text-[36px] font-medium leading-[1.4] text-slate-200">
        मुख्यमंत्री कर्मशील आत्मनिर्भर
        <br />
        महिला लाभ योजना
      </p>

      <div
        className="glass-panel mt-12 flex w-full max-w-[880px] flex-col items-center rounded-[36px] px-10 py-11"
        style={{
          borderColor: 'rgba(251, 191, 36, 0.42)',
          boxShadow: '0 26px 70px rgba(245, 158, 11, 0.16)',
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        }}
      >
        <div className="text-[30px] font-medium text-amber-200">
          कुल सरकारी अनुदान (वापस नहीं करना)
        </div>
        <div className="mt-3 font-sans text-[112px] font-bold leading-none text-amber-300">
          ₹{amountText.toLocaleString('en-IN')}
        </div>

        <div className="mt-9 grid w-full grid-cols-2 gap-5">
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/12 px-5 py-5 text-[30px] font-semibold text-emerald-100">
            <div className="text-[22px] font-medium text-emerald-300">पहली किस्त</div>
            <div className="mt-1 text-[40px] font-bold text-white">₹10,000</div>
          </div>
          <div className="rounded-2xl border border-sky-400/35 bg-sky-400/12 px-5 py-5 text-[30px] font-semibold text-sky-100">
            <div className="text-[22px] font-medium text-sky-300">दूसरी किस्त</div>
            <div className="mt-1 text-[40px] font-bold text-white">₹10,000</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const WhenVertical: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, SCENE_1_END, SCENE_2_END);
  if (op <= 0.01) return null;

  const card1 = spring({
    frame: Math.max(0, frame - SCENE_1_END),
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.9 },
  });
  const card2 = spring({
    frame: Math.max(0, frame - SCENE_2_CARD2_IN + 10),
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.9 },
  });
  const firstFocused = frame < SCENE_2_CARD2_IN;

  return (
    <div
      className="absolute inset-0 flex flex-col justify-center px-10"
      style={{ opacity: op }}
    >
      <div className="text-center">
        <PillBadge
          label="सवाल 1 · किस्त का शेड्यूल"
          colorClass="border-emerald-400/45 bg-emerald-400/14 text-emerald-200"
        />
        <h2 className="text-[76px] font-bold leading-[1.2] text-white">कब पैसा आएगा?</h2>
      </div>

      <div className="mt-10 flex flex-col gap-7">
        {/* Card 1 */}
        <div
          className="glass-panel rounded-[32px] p-9"
          style={{
            transform: `translate3d(0, ${interpolate(card1, [0, 1], [34, 0])}px, 0) scale(${firstFocused ? 1.02 : 0.985})`,
            borderColor: firstFocused ? 'rgba(52, 211, 153, 0.72)' : 'rgba(255, 255, 255, 0.14)',
            boxShadow: firstFocused
              ? '0 22px 60px rgba(16, 185, 129, 0.24)'
              : '0 16px 40px rgba(0, 0, 0, 0.36)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-emerald-400/20 px-5 py-1.5 text-[26px] font-semibold text-emerald-200">
              पहली किस्त · जारी
            </span>
            <span className="text-[52px] font-bold text-emerald-300">₹10,000</span>
          </div>
          <div className="mt-5 text-[54px] font-bold leading-[1.22] text-white">
            22 दिसंबर 2026
          </div>
          <p className="mt-3 text-[30px] leading-[1.45] text-slate-300">
            आवेदन के सत्यापन और मंजूरी के बाद पहली किस्त जारी हो चुकी है।
          </p>
          <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300" />
          </div>
        </div>

        {/* Card 2 */}
        <div
          className="glass-panel rounded-[32px] p-9"
          style={{
            opacity: interpolate(card2, [0, 1], [0.74, 1]),
            transform: `translate3d(0, ${interpolate(card2, [0, 1], [12, 0])}px, 0) scale(${!firstFocused ? 1.02 : 0.985})`,
            borderColor: !firstFocused ? 'rgba(56, 189, 248, 0.72)' : 'rgba(255, 255, 255, 0.14)',
            boxShadow: !firstFocused
              ? '0 22px 60px rgba(56, 189, 248, 0.24)'
              : '0 16px 40px rgba(0, 0, 0, 0.36)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-sky-400/20 px-5 py-1.5 text-[26px] font-semibold text-sky-200">
              दूसरी किस्त · शर्त आधारित
            </span>
            <span className="text-[52px] font-bold text-sky-300">₹10,000</span>
          </div>
          <div className="mt-5 text-[46px] font-bold leading-[1.24] text-white">
            ट्रेनिंग व जांच के बाद
          </div>
          <ul className="mt-4 space-y-2.5 text-[29px] leading-[1.4] text-slate-300">
            <li>• अपना काम / व्यवसाय चुनना</li>
            <li>• फ्री स्किल ट्रेनिंग पूरी करना</li>
            <li>• जिला सत्यापन (तारीख घोषित नहीं)</li>
          </ul>
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-amber-400/30 bg-amber-400/12 px-7 py-4 text-center text-[27px] font-medium leading-[1.4] text-amber-100">
        बोनस: ₹5–10 लाख ब्याज-मुक्त बिज़नेस लोन (अलग से)
      </div>
    </div>
  );
};

const HowVertical: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, SCENE_2_END, SCENE_3_END);
  if (op <= 0.01) return null;

  const steps = [
    {
      num: '01',
      title: 'Aadhaar eKYC',
      subtitle: 'आवेदन व वोटर आईडी सत्यापन',
      accent: 'text-amber-300 border-amber-400/45 bg-amber-400/12',
    },
    {
      num: '02',
      title: 'DBT ट्रांसफर',
      subtitle: 'Direct Benefit Transfer (सीधा भुगतान)',
      accent: 'text-emerald-300 border-emerald-400/45 bg-emerald-400/12',
    },
    {
      num: '03',
      title: 'आपका बैंक खाता',
      subtitle: 'सक्रिय आधार-लिंक्ड निजी खाता',
      accent: 'text-sky-300 border-sky-400/45 bg-sky-400/12',
    },
  ];

  const pulseY = Math.sin(frame * 0.28) * 6;

  return (
    <div
      className="absolute inset-0 flex flex-col justify-center px-10"
      style={{ opacity: op }}
    >
      <div className="text-center">
        <PillBadge
          label="सवाल 2 · भुगतान प्रक्रिया"
          colorClass="border-sky-400/45 bg-sky-400/14 text-sky-200"
        />
        <h2 className="text-[76px] font-bold leading-[1.2] text-white">पैसा कैसे आएगा?</h2>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3">
        {steps.map((step, idx) => {
          const s = spring({
            frame: Math.max(0, frame - SCENE_2_END - idx * 13),
            fps,
            config: { damping: 14, stiffness: 155, mass: 0.85 },
          });
          return (
            <React.Fragment key={step.num}>
              <div
                className="glass-panel flex w-full items-center gap-7 rounded-[30px] px-9 py-8"
                style={{
                  opacity: interpolate(s, [0, 1], [0, 1]),
                  transform: `translate3d(0, ${interpolate(s, [0, 1], [34, 0])}px, 0) scale(${interpolate(s, [0, 1], [0.95, 1])})`,
                }}
              >
                <div
                  className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border font-mono text-[40px] font-bold ${step.accent}`}
                >
                  {step.num}
                </div>
                <div>
                  <div className="text-[44px] font-bold leading-[1.2] text-white">
                    {step.title}
                  </div>
                  <div className="mt-2 text-[29px] leading-[1.35] text-slate-300">
                    {step.subtitle}
                  </div>
                </div>
              </div>

              {idx < steps.length - 1 ? (
                <div
                  className="text-[48px] font-bold leading-none text-emerald-300"
                  style={{ transform: `translateY(${pulseY}px)` }}
                >
                  ↓
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      <div className="mt-9 rounded-2xl border border-emerald-400/35 bg-emerald-400/12 px-8 py-5 text-center text-[29px] font-semibold leading-[1.4] text-emerald-100">
        जरूरी: खाता आपके नाम पर हो, सक्रिय हो और आधार DBT से जुड़ा हो।
      </div>
    </div>
  );
};

const PortalVertical: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, SCENE_3_END, 900);
  if (op <= 0.01) return null;

  const enter = spring({
    frame: Math.max(0, frame - SCENE_3_END),
    fps,
    config: { damping: 15, stiffness: 135, mass: 0.9 },
  });

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [32, 0])}px, 0)`,
      }}
    >
      <PillBadge
        label="पात्रता व आधिकारिक पोर्टल"
        colorClass="border-amber-400/45 bg-amber-400/14 text-amber-200"
      />
      <h2 className="text-[64px] font-bold leading-[1.22] text-white">
        आवेदन और स्टेटस
        <br />
        यहाँ चेक करें
      </h2>

      <div
        className="glass-panel mt-10 w-full rounded-[34px] px-8 py-12"
        style={{
          borderColor: 'rgba(56, 189, 248, 0.6)',
          boxShadow: '0 24px 72px rgba(56, 189, 248, 0.25)',
        }}
      >
        <div className="font-mono text-[68px] font-bold tracking-tight text-sky-300">
          cmkamal.up.gov.in
        </div>
        <div className="mt-5 text-[28px] font-medium leading-[1.4] text-slate-200">
          आवेदन बिल्कुल मुफ्त है · SMS और Application No. से स्टेटस देखें
        </div>
      </div>

      <div className="mt-9 grid w-full grid-cols-2 gap-4 text-[29px] font-semibold text-slate-100">
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] py-5">
          UP स्थायी निवासी
        </div>
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] py-5">
          उम्र 18–60 वर्ष
        </div>
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] py-5">
          वोटर ID / Form-6
        </div>
        <div className="rounded-2xl border border-white/15 bg-white/[0.06] py-5">
          परिवार से 1 महिला
        </div>
      </div>

      <div className="mt-8 w-full rounded-2xl border border-rose-400/45 bg-rose-500/16 px-7 py-5 text-[28px] font-semibold leading-[1.35] text-rose-200">
        सावधान: किसी फर्जी वेबसाइट पर Aadhaar या OTP साझा न करें।
      </div>
    </div>
  );
};

const VerticalHindiCaptions: React.FC<{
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
  const enter = spring({
    frame: Math.max(0, frame - Math.max(0, chunkStartFrame - 3)),
    fps,
    config: { damping: 18, stiffness: 220, mass: 0.65 },
  });

  return (
    <div
      className="glass-panel mx-auto flex w-full max-w-[940px] flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-3xl px-8 py-6"
      style={{
        opacity: interpolate(enter, [0, 1], [0.55, 1]),
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [12, 0])}px, 0)`,
      }}
    >
      {activeChunk.words.map((entry, idx) => {
        const isActive = currentMs >= entry.startMs - 40 && currentMs <= entry.endMs + 80;
        const isPast = currentMs > entry.endMs + 80;
        const wordStartFrame = (entry.startMs / 1000) * fps;
        const pop = isActive
          ? spring({
              frame: Math.max(0, frame - wordStartFrame),
              fps,
              config: { damping: 13, stiffness: 270, mass: 0.5 },
            })
          : 0;

        return (
          <span
            key={`${entry.word}-${idx}-${entry.startMs}`}
            className="inline-block text-[46px] font-bold leading-[1.34]"
            style={{
              color: isActive ? '#fbbf24' : isPast ? '#f8fafc' : 'rgba(226, 232, 240, 0.56)',
              transform: `scale(${isActive ? interpolate(pop, [0, 1], [1, 1.1]) : 1})`,
              textShadow: isActive ? '0 0 26px rgba(251, 191, 36, 0.45)' : 'none',
            }}
          >
            {entry.word}
          </span>
        );
      })}
    </div>
  );
};

export const KamalYojanaVertical: React.FC<KamalYojanaVerticalProps> = ({
  captions,
  audioSrc,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  const chunks = useMemo(() => chunkWords(captions.words), [captions.words]);
  const progressRatio = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  return (
    <AbsoluteFill
      className="font-sans text-white"
      style={{ fontFamily: "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" }}
    >
      <VerticalBackdrop frame={frame} durationInFrames={durationInFrames} />

      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}

      {/* Shorts/Reels UI-safe vertical chrome (top: 96px, bottom: 132px) */}
      <AbsoluteFill className="flex flex-col justify-between px-8 pb-[132px] pt-[96px]">
        <header className="relative z-20 flex items-center justify-between px-4">
          <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-2.5">
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="text-[22px] font-semibold text-slate-100">
              सरकारी योजना अपडेट
            </span>
          </div>
          <div className="font-mono text-[22px] tracking-[0.12em] text-slate-300">
            9:16 · 30s
          </div>
        </header>

        <main className="relative flex-1">
          <HeroVertical frame={frame} fps={fps} />
          <WhenVertical frame={frame} fps={fps} />
          <HowVertical frame={frame} fps={fps} />
          <PortalVertical frame={frame} fps={fps} />
        </main>

        <footer className="relative z-20 flex flex-col gap-5 px-4">
          <VerticalHindiCaptions
            chunks={chunks}
            currentMs={currentMs}
            frame={frame}
            fps={fps}
          />

          <div className="flex items-center gap-4 px-2">
            <span className="font-mono text-[22px] text-slate-300">
              {formatTimecode(frame, fps)}
            </span>
            <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400"
                style={{ width: `${progressRatio * 100}%` }}
              />
            </div>
            <span className="font-mono text-[22px] text-slate-300">
              {formatTimecode(durationInFrames, fps)}
            </span>
          </div>
        </footer>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
