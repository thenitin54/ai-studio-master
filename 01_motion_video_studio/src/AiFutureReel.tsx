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

interface PhraseCaption {
  startMs: number;
  endMs: number;
  words: string[];
  highlightIdx?: number;
}

// Duration: 35.00 seconds = 1050 frames @ 30fps (speech.mp3 is 33.744s + 1.25s outro hold)
const TOTAL_FRAMES = 1050;

// Exact cue boundaries locked to ffmpeg silencedetect on user's speech.mp3
const S1_END = 238; // 7.93s
const S2_VID_IN = 334; // 11.13s ("बल्कि वीडियो बना सकता है")
const S2_PHOTO_IN = 394; // 13.13s ("फोटो एडिट कर सकता है")
const S2_WORK_IN = 452; // 15.07s ("और तुम्हारे कई काम")
const S2_END = 536; // 17.87s
const S3_EXPERT_IN = 636; // 21.20s ("कोई एक्सपर्ट होने की ज़रूरत नहीं")
const S3_TIP_IN = 742; // 24.73s ("बस सही तरीके से...")
const S3_END = 846; // 28.20s

// Exact Hindi phrase captions synced to speech.mp3 pauses
const CAPTIONS: PhraseCaption[] = [
  { startMs: 0, endMs: 1200, words: ['एक', 'बात', 'बताओ,'] },
  { startMs: 1320, endMs: 4200, words: ['क्या', 'तुमने', 'कभी', 'सोचा', 'है'] },
  { startMs: 4200, endMs: 7750, words: ['AI', 'हमारी', 'जिंदगी', 'कितनी', 'बदलने', 'वाला', 'है?'] },
  { startMs: 8100, endMs: 11050, words: ['आज', 'AI', 'सिर्फ', 'जवाब', 'नहीं', 'देता,'] },
  { startMs: 11180, endMs: 13080, words: ['वीडियो', 'बना', 'सकता', 'है,'] },
  { startMs: 13180, endMs: 14950, words: ['फोटो', 'एडिट', 'कर', 'सकता', 'है,'] },
  { startMs: 15100, endMs: 17750, words: ['और', 'तुम्हारे', 'कई', 'काम', 'कर', 'सकता', 'है।'] },
  { startMs: 18100, endMs: 20950, words: ['सबसे', 'मज़ेदार', 'बात', 'पता', 'है', 'क्या?'] },
  { startMs: 21200, endMs: 24500, words: ['कोई', 'एक्सपर्ट', 'होना', 'ज़रूरी', 'नहीं!'] },
  { startMs: 24750, endMs: 28100, words: ['बस', 'सही', 'तरीके', 'से', 'इस्तेमाल', 'आना', 'चाहिए।'] },
  { startMs: 28450, endMs: 31100, words: ['तो', 'सोचो,', 'अगले', '5', 'साल', 'में'] },
  { startMs: 31100, endMs: 34400, words: ['टेक्नोलॉजी', 'कहाँ', 'पहुँचने', 'वाली', 'है?'] },
];

function formatTimecode(frame: number, fps: number): string {
  const s = Math.floor(frame / fps);
  return `00:${String(s).padStart(2, '0')}`;
}

function sceneOpacity(frame: number, start: number, end: number, fadeFrames = 13): number {
  const fadeIn =
    start === 0
      ? 1
      : interpolate(frame, [start, start + fadeFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
  const fadeOut =
    end >= TOTAL_FRAMES
      ? 1
      : interpolate(frame, [end - fadeFrames, end], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });
  return fadeIn * fadeOut;
}

const SoundDesignLayer: React.FC = () => (
  <>
    {/* User's original voiceover from Google Drive (crystal clear front & center) */}
    <Audio src={staticFile('audio/user_ai_speech.mp3')} volume={1} />
    {/* Subtle modern ambient synth bed underneath */}
    <Audio src={staticFile('audio/bg_bed_35s.mp3')} volume={0.17} />

    {/* Scene 1 Hook */}
    <Sequence from={3} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={42} durationInFrames={28}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.2} />
    </Sequence>

    {/* Scene 2 transition + 3 superpower photo card pops */}
    <Sequence from={232} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.3} />
    </Sequence>
    <Sequence from={S2_VID_IN} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.28} />
    </Sequence>
    <Sequence from={S2_PHOTO_IN} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.28} />
    </Sequence>
    <Sequence from={S2_WORK_IN} durationInFrames={15}>
      <Audio src={staticFile('audio/sfx_pop.wav')} volume={0.28} />
    </Sequence>

    {/* Scene 3 transition + creator reveal + checklist ticks */}
    <Sequence from={530} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.3} />
    </Sequence>
    <Sequence from={S3_EXPERT_IN} durationInFrames={28}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.22} />
    </Sequence>
    <Sequence from={S3_TIP_IN} durationInFrames={8}>
      <Audio src={staticFile('audio/sfx_tick.wav')} volume={0.26} />
    </Sequence>
    <Sequence from={S3_TIP_IN + 18} durationInFrames={8}>
      <Audio src={staticFile('audio/sfx_tick.wav')} volume={0.26} />
    </Sequence>

    {/* Scene 4 transition + 5-year horizon reveal chime */}
    <Sequence from={840} durationInFrames={18}>
      <Audio src={staticFile('audio/sfx_whoosh.wav')} volume={0.32} />
    </Sequence>
    <Sequence from={868} durationInFrames={32}>
      <Audio src={staticFile('audio/sfx_chime.wav')} volume={0.26} />
    </Sequence>
  </>
);

