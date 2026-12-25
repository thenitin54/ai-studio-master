import React from 'react';
import { Composition, staticFile } from 'remotion';
import { MotionShowcase } from './Composition';
import { KamalYojanaVideo } from './KamalYojanaVideo';
import { KamalYojanaVertical } from './KamalYojanaVertical';
import { AiFutureReel } from './AiFutureReel';
import defaultCaptions from '../public/captions.json';
import type { CaptionsDocument, MotionShowcaseProps } from './types';

const FPS = 30;
const OUTRO_TAIL_MS = 1200;
const KAMAL_DURATION_FRAMES = 900; // Exact 30.00 seconds @ 30fps
const AI_REEL_DURATION_FRAMES = 1050; // Exact 35.00 seconds @ 30fps (33.74s speech.mp3 + outro)

const defaultProps: MotionShowcaseProps = {
  badge: 'ZERO-COST PIPELINE',
  headline: 'AI Studio Master',
  subheadline: 'Code-driven 1080p motion graphics, animated React interfaces, and 4-bit QLoRA models.',
  channelName: 'AI_STUDIO // 1080P30',
  cards: [
    {
      eyebrow: '01 / VIDEO',
      title: 'Remotion + edge-tts',
      detail: 'Spring-synced kinetic captions with FFmpeg h264_nvenc GPU encoding.',
      metric: '1080p @ 30fps',
    },
    {
      eyebrow: '02 / WEB',
      title: 'React + Three.js',
      detail: 'Framer Motion springs, GSAP ScrollTrigger reveals, and Vercel Hobby deploy.',
      metric: '60fps UI',
    },
    {
      eyebrow: '03 / AI',
      title: 'Unsloth QLoRA',
      detail: 'Qwen2.5-3B fine-tuned on free T4 GPU and exported as q4_k_m GGUF.',
      metric: '₹0.00 / Run',
    },
  ],
  captions: defaultCaptions as CaptionsDocument,
  audioSrc: null,
};

async function loadCaptionsOrDefault(): Promise<CaptionsDocument> {
  try {
    const response = await fetch(staticFile('captions.json'));
    if (response.ok) {
      return (await response.json()) as CaptionsDocument;
    }
  } catch {
    // Fall back cleanly to bundled captions.json during initial studio load.
  }
  return defaultCaptions as CaptionsDocument;
}

async function detectAudioTrack(): Promise<string | null> {
  try {
    const response = await fetch(staticFile('voiceover.mp3'), { method: 'HEAD' });
    return response.ok ? 'voiceover.mp3' : null;
  } catch {
    return null;
  }
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AiFutureReel9x16"
        component={AiFutureReel}
        durationInFrames={AI_REEL_DURATION_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />

      <Composition
        id="KamalYojana30s"
        component={KamalYojanaVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={KAMAL_DURATION_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          captions: defaultCaptions as CaptionsDocument,
          audioSrc: 'voiceover.mp3',
        }}
        calculateMetadata={async ({ props }) => {
          const captions = await loadCaptionsOrDefault();
          const audioSrc = await detectAudioTrack();
          return {
            durationInFrames: KAMAL_DURATION_FRAMES,
            props: {
              ...props,
              captions,
              audioSrc,
            },
          };
        }}
      />

      <Composition
        id="KamalYojanaShorts9x16"
        component={KamalYojanaVertical as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={KAMAL_DURATION_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          captions: defaultCaptions as CaptionsDocument,
          audioSrc: 'voiceover.mp3',
        }}
        calculateMetadata={async ({ props }) => {
          const captions = await loadCaptionsOrDefault();
          const audioSrc = await detectAudioTrack();
          return {
            durationInFrames: KAMAL_DURATION_FRAMES,
            props: {
              ...props,
              captions,
              audioSrc,
            },
          };
        }}
      />

      <Composition
        id="MotionShowcase"
        component={MotionShowcase as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={Math.ceil(((defaultCaptions.durationMs + OUTRO_TAIL_MS) / 1000) * FPS)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={defaultProps as unknown as Record<string, unknown>}
        calculateMetadata={async ({ props }) => {
          const captions = await loadCaptionsOrDefault();
          const audioSrc = await detectAudioTrack();
          const totalMs = Math.max(captions.durationMs, 4000) + OUTRO_TAIL_MS;

          return {
            durationInFrames: Math.ceil((totalMs / 1000) * FPS),
            props: {
              ...props,
              captions,
              audioSrc,
            },
          };
        }}
      />
    </>
  );
};
