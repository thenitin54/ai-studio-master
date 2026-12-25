import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { CaptionsDocument, WordCaption } from './types';

export interface KamalYojanaVideoProps {
  captions: CaptionsDocument;
  audioSrc: string | null;
}

interface CaptionChunk {
  words: WordCaption[];
  startMs: number;
  endMs: number;
}

const WORDS_PER_CHUNK = 6;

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

const SoundEffectsTrack: React.FC = () => (
  <>
    {/* Subtle warm ambient explainer bed underneath Hindi narration */}
    <Audio src={staticFile('audio/bg_bed.mp3')} volume={0.18} />

    {/* Scene 1: Hero pop + ₹20,000 chime */}
    <Sequence from={4} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={30} durationInFrames={30}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.22} />
    </Sequence>

    {/* Scene 2 transition + Card 1 pop + Card 1 date chime + Card 2 pop */}
    <Sequence from={186} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.3} />
    </Sequence>
    <Sequence from={196} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={228} durationInFrames={30}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.2} />
    </Sequence>
    <Sequence from={340} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.28} />
    </Sequence>

    {/* Scene 3 transition + 3 step ticks + DBT bank chime */}
    <Sequence from={513} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.3} />
    </Sequence>
    <Sequence from={522} durationInFrames={8}>
      <Audio src={staticFile('audio/sfx_tick.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={536} durationInFrames={8}>
      <Audio src={staticFile('audio/sfx_tick.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={550} durationInFrames={8}>
      <Audio src={staticFile('audio/sfx_tick.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={562} durationInFrames={30}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.2} />
    </Sequence>

    {/* Scene 4 transition + Official portal chime + Caution soft alert */}
    <Sequence from={652} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.3} />
    </Sequence>
    <Sequence from={666} durationInFrames={30}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.24} />
    </Sequence>
    <Sequence from={728} durationInFrames={20}>
      <Audio src={staticFile('audio/sfx_alert.wav')} volume={0.16} />
    </Sequence>
  </>
);

const CircularPhotoBadge: React.FC<{
  src: string;
  size: number;
  ringColor: string;
  frame: number;
  fps: number;
  startFrame?: number;
  objectPosition?: string;
  active?: boolean;
}> = ({
  src,
  size,
  ringColor,
  frame,
  fps,
  startFrame = 0,
  objectPosition = 'center top',
  active = false,
}) => {
  const pop = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.8 },
  });
  const kenBurns = 1.0 + Math.sin((frame - startFrame) * 0.03) * 0.04 + 0.04;
  const floatY = Math.sin(frame * 0.06 + startFrame * 0.1) * 4;

  return (
    <div
      className="relative shrink-0 rounded-full p-[4px]"
      style={{
        width: size,
        height: size,
        transform: `translate3d(0, ${floatY}px, 0) scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
        background: `conic-gradient(from ${frame * 1.4}deg, ${ringColor}, rgba(255,255,255,0.18), ${ringColor})`,
        boxShadow: active ? `0 0 36px ${ringColor}` : `0 12px 32px rgba(0,0,0,0.48)`,
      }}
    >
      <div className="h-full w-full overflow-hidden rounded-full bg-[#0b111b]">
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition,
            transform: `scale(${kenBurns})`,
          }}
        />
      </div>
    </div>
  );
};

const RoundedPhotoBox: React.FC<{
  src: string;
  width: number | string;
  height: number;
  borderColor: string;
  frame: number;
  startFrame?: number;
  label?: string;
  objectPosition?: string;
}> = ({
  src,
  width,
  height,
  borderColor,
  frame,
  startFrame = 0,
  label,
  objectPosition = 'center center',
}) => {
  const zoom = interpolate(frame - startFrame, [0, 320], [1.0, 1.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      className="relative overflow-hidden rounded-2xl border bg-[#0b111b]"
      style={{
        width,
        height,
        borderColor,
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          transform: `scale(${zoom})`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, transparent 58%, rgba(6, 9, 14, 0.72) 100%)',
        }}
      />
      {label ? (
        <div className="absolute bottom-2.5 left-3 rounded-full bg-black/55 px-3 py-1 text-base font-semibold text-white backdrop-blur-sm">
          {label}
        </div>
      ) : null}
    </div>
  );
};

const Backdrop: React.FC<{ frame: number; durationInFrames: number }> = ({
  frame,
  durationInFrames,
}) => {
  const shiftA = interpolate(frame, [0, durationInFrames], [-6, 8]);
  const shiftB = interpolate(frame, [0, durationInFrames], [7, -7]);

  return (
    <AbsoluteFill className="overflow-hidden bg-[#06090e]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1250px 760px at 16% 14%, rgba(245, 158, 11, 0.22), transparent 62%), radial-gradient(1100px 720px at 86% 80%, rgba(16, 185, 129, 0.19), transparent 62%), linear-gradient(160deg, #06080d 0%, #0d1320 52%, #070b12 100%)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 720,
          height: 720,
          top: -220,
          left: `${10 + shiftA}%`,
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.24) 0%, transparent 70%)',
          filter: 'blur(82px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 680,
          height: 680,
          bottom: -240,
          right: `${8 + shiftB}%`,
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.20) 0%, transparent 70%)',
          filter: 'blur(88px)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 46%, rgba(3, 5, 10, 0.66) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const SceneBadge: React.FC<{ label: string; colorClass: string }> = ({ label, colorClass }) => (
  <div
    className={`mb-4 inline-flex items-center gap-2.5 rounded-full border px-5 py-2 text-xl font-semibold tracking-wide ${colorClass}`}
  >
    <span className="h-2.5 w-2.5 rounded-full bg-current" />
    <span>{label}</span>
  </div>
);

const HeroScene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, 0, SCENE_1_END);
  if (op <= 0.01) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120, mass: 0.9 },
  });
  const countProgress = interpolate(frame, [16, 92], [0, 20000], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const amountText = Math.round(countProgress / 100) * 100;

  return (
    <div
      className="absolute inset-0 flex items-center justify-between gap-12 px-16"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [32, 0])}px, 0)`,
      }}
    >
      <div className="flex flex-1 flex-col items-start text-left">
        <SceneBadge
          label="उत्तर प्रदेश सरकार · दिसंबर 2026"
          colorClass="border-amber-400/45 bg-amber-400/12 text-amber-200"
        />
        <h1 className="text-[84px] font-bold leading-[1.16] tracking-tight text-white">
          CM KAMAL योजना
        </h1>
        <p className="mt-2 max-w-3xl text-[34px] font-medium leading-[1.35] text-slate-200">
          मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना
        </p>

        <div
          className="glass-panel mt-8 flex items-center gap-8 rounded-3xl px-10 py-6"
          style={{
            borderColor: 'rgba(251, 191, 36, 0.42)',
            boxShadow: '0 22px 60px rgba(245, 158, 11, 0.14)',
          }}
        >
          <div>
            <div className="text-xl font-medium text-amber-200">
              कुल सरकारी अनुदान (वापस नहीं करना)
            </div>
            <div className="mt-1 font-sans text-[78px] font-bold leading-none text-amber-300">
              ₹{amountText.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="h-20 w-px bg-white/15" />
          <div className="flex flex-col gap-3 text-xl font-semibold text-slate-100">
            <div className="flex items-center gap-3">
              <CircularPhotoBadge
                src="images/grant_phone.jpg"
                size={46}
                ringColor="#34d399"
                frame={frame}
                fps={fps}
                startFrame={20}
              />
              <span>पहली: ₹10,000</span>
            </div>
            <div className="flex items-center gap-3">
              <CircularPhotoBadge
                src="images/skill_training.jpg"
                size={46}
                ringColor="#38bdf8"
                frame={frame}
                fps={fps}
                startFrame={32}
                objectPosition="center center"
              />
              <span>दूसरी: ₹10,000</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right editorial hero circular portrait */}
      <div className="relative flex shrink-0 flex-col items-center">
        <CircularPhotoBadge
          src="images/hero_woman.jpg"
          size={400}
          ringColor="rgba(251, 191, 36, 0.85)"
          frame={frame}
          fps={fps}
          startFrame={2}
          active
        />
        <div className="glass-panel -mt-8 rounded-full px-6 py-2.5 text-xl font-semibold text-emerald-200">
          3 करोड़ महिलाओं के लिए सशक्त पहल
        </div>
      </div>
    </div>
  );
};

