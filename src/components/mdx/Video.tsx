"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A short looping clip (prototype, motion study, screen recording), in a fixed aspect-ratio box like <Img>.
 * Plays muted on a loop only while it's on screen, never autoplays with reduced motion, and has a pause/play button
 * (anything moving for more than five seconds needs one). With no `src` it shows the labelled placeholder slot.
 * Protected studies keep their clips in private/work/<slug>/ and reference them as /media/work/<slug>/<file>.
 */
export function Video({ src, label, alt, aspect = "16 / 9", poster }: {
  src?: string; label?: string; /** What the clip shows, for screen readers. */ alt?: string; aspect?: string; poster?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // stays on its first frame until played
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !v.dataset.userPaused) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  if (!src) {
    return (
      <div className="image-slot image-slot--surface cs-video" style={{ aspectRatio: aspect }} data-picture-slot="">
        {label && <span className="image-slot__label">{label}</span>}
      </div>
    );
  }

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    // Paused by the viewer: stays paused when scrolled away and back.
    if (v.paused) { delete v.dataset.userPaused; v.play().catch(() => {}); }
    else { v.dataset.userPaused = "true"; v.pause(); }
  };

  return (
    <div className="cs-video" style={{ aspectRatio: aspect }}>
      <video
        ref={video} src={src} poster={poster} muted loop playsInline preload="metadata"
        aria-label={alt ?? label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      />
      <button type="button" className="cs-video__toggle" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}
        data-paused={!playing || undefined}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l10.5-6.5z" />}
        </svg>
      </button>
    </div>
  );
}
