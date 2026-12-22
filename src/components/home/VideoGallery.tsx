"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { VIDEOS } from "@/lib/videos";

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

type Video = (typeof VIDEOS)[number];

function VideoCard({
  video,
  index,
  onOpen,
}: {
  video: Video;
  index: number;
  onOpen: (v: Video) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const handleEnter = () => {
    videoRef.current?.play().catch(() => {});
    setPlaying(true);
  };

  const handleLeave = () => {
    videoRef.current?.pause();
    if (videoRef.current) videoRef.current.currentTime = 0;
    setPlaying(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: EASE_LUXURY }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={() => onOpen(video)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(video);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Play ${video.title} full screen`}
      className="glass-panel group relative aspect-[4/5] w-full cursor-pointer overflow-hidden sm:aspect-[9/16]"
    >
      <video
        ref={videoRef}
        src={video.src}
        poster={video.poster}
        muted
        loop
        playsInline
        preload="none"
        className="h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />

      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="gold-gradient flex h-10 w-10 items-center md:h-16 md:w-16 justify-center rounded-full shadow-lg">
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none" className="translate-x-0.5">
              <path d="M4 2.5L15 9L4 15.5V2.5Z" fill="#0B1114" />
            </svg>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="Open full screen"
        onClick={(e) => {
          e.stopPropagation();
          onOpen(video);
        }}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm transition-colors hover:border-accent-gold"
      >
        <ExpandIcon />
      </button>

      <div className="absolute inset-x-0 bottom-0 p-3 md:p-5">
        <p className="text-base font-medium text-text-primary">{video.title}</p>
        <p className="mt-1 text-xs tracking-wide text-accent-gold">{video.tag}</p>
      </div>
    </motion.div>
  );
}

function ExpandIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
    </svg>
  );
}

function VideoModal({ video, onClose }: { video: Video; onClose: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const goFull = () => {
    const v = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        controls
        autoPlay
        loop
        playsInline
        onClick={(e) => e.stopPropagation()}
        className="max-h-full max-w-full"
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4"
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goFull();
          }}
          aria-label="Fullscreen"
          className="pointer-events-auto flex h-11 items-center gap-2 rounded-full border border-white/30 bg-black/50 px-4 text-sm text-white backdrop-blur-sm"
        >
          <ExpandIcon />
          Full screen
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close video"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-sm"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function VideoGallery() {
  const [active, setActive] = useState<Video | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section className="bg-surface px-4 py-20 sm:px-6 md:py-40">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: EASE_LUXURY }}
          className="mb-12 max-w-2xl px-2 md:mb-16"
        >
          <p className="mb-4 text-sm font-medium tracking-[0.2em] text-accent-gold">
            SEE IT IN ACTION
          </p>
          <h2 className="font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
            Installations That{" "}
            <span className="italic text-accent-gold">Speak for Themselves</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {VIDEOS.map((video, i) => (
            <VideoCard key={video.title} video={video} index={i} onOpen={setActive} />
          ))}
        </div>
      </div>

      {active && <VideoModal video={active} onClose={close} />}
    </section>
  );
}