const GlowingCirclePhoto: React.FC<{
  src: string;
  size: number;
  ring: string;
  frame: number;
  fps: number;
  startFrame?: number;
  objectPosition?: string;
  active?: boolean;
}> = ({
  src,
  size,
  ring,
  frame,
  fps,
  startFrame = 0,
  objectPosition = 'center center',
  active = false,
}) => {
  const pop = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.8 },
  });
  const zoom = 1.0 + Math.sin((frame - startFrame) * 0.03) * 0.04 + 0.04;
  const floatY = Math.sin(frame * 0.06 + startFrame * 0.1) * 4;

  return (
    <div
      className="relative shrink-0 rounded-full p-[4.5px]"
      style={{
        width: size,
        height: size,
        transform: `translate3d(0, ${floatY}px, 0) scale(${interpolate(pop, [0, 1], [0.72, 1])})`,
        background: `conic-gradient(from ${frame * 1.6}deg, ${ring}, rgba(255,255,255,0.2), ${ring})`,
        boxShadow: active ? `0 0 42px ${ring}` : '0 14px 34px rgba(0,0,0,0.5)',
      }}
    >
      <div className="h-full w-full overflow-hidden rounded-full bg-[#09101a]">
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
      </div>
    </div>
  );
};

const PhotoBox: React.FC<{
  src: string;
  width: number | string;
  height: number;
  borderColor: string;
  frame: number;
  startFrame?: number;
  label?: string;
}> = ({ src, width, height, borderColor, frame, startFrame = 0, label }) => {
  const zoom = interpolate(frame - startFrame, [0, 260], [1.0, 1.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-2xl border bg-[#09101a]"
      style={{
        width,
        height,
        borderColor,
        boxShadow: '0 16px 38px rgba(0, 0, 0, 0.48)',
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${zoom})`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, transparent 56%, rgba(5, 8, 14, 0.72) 100%)',
        }}
      />
      {label ? (
        <div className="absolute bottom-2.5 left-3 rounded-full bg-black/55 px-3 py-0.5 text-[20px] font-semibold text-white backdrop-blur-sm">
          {label}
        </div>
      ) : null}
    </div>
  );
};

const AmbientBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const shiftA = interpolate(frame, [0, TOTAL_FRAMES], [-8, 10]);
  const shiftB = interpolate(frame, [0, TOTAL_FRAMES], [9, -9]);

  return (
    <AbsoluteFill className="overflow-hidden bg-[#05080f]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(960px 840px at 16% 14%, rgba(56, 189, 248, 0.24), transparent 62%), radial-gradient(900px 820px at 84% 82%, rgba(251, 191, 36, 0.18), transparent 62%), linear-gradient(175deg, #05080f 0%, #0b1424 52%, #060a12 100%)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 700,
          height: 700,
          top: -210,
          left: `${-12 + shiftA}%`,
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, transparent 70%)',
          filter: 'blur(92px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 680,
          height: 680,
          bottom: -220,
          right: `${-14 + shiftB}%`,
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.2) 0%, transparent 70%)',
          filter: 'blur(96px)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 42%, rgba(2, 4, 9, 0.66) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const TopicPill: React.FC<{ label: string; colorClass: string }> = ({ label, colorClass }) => (
  <div
    className={`mb-5 inline-flex items-center gap-3 rounded-full border px-6 py-2 text-[26px] font-semibold tracking-wide ${colorClass}`}
  >
    <span className="h-3 w-3 rounded-full bg-current" />
    <span>{label}</span>
  </div>
);

const Scene1Hook: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, 0, S1_END);
  if (op <= 0.01) return null;

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 125, mass: 0.9 },
  });

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [36, 0])}px, 0)`,
      }}
    >
      <TopicPill
        label="AI भविष्य · एक जरूरी सवाल"
        colorClass="border-cyan-400/45 bg-cyan-400/14 text-cyan-200"
      />

      <div className="my-5">
        <GlowingCirclePhoto
          src="images/ai_reel/hook.jpg"
          size={360}
          ring="rgba(56, 189, 248, 0.9)"
          frame={frame}
          fps={fps}
          startFrame={1}
          active
        />
      </div>

      <h1 className="mt-5 text-[82px] font-bold leading-[1.16] tracking-tight text-white">
        AI हमारी <span className="text-amber-300">जिंदगी</span>
      </h1>
      <div className="text-[74px] font-bold leading-[1.2] text-cyan-300">
        कितनी बदलने वाला है?
      </div>

      <div className="glass-panel mt-9 flex items-center gap-5 rounded-full px-8 py-4 text-[29px] font-semibold text-slate-100">
        <GlowingCirclePhoto
          src="images/ai_reel/video_gen.jpg"
          size={58}
          ring="#38bdf8"
          frame={frame}
          fps={fps}
          startFrame={40}
        />
        <GlowingCirclePhoto
          src="images/ai_reel/photo_edit.jpg"
          size={58}
          ring="#fbbf24"
          frame={frame}
          fps={fps}
          startFrame={55}
        />
        <GlowingCirclePhoto
          src="images/ai_reel/smart_work.jpg"
          size={58}
          ring="#34d399"
          frame={frame}
          fps={fps}
          startFrame={70}
        />
        <span>क्या तुमने कभी सोचा है?</span>
      </div>
    </div>
  );
};

const Scene2Powers: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, S1_END, S2_END);
  if (op <= 0.01) return null;

  const powers = [
    {
      num: '01',
      title: 'वीडियो बनाना',
      sub: 'AI स्क्रिप्ट, विज़ुअल्स और मोशन वीडियो',
      img: 'images/ai_reel/video_gen.jpg',
      label: 'AI वीडियो',
      inFrame: S2_VID_IN,
      glow: 'rgba(56, 189, 248, 0.78)',
    },
    {
      num: '02',
      title: 'फोटो एडिट करना',
      sub: 'प्रो रीटचिंग, बैकग्राउंड और कलर ग्रेडिंग',
      img: 'images/ai_reel/photo_edit.jpg',
      label: 'AI एडिटिंग',
      inFrame: S2_PHOTO_IN,
      glow: 'rgba(251, 191, 36, 0.78)',
    },
    {
      num: '03',
      title: 'स्मार्ट काम करना',
      sub: 'राइटिंग, प्लानिंग और रोज़ के कई काम',
      img: 'images/ai_reel/smart_work.jpg',
      label: 'ऑटोमेशन',
      inFrame: S2_WORK_IN,
      glow: 'rgba(52, 211, 153, 0.78)',
    },
  ];

  return (
    <div className="absolute inset-0 flex flex-col justify-center px-8" style={{ opacity: op }}>
      <div className="text-center">
        <TopicPill
          label="सिर्फ सवालों के जवाब नहीं"
          colorClass="border-amber-400/45 bg-amber-400/14 text-amber-200"
        />
        <h2 className="text-[72px] font-bold leading-[1.2] text-white">
          AI अब ये सब करता है
        </h2>
      </div>

      <div className="mt-9 flex flex-col gap-6">
        {powers.map((item, idx) => {
          const s = spring({
            frame: Math.max(0, frame - item.inFrame + 6),
            fps,
            config: { damping: 14, stiffness: 155, mass: 0.82 },
          });
          const isUnlocked = frame >= item.inFrame - 6;
          const isFocused =
            idx === 0
              ? frame >= S2_VID_IN - 4 && frame < S2_PHOTO_IN - 4
              : idx === 1
                ? frame >= S2_PHOTO_IN - 4 && frame < S2_WORK_IN - 4
                : frame >= S2_WORK_IN - 4;

          return (
            <div
              key={item.num}
              className="glass-panel flex items-center justify-between gap-5 rounded-[30px] p-6"
              style={{
                opacity: isUnlocked ? interpolate(s, [0, 1], [0.55, 1]) : 0.42,
                transform: `translate3d(0, ${isUnlocked ? interpolate(s, [0, 1], [28, 0]) : 16}px, 0) scale(${isFocused ? 1.025 : 0.985})`,
                borderColor: isFocused ? item.glow : 'rgba(255, 255, 255, 0.14)',
                boxShadow: isFocused ? `0 22px 58px ${item.glow.replace('0.78', '0.26')}` : '0 14px 36px rgba(0,0,0,0.38)',
              }}
            >
              <div className="flex flex-1 flex-col pl-2">
                <span className="font-mono text-[22px] font-bold tracking-[0.18em] text-cyan-300">
                  POWER {item.num}
                </span>
                <div className="mt-1.5 text-[42px] font-bold leading-[1.2] text-white">
                  {item.title}
                </div>
                <div className="mt-1.5 text-[26px] leading-[1.35] text-slate-300">
                  {item.sub}
                </div>
              </div>
              <PhotoBox
                src={item.img}
                width={220}
                height={186}
                borderColor={isFocused ? item.glow : 'rgba(255,255,255,0.18)'}
                frame={frame}
                startFrame={item.inFrame}
                label={item.label}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Scene3Easy: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, S2_END, S3_END);
  if (op <= 0.01) return null;

  const enter = spring({
    frame: Math.max(0, frame - S2_END),
    fps,
    config: { damping: 15, stiffness: 130, mass: 0.9 },
  });
  const tipActive = frame >= S3_TIP_IN;
  const expertActive = frame >= S3_EXPERT_IN;

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [32, 0])}px, 0)`,
      }}
    >
      <TopicPill
        label="सबसे मज़ेदार बात!"
        colorClass="border-emerald-400/45 bg-emerald-400/14 text-emerald-200"
      />

      <GlowingCirclePhoto
        src="images/ai_reel/easy_creator.jpg"
        size={310}
        ring={expertActive ? 'rgba(52, 211, 153, 0.92)' : 'rgba(251, 191, 36, 0.85)'}
        frame={frame}
        fps={fps}
        startFrame={S2_END}
        objectPosition="center top"
        active
      />

      <h2 className="mt-7 text-[68px] font-bold leading-[1.2] text-white">
        कोई <span className="text-emerald-300">एक्सपर्ट</span> होना
        <br />
        ज़रूरी नहीं है!
      </h2>

      <div className="mt-8 flex w-full max-w-[900px] flex-col gap-4">
        <div
          className="glass-panel flex items-center justify-between rounded-2xl px-8 py-5 text-left"
          style={{
            borderColor: expertActive ? 'rgba(52, 211, 153, 0.65)' : 'rgba(255,255,255,0.12)',
          }}
        >
          <span className="text-[31px] font-semibold text-white">
            ✓ कोडिंग या डिग्री की कोई शर्त नहीं
          </span>
          <span className="rounded-full bg-emerald-400/20 px-4 py-1 text-[22px] font-bold text-emerald-200">
            EASY
          </span>
        </div>

        <div
          className="glass-panel flex items-center justify-between rounded-2xl px-8 py-5 text-left"
          style={{
            opacity: tipActive ? 1 : 0.55,
            borderColor: tipActive ? 'rgba(251, 191, 36, 0.72)' : 'rgba(255,255,255,0.12)',
            boxShadow: tipActive ? '0 18px 46px rgba(251, 191, 36, 0.18)' : undefined,
          }}
        >
          <span className="text-[31px] font-semibold text-white">
            ✓ बस सही तरीके से इस्तेमाल करना सीखो
          </span>
          <span className="rounded-full bg-amber-400/20 px-4 py-1 text-[22px] font-bold text-amber-200">
            KEY
          </span>
        </div>
      </div>
    </div>
  );
};

const Scene4Future: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const op = sceneOpacity(frame, S3_END, TOTAL_FRAMES);
  if (op <= 0.01) return null;

  const enter = spring({
    frame: Math.max(0, frame - S3_END),
    fps,
    config: { damping: 14, stiffness: 125, mass: 0.9 },
  });
  const yearValue = Math.round(
    interpolate(frame, [S3_END + 10, S3_END + 95], [2026, 2031], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
      style={{
        opacity: op,
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [34, 0])}px, 0)`,
      }}
    >
      <TopicPill
        label="भविष्य की झलक"
        colorClass="border-cyan-400/45 bg-cyan-400/14 text-cyan-200"
      />

      <div className="font-mono text-[118px] font-bold leading-none tracking-tight text-amber-300">
        {yearValue}
      </div>
      <div className="mt-1 text-[34px] font-semibold text-cyan-200">
        अगले 5 साल में टेक्नोलॉजी…
      </div>

      <div className="mt-8 w-full max-w-[900px]">
        <PhotoBox
          src="images/ai_reel/future_2031.jpg"
          width="100%"
          height={430}
          borderColor="rgba(56, 189, 248, 0.72)"
          frame={frame}
          startFrame={S3_END}
          label="2026 → 2031 AI Era"
        />
      </div>

      <h2 className="mt-8 text-[60px] font-bold leading-[1.22] text-white">
        कहाँ पहुँचने वाली है?
      </h2>
      <div className="glass-panel mt-5 rounded-full px-8 py-3.5 text-[28px] font-semibold text-emerald-200">
        अभी सीखना शुरू करो — भविष्य तुम्हारा है!
      </div>
    </div>
  );
};

