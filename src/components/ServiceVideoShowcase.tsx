import { useEffect, useRef, useState } from 'react'
import { Film, Pause, Play } from 'lucide-react'
import type { ServiceDefinition } from '../data/servicesData'
import type { ViewportTier } from '../hooks/useViewportAndMotion'

interface ServiceVideoShowcaseProps {
  service: ServiceDefinition
  tier: ViewportTier
  prefersReducedMotion: boolean
}

/**
 * 3D-framed video container for each dedicated service page.
 * Supports real lazy-loaded muted looping video when `service.video.src` is supplied,
 * and renders a clearly identified replaceable placeholder stage until then.
 */
export function ServiceVideoShowcase({
  service,
  tier,
  prefersReducedMotion,
}: ServiceVideoShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const tiltFrameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const [shouldLoad, setShouldLoad] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window)
  )
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion)

  const effectivePlaying = isPlaying

  useEffect(() => {
    if (shouldLoad) return
    const el = containerRef.current
    if (!el || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '120px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [shouldLoad])

  const handleTogglePlayback = () => {
    const next = !effectivePlaying
    setIsPlaying(next)

    const video = videoRef.current
    if (!video) return
    if (next) {
      void video.play().catch(() => {
        setIsPlaying(false)
      })
    } else {
      video.pause()
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || tier === 'mobile' || e.pointerType === 'touch') return
    const frame = tiltFrameRef.current
    if (!frame) return

    const rect = frame.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5

    const rotateY = nx * 7.5
    const rotateX = -ny * 6.5

    frame.style.transform = `perspective(1300px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
  }

  const handlePointerLeave = () => {
    const frame = tiltFrameRef.current
    if (!frame) return
    frame.style.transform = 'perspective(1300px) rotateX(0deg) rotateY(0deg)'
  }

  const isViolet = service.accent === 'violet'
  const aspectClass =
    service.video.aspectRatio === '16/10' ? 'aspect-[16/10]' : 'aspect-video'

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full"
    >
      {/* Soft ambient depth halo behind the 3D video frame */}
      <div
        aria-hidden="true"
        className={[
          'pointer-events-none absolute -inset-4 rounded-[34px] blur-2xl transition-opacity duration-500',
          isViolet
            ? 'bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.28),rgba(37,99,235,0.08)_55%,transparent_78%)]'
            : 'bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.26),rgba(124,58,237,0.1)_55%,transparent_78%)]',
        ].join(' ')}
      />

      <div
        ref={tiltFrameRef}
        style={{
          transform: 'perspective(1300px) rotateX(0deg) rotateY(0deg)',
          transformStyle: 'preserve-3d',
        }}
        className="group relative overflow-hidden rounded-[26px] border border-white/15 bg-[#0b0b12] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9),0_0_54px_-18px_rgba(124,58,237,0.26)] transition-transform duration-300 ease-out"
      >
        {/* Subtle top edge specular glass reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[26px] ring-1 ring-inset ring-white/10"
        />

        <div className={`relative w-full overflow-hidden bg-[#090910] ${aspectClass}`}>
          {service.video.src && shouldLoad ? (
            <video
              ref={videoRef}
              src={service.video.src}
              poster={service.video.poster ?? undefined}
              autoPlay={!prefersReducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            />
          ) : (
            /* Clearly identified replaceable placeholder for the official 15-16s service reel */
            <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5 sm:p-7">
              {/* Studio ambient light layers */}
              <div
                aria-hidden="true"
                className={[
                  'pointer-events-none absolute inset-0',
                  isViolet
                    ? 'bg-[radial-gradient(ellipse_75%_65%_at_28%_24%,rgba(124,58,237,0.26),transparent_65%),radial-gradient(ellipse_65%_55%_at_78%_76%,rgba(244,114,182,0.14),transparent_68%),radial-gradient(ellipse_60%_50%_at_70%_22%,rgba(59,130,246,0.14),transparent_65%)]'
                    : 'bg-[radial-gradient(ellipse_75%_65%_at_28%_24%,rgba(37,99,235,0.26),transparent_65%),radial-gradient(ellipse_65%_55%_at_78%_76%,rgba(124,58,237,0.18),transparent_68%),radial-gradient(ellipse_60%_50%_at_70%_22%,rgba(244,114,182,0.12),transparent_65%)]',
                ].join(' ')}
              />

              {/* Subtle animated studio sweep when preview playback is active */}
              <div
                aria-hidden="true"
                className={[
                  'pointer-events-none absolute -inset-12 opacity-40 transition-opacity duration-500',
                  effectivePlaying && !prefersReducedMotion
                    ? 'service-reel-sweep'
                    : 'opacity-20',
                ].join(' ')}
              />

              {/* Subtle architectural viewfinder framing */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-2xl border border-white/[0.08]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08] sm:h-40 sm:w-40"
              />

              {/* Top placeholder indicator bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md">
                  <Film className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                  <span>Video Placeholder · {service.video.durationLabel}</span>
                </span>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-zinc-400">
                  {service.video.placeholderSlotPath}
                </span>
              </div>

              {/* Center stage title */}
              <div className="relative z-10 my-auto max-w-md py-4">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-violet-300/90">
                  Official Showcase Slot
                </p>
                <p className="font-display mt-1.5 text-[1.15rem] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[1.4rem]">
                  {service.video.placeholderTitle}
                </p>
                <p className="mt-2 text-[13px] leading-[1.55] text-zinc-300/85 sm:text-[13.5px]">
                  {service.video.placeholderSceneHint}
                </p>
              </div>

              {/* Bottom subtle progress/status cue */}
              <div className="relative z-10 flex items-center justify-between gap-3 pr-12">
                <span className="text-[11px] font-medium tracking-[0.04em] text-zinc-400">
                  Muted loop ready · Drop official MP4 into public/videos/
                </span>
              </div>
            </div>
          )}

          {/* Subtle play/pause control */}
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-pressed={effectivePlaying}
            aria-label={effectivePlaying ? 'Pause showcase preview' : 'Play showcase preview'}
            className="glass-surface-dark absolute bottom-4 right-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-[transform,background-color,border-color] duration-200 hover:scale-105 hover:border-white/35 hover:bg-white/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {effectivePlaying ? (
              <Pause className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
