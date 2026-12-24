import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Film,
  Layers,
  Pause,
  Play,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { GlassCard } from './components/ui/GlassCard';
import { Hero3D } from './components/ui/Hero3D';
import { MagneticButton } from './components/ui/MagneticButton';
import { ScrollReveal } from './components/ui/ScrollReveal';

const DESIGN_SYSTEM_ITEMS = [
  {
    id: 'glass-card',
    label: '01 / SURFACE',
    title: 'GlassCard',
    summary: 'Frosted backdrop blur, pointer-tracked ambient glow, and compositor-safe 3D tilt.',
    spec: 'backdrop-blur-xl · perspective(1000px)',
    icon: Layers,
  },
  {
    id: 'magnetic-button',
    label: '02 / CONTROL',
    title: 'MagneticButton',
    summary: 'Framer Motion spring magnetic hover button with keyboard focus rings and tap physics.',
    spec: 'stiffness: 260 · damping: 18',
    icon: Zap,
  },
  {
    id: 'scroll-reveal',
    label: '03 / RHYTHM',
    title: 'ScrollReveal',
    summary: 'GSAP ScrollTrigger entrance wrapper with automatic cleanup and reduced-motion safety.',
    spec: 'ScrollTrigger · power3.out',
    icon: Sparkles,
  },
  {
    id: 'hero-3d',
    label: '04 / DEPTH',
    title: 'Hero3D',
    summary: 'Mobile-tuned Three.js wireframe core and particle shell capped at 1.5x DPR with pause control.',
    spec: '380 mobile / 840 desktop pts',
    icon: Cpu,
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    runtime: 'CPU FIRST',
    title: 'Code & Prep Locally',
    detail: 'Edit Remotion compositions, build the Vite web studio, validate JSONL datasets, and generate edge-tts voiceovers at zero GPU cost.',
  },
  {
    step: '02',
    runtime: 'FREE T4 GPU',
    title: 'Burst Render & Train',
    detail: 'Switch Colab to T4 GPU solely for FFmpeg h264_nvenc 1080p rendering or Unsloth 4-bit QLoRA training with Qwen2.5-3B.',
  },
  {
    step: '03',
    runtime: 'GOOGLE DRIVE',
    title: 'Save & Disconnect',
    detail: 'Outputs stream straight to Google Drive. Disconnect and delete the Colab runtime immediately to protect your free quota.',
  },
];

const CLI_SNIPPETS = [
  {
    key: 'web',
    label: '02_animated_web_studio',
    command: 'cd 02_animated_web_studio && npm install && npm run dev',
  },
  {
    key: 'video',
    label: '01_motion_video_studio',
    command: 'cd 01_motion_video_studio && python3 scripts/generate_voiceover.py --lang en',
  },
  {
    key: 'model',
    label: '03_custom_ai_model',
    command: 'cd 03_custom_ai_model && python3 scripts/validate_dataset.py data/sample_train.jsonl',
  },
];