const KineticPhraseCaptions: React.FC<{ currentMs: number; frame: number; fps: number }> = ({
  currentMs,
  frame,
  fps,
}) => {
  const active = useMemo(() => {
    const exact = CAPTIONS.find((c) => currentMs >= c.startMs - 80 && currentMs <= c.endMs + 140);
    return exact ?? CAPTIONS[CAPTIONS.length - 1];
  }, [currentMs]);

  const span = Math.max(1, active.endMs - active.startMs);
  const wordPos = ((currentMs - active.startMs) / span) * active.words.length;
  const activeIdx = Math.max(0, Math.min(active.words.length - 1, Math.floor(wordPos)));

  const startFrame = Math.floor((active.startMs / 1000) * fps);
  const enter = spring({
    frame: Math.max(0, frame - Math.max(0, startFrame - 2)),
    fps,
    config: { damping: 18, stiffness: 220, mass: 0.65 },
  });

  return (
    <div
      className="glass-panel mx-auto flex w-full max-w-[940px] flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-3xl px-7 py-5"
      style={{
        opacity: interpolate(enter, [0, 1], [0.55, 1]),
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [10, 0])}px, 0)`,
      }}
    >
      {active.words.map((word, idx) => {
        const isCurrent = idx === activeIdx && currentMs >= active.startMs - 60 && currentMs <= active.endMs + 120;
        const isPast = idx < activeIdx;
        return (
          <span
            key={`${active.startMs}-${idx}-${word}`}
            className="inline-block text-[42px] font-bold leading-[1.34]"
            style={{
              color: isCurrent ? '#fbbf24' : isPast ? '#f8fafc' : 'rgba(226, 232, 240, 0.56)',
              transform: `scale(${isCurrent ? 1.09 : 1})`,
              textShadow: isCurrent ? '0 0 24px rgba(251, 191, 36, 0.48)' : 'none',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const AiFutureReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  return (
    <AbsoluteFill
      className="font-sans text-white"
      style={{ fontFamily: "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif" }}
    >
      <AmbientBackdrop frame={frame} />
      <SoundDesignLayer />

      <AbsoluteFill className="flex flex-col justify-between px-8 pb-[132px] pt-[96px]">
        <header className="relative z-20 flex items-center justify-between px-4">
          <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-2.5">
            <span className="h-3 w-3 rounded-full bg-cyan-400" />
            <span className="text-[22px] font-semibold text-slate-100">
              AI FUTURE · हिंदी REEL
            </span>
          </div>
          <div className="font-mono text-[22px] tracking-[0.12em] text-slate-300">
            9:16 · 35s
          </div>
        </header>

        <main className="relative flex-1">
          <Scene1Hook frame={frame} fps={fps} />
          <Scene2Powers frame={frame} fps={fps} />
          <Scene3Easy frame={frame} fps={fps} />
          <Scene4Future frame={frame} fps={fps} />
        </main>

        <footer className="relative z-20 flex flex-col gap-4 px-4">
          <KineticPhraseCaptions currentMs={currentMs} frame={frame} fps={fps} />

          <div className="flex items-center gap-4 px-2">
            <span className="font-mono text-[22px] text-slate-300">
              {formatTimecode(frame, fps)}
            </span>
            <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-emerald-400"
                style={{ width: `${progress * 100}%` }}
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