const WhenScene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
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
    <div className="absolute inset-0 flex flex-col justify-center px-16" style={{ opacity: op }}>
      <div className="text-center">
        <SceneBadge
          label="सवाल 1 · किस्त का पूरा शेड्यूल"
          colorClass="border-emerald-400/45 bg-emerald-400/12 text-emerald-200"
        />
        <h2 className="text-[68px] font-bold leading-[1.2] text-white">कब पैसा आएगा?</h2>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-9">
        {/* Card 1: 1st Installment + Photo */}
        <div
          className="glass-panel rounded-3xl p-8"
          style={{
            transform: `translate3d(0, ${interpolate(card1, [0, 1], [36, 0])}px, 0) scale(${firstFocused ? 1.02 : 0.985})`,
            borderColor: firstFocused ? 'rgba(52, 211, 153, 0.72)' : 'rgba(255, 255, 255, 0.14)',
            boxShadow: firstFocused
              ? '0 24px 64px rgba(16, 185, 129, 0.24)'
              : '0 18px 44px rgba(0, 0, 0, 0.38)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-emerald-400/20 px-4 py-1 text-xl font-semibold text-emerald-200">
                पहली किस्त · जारी
              </span>
              <div className="mt-3 text-[48px] font-bold leading-none text-emerald-300">
                ₹10,000
              </div>
              <div className="mt-3 text-[40px] font-bold leading-[1.2] text-white">
                22 दिसंबर 2026
              </div>
            </div>
            <RoundedPhotoBox
              src="images/grant_phone.jpg"
              width={195}
              height={165}
              borderColor={firstFocused ? 'rgba(52, 211, 153, 0.75)' : 'rgba(255,255,255,0.18)'}
              frame={frame}
              startFrame={SCENE_1_END}
              label="DBT क्रेडिट"
              objectPosition="center top"
            />
          </div>
          <p className="mt-5 text-[25px] leading-[1.42] text-slate-300">
            आवेदन के सत्यापन और मंजूरी के बाद पहली किस्त जारी की गई है।
          </p>
          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300" />
          </div>
        </div>

        {/* Card 2: 2nd Installment + Photo */}
        <div
          className="glass-panel rounded-3xl p-8"
          style={{
            opacity: interpolate(card2, [0, 1], [0.76, 1]),
            transform: `translate3d(0, ${interpolate(card2, [0, 1], [10, 0])}px, 0) scale(${!firstFocused ? 1.02 : 0.985})`,
            borderColor: !firstFocused ? 'rgba(56, 189, 248, 0.72)' : 'rgba(255, 255, 255, 0.14)',
            boxShadow: !firstFocused
              ? '0 24px 64px rgba(56, 189, 248, 0.24)'
              : '0 18px 44px rgba(0, 0, 0, 0.38)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-sky-400/20 px-4 py-1 text-xl font-semibold text-sky-200">
                दूसरी किस्त · शर्त आधारित
              </span>
              <div className="mt-3 text-[48px] font-bold leading-none text-sky-300">
                ₹10,000
              </div>
              <div className="mt-3 text-[36px] font-bold leading-[1.2] text-white">
                ट्रेनिंग व जांच के बाद
              </div>
            </div>
            <RoundedPhotoBox
              src="images/skill_training.jpg"
              width={195}
              height={165}
              borderColor={!firstFocused ? 'rgba(56, 189, 248, 0.75)' : 'rgba(255,255,255,0.18)'}
              frame={frame}
              startFrame={SCENE_2_CARD2_IN}
              label="फ्री ट्रेनिंग"
              objectPosition="center center"
            />
          </div>
          <ul className="mt-4 space-y-1.5 text-[24px] leading-[1.38] text-slate-300">
            <li>• अपना काम / व्यवसाय चुनना · फ्री स्किल ट्रेनिंग</li>
            <li>• जिला समिति सत्यापन (तारीख अभी घोषित नहीं)</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-8 py-3 text-2xl font-medium text-amber-100">
        बोनस: ₹5 लाख – ₹10 लाख तक का ब्याज-मुक्त बिज़नेस लोन (अलग से, चुकाने योग्य)
      </div>
    </div>
  );
};

const HowScene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, SCENE_2_END, SCENE_3_END);
  if (op <= 0.01) return null;

  const steps = [
    {
      num: '01',
      title: 'Aadhaar eKYC',
      subtitle: 'आवेदन व वोटर आईडी सत्यापन',
      img: 'images/hero_woman.jpg',
      ring: 'rgba(251, 191, 36, 0.85)',
      pos: 'center top',
    },
    {
      num: '02',
      title: 'DBT ट्रांसफर',
      subtitle: 'Direct Benefit Transfer (बिना बिचौलिए)',
      img: 'images/dbt_bank.jpg',
      ring: 'rgba(52, 211, 153, 0.85)',
      pos: 'center center',
    },
    {
      num: '03',
      title: 'आपका बैंक खाता',
      subtitle: 'सक्रिय आधार-लिंक्ड निजी खाता',
      img: 'images/grant_phone.jpg',
      ring: 'rgba(56, 189, 248, 0.85)',
      pos: 'center top',
    },
  ];

  const pulseX = Math.sin(frame * 0.25) * 8;

  return (
    <div className="absolute inset-0 flex flex-col justify-center px-16" style={{ opacity: op }}>
      <div className="text-center">
        <SceneBadge
          label="सवाल 2 · भुगतान की प्रक्रिया"
          colorClass="border-sky-400/45 bg-sky-400/12 text-sky-200"
        />
        <h2 className="text-[68px] font-bold leading-[1.2] text-white">पैसा कैसे आएगा?</h2>
      </div>

      <div className="mt-8 flex items-center justify-between gap-5">
        {steps.map((step, idx) => {
          const s = spring({
            frame: Math.max(0, frame - SCENE_2_END - idx * 14),
            fps,
            config: { damping: 14, stiffness: 150, mass: 0.85 },
          });
          return (
            <React.Fragment key={step.num}>
              <div
                className="glass-panel flex flex-1 flex-col items-center rounded-3xl px-7 py-9 text-center"
                style={{
                  opacity: interpolate(s, [0, 1], [0, 1]),
                  transform: `translate3d(0, ${interpolate(s, [0, 1], [40, 0])}px, 0) scale(${interpolate(s, [0, 1], [0.94, 1])})`,
                }}
              >
                <div className="relative mb-5">
                  <CircularPhotoBadge
                    src={step.img}
                    size={156}
                    ringColor={step.ring}
                    frame={frame}
                    fps={fps}
                    startFrame={SCENE_2_END + idx * 14}
                    objectPosition={step.pos}
                    active={idx === 1}
                  />
                  <div className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0a0f18] font-mono text-lg font-bold text-white shadow-lg">
                    {step.num}
                  </div>
                </div>
                <div className="text-[36px] font-bold leading-[1.22] text-white">
                  {step.title}
                </div>
                <div className="mt-3 text-[24px] leading-[1.4] text-slate-300">
                  {step.subtitle}
                </div>
              </div>

              {idx < steps.length - 1 ? (
                <div
                  className="text-5xl font-bold text-emerald-300"
                  style={{ transform: `translateX(${pulseX}px)` }}
                >
                  →
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      <div className="mx-auto mt-8 rounded-2xl border border-emerald-400/35 bg-emerald-400/12 px-10 py-3.5 text-center text-[26px] font-semibold text-emerald-100">
        जरूरी: बैंक खाता आपके नाम पर हो, सक्रिय हो और आधार DBT से जुड़ा हो।
      </div>
    </div>
  );
};

const PortalScene: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, SCENE_3_END, 900);
  if (op <= 0.01) return null;

  const enter = spring({
    frame: Math.max(0, frame - SCENE_3_END),
    fps,
    config: { damping: 15, stiffness: 135, mass: 0.9 },
  });

  return (
    <div
      className="absolute inset-0 flex items-center justify-between gap-12 px-16"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [32, 0])}px, 0)`,
      }}
    >
      <div className="flex flex-1 flex-col items-start text-left">
        <SceneBadge
          label="पात्रता व आधिकारिक पोर्टल"
          colorClass="border-amber-400/45 bg-amber-400/12 text-amber-200"
        />
        <h2 className="text-[60px] font-bold leading-[1.2] text-white">
          आवेदन और स्टेटस यहां चेक करें
        </h2>

        <div
          className="glass-panel mt-7 w-full rounded-3xl px-10 py-8"
          style={{
            borderColor: 'rgba(56, 189, 248, 0.6)',
            boxShadow: '0 24px 68px rgba(56, 189, 248, 0.24)',
          }}
        >
          <div className="font-mono text-[62px] font-bold tracking-tight text-sky-300">
            cmkamal.up.gov.in
          </div>
          <div className="mt-3 text-[25px] font-medium text-slate-200">
            आवेदन बिल्कुल मुफ्त है · SMS और Application No. से स्टेटस देखें
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 text-[22px] font-medium text-slate-200">
          <span className="rounded-full border border-white/15 bg-white/5 px-5 py-2">
            UP स्थायी निवासी
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-5 py-2">
            उम्र 18–60 वर्ष
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-5 py-2">
            वोटर ID / Form-6
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-5 py-2">
            परिवार से 1 महिला
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-rose-400/45 bg-rose-500/16 px-7 py-3.5 text-[23px] font-semibold text-rose-200">
          सावधान: किसी फर्जी वेबसाइट पर Aadhaar या OTP साझा न करें।
        </div>
      </div>

      {/* Right mobile portal rounded photo frame */}
      <div className="flex shrink-0 flex-col items-center">
        <RoundedPhotoBox
          src="images/portal_mobile.jpg"
          width={390}
          height={420}
          borderColor="rgba(56, 189, 248, 0.65)"
          frame={frame}
          startFrame={SCENE_3_END}
          label="ऑफिशियल पोर्टल · ₹0"
        />
      </div>
    </div>
  );
};

const HindiCaptions: React.FC<{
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
      className="glass-panel mx-auto flex max-w-[1600px] flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl px-10 py-4.5"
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
            className="inline-block text-[38px] font-bold leading-[1.36]"
            style={{
              color: isActive ? '#fbbf24' : isPast ? '#f8fafc' : 'rgba(226, 232, 240, 0.56)',
              transform: `scale(${isActive ? interpolate(pop, [0, 1], [1, 1.09]) : 1})`,
              textShadow: isActive ? '0 0 24px rgba(251, 191, 36, 0.45)' : 'none',
            }}
          >
            {entry.word}
          </span>
        );
      })}
    </div>
  );
};

export const KamalYojanaVideo: React.FC<KamalYojanaVideoProps> = ({ captions, audioSrc }) => {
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
      <Backdrop frame={frame} durationInFrames={durationInFrames} />

      {audioSrc ? <Audio src={staticFile(audioSrc)} volume={1} /> : null}
      <SoundEffectsTrack />

      <AbsoluteFill className="flex flex-col justify-between px-14 py-9">
        <header className="relative z-20 flex items-center justify-between">
          <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="text-lg font-semibold tracking-wide text-slate-100">
              सरकारी योजना अपडेट · UP
            </span>
          </div>
          <div className="font-mono text-lg tracking-[0.14em] text-slate-300">
            CM KAMAL // v2 · 30s EXPLAINER
          </div>
        </header>

        <main className="relative flex-1">
          <HeroScene frame={frame} fps={fps} />
          <WhenScene frame={frame} fps={fps} />
          <HowScene frame={frame} fps={fps} />
          <PortalScene frame={frame} fps={fps} />
        </main>

        <footer className="relative z-20 flex flex-col gap-4">
          <HindiCaptions chunks={chunks} currentMs={currentMs} frame={frame} fps={fps} />

          <div className="flex items-center gap-5 px-2">
            <span className="font-mono text-base text-slate-300">
              {formatTimecode(frame, fps)}
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400"
                style={{ width: `${progressRatio * 100}%` }}
              />
            </div>
            <span className="font-mono text-base text-slate-300">
              {formatTimecode(durationInFrames, fps)}
            </span>
          </div>
        </footer>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