export const App: React.FC = () => {
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeSnippet, setActiveSnippet] = useState('web');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentSnippet = CLI_SNIPPETS.find((s) => s.key === activeSnippet) ?? CLI_SNIPPETS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSnippet.command);
      setCopiedKey(currentSnippet.key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#06080c] text-slate-100">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#06080c]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-base font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-300" />
            AI Studio Master
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
            <a href="#system" className="transition-colors hover:text-white">
              Design System
            </a>
            <a href="#pipeline" className="transition-colors hover:text-white">
              Free Pipeline
            </a>
            <a href="#quickstart" className="transition-colors hover:text-white">
              Quickstart
            </a>
          </nav>

          <MagneticButton
            id="nav-explore-btn"
            href="#system"
            variant="secondary"
            className="px-4 py-2 text-xs"
            strength={0.22}
          >
            Explore UI
          </MagneticButton>
        </div>
      </header>

      <main id="top">
        {/* Hero section with lightweight 3D interactive canvas */}
        <section className="relative flex min-h-[calc(100dvh-69px)] items-center overflow-hidden">
          <div className="absolute inset-0">
            <Hero3D paused={motionPaused} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080c] via-transparent to-[#06080c]/30"
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
            <div className="max-w-2xl">
              <p className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                ₹0 Stack · No Credit Card · Zero Paid APIs
              </p>

              <h1 className="studio-heading font-semibold text-white">
                Ship motion, web, and custom AI from one free studio.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                A production monorepo pairing Remotion 1080p video pipelines, this animated React + Three.js design system, and Unsloth 4-bit QLoRA training on free Colab T4 GPUs.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <MagneticButton id="hero-primary-cta" href="#system" variant="primary">
                  Inspect Components
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
                <MagneticButton id="hero-secondary-cta" href="#quickstart" variant="secondary">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  Run Locally
                </MagneticButton>
              </div>

              {/* Visible WCAG 2.2.2 Pause / Play control for continuous 3D background */}
              <div className="mt-10 flex items-center gap-3">
                <button
                  id="toggle-3d-motion"
                  type="button"
                  onClick={() => setMotionPaused((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 font-mono text-xs text-slate-300 backdrop-blur-md transition-colors hover:border-cyan-300/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  {motionPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Resume 3D backdrop
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause 3D backdrop
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Reusable UI Design System showcase */}
        <section id="system" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <ScrollReveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                  src/components/ui/
                </p>
                <h2 className="section-heading mt-3 font-semibold text-white">
                  Reusable UI Design System
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
                Move your cursor across the glass cards below or press the magnetic buttons. Every primitive honors reduced-motion preferences and targets 60fps on mobile hardware.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {DESIGN_SYSTEM_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.id} delay={idx * 0.07}>
                  <GlassCard className="h-full p-7">
                    <div className="flex h-full flex-col justify-between gap-8">
                      <div>
                        <div className="mb-6 flex items-center justify-between">
                          <span className="font-mono text-[11px] tracking-[0.18em] text-cyan-300">
                            {item.label}
                          </span>
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                          {item.summary}
                        </p>
                      </div>
                      <div className="border-t border-white/10 pt-4 font-mono text-xs text-slate-400">
                        {item.spec}
                      </div>
                    </div>
                  </GlassCard>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* Zero-cost compute workflow */}
        <section id="pipeline" className="border-y border-white/[0.07] bg-white/[0.015]">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <ScrollReveal>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
                Compute Discipline
              </p>
              <h2 className="section-heading mt-3 font-semibold text-white">
                CPU first. Free T4 GPU last.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map((item, idx) => (
                <ScrollReveal key={item.step} delay={idx * 0.09}>
                  <GlassCard maxTilt={4} glowColor="rgba(52, 211, 153, 0.22)" className="h-full p-7">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-slate-400">STEP {item.step}</span>
                      <span className="text-emerald-300">{item.runtime}</span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {item.detail}
                    </p>
                  </GlassCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive CLI Quickstart */}
        <section id="quickstart" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <ScrollReveal>
            <GlassCard maxTilt={3} className="p-6 sm:p-10">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-lg">
                  <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">
                    <Film className="h-4 w-4" aria-hidden="true" />
                    Monorepo Quickstart
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                    Ready for Vercel Hobby &amp; Colab Free
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Pick a workspace module to copy its exact launch command. Zero API keys, zero credit card sign-ups.
                  </p>
                </div>

                <div className="w-full max-w-xl">
                  <div
                    role="tablist"
                    aria-label="Studio modules"
                    className="mb-3 flex flex-wrap gap-2"
                  >
                    {CLI_SNIPPETS.map((snippet) => {
                      const active = snippet.key === activeSnippet;
                      return (
                        <button
                          key={snippet.key}
                          id={`tab-${snippet.key}`}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => setActiveSnippet(snippet.key)}
                          className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                            active
                              ? 'bg-cyan-300 text-[#06080c]'
                              : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {snippet.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#05070b] p-4 font-mono text-xs text-slate-200 sm:text-sm">
                    <code className="overflow-x-auto whitespace-nowrap">
                      {currentSnippet.command}
                    </code>
                    <MagneticButton
                      id="copy-cli-btn"
                      variant="secondary"
                      strength={0.18}
                      onClick={handleCopy}
                      className="shrink-0 px-3 py-1.5 text-xs"
                      aria-label="Copy command"
                    >
                      {copiedKey === currentSnippet.key ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </GlassCard>
          </ScrollReveal>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-xs text-slate-400 sm:flex-row sm:px-8">
          <span>AI Studio Master · Built for ₹0 free cloud execution</span>
          <span className="font-mono">Vite · React · Framer Motion · GSAP · Three.js</span>
        </div>
      </footer>
    </div>
  );
};
