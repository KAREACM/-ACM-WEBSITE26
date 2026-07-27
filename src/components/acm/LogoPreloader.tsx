import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Volume2, VolumeX } from 'lucide-react';

export const LogoPreloader = ({ onComplete }: { onComplete: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [skipped, setSkipped] = useState(false);
  const [showUnmuteHint, setShowUnmuteHint] = useState(true);

  // ── Fallback safety timer — 20s so the full 17s video always completes ──
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 20000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  // ── Hide the unmute hint after 4 seconds ──
  useEffect(() => {
    const t = setTimeout(() => setShowUnmuteHint(false), 4000);
    return () => clearTimeout(t);
  }, []);

  // ── When metadata/first-frame loads, mark ready to remove poster overlay ──
  const handleCanPlay = useCallback(() => {
    setIsReady(true);
    // Attempt autoplay (muted first for browser compliance)
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        // Autoplay blocked — user will need to interact
      });
    }
  }, []);

  // ── When video naturally ends ──
  const handleEnded = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // ── Unmute / Mute toggle — requires user gesture ──
  const toggleMute = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.muted) {
      vid.muted = false;
      setIsMuted(false);
    } else {
      vid.muted = true;
      setIsMuted(true);
    }
  }, []);

  // ── Skip Intro: seek to 12s and play the last 5s (12→17) ──
  const handleSkip = useCallback(() => {
    if (skipped) return;
    const vid = videoRef.current;
    if (!vid) return;
    setSkipped(true);
    vid.currentTime = 12;
    // Unmute for the final segment so user hears the outro
    vid.muted = false;
    setIsMuted(false);
    vid.play().catch(() => {});
  }, [skipped]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ backgroundColor: '#050505' }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      {/* ── Video Container — Fullscreen & Borderless ── */}
      <div
        className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: '#050505' }}
      >
        {/* Poster / placeholder shown until video canPlay */}
        <AnimatePresence>
          {!isReady && (
            <motion.div
              className="absolute inset-0 z-10 flex items-center justify-center"
              style={{ backgroundColor: '#050505' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Pulsing ACM logo as loading indicator instead of black screen */}
              <motion.img
                src="/assets/images/logo/acm_logo.png"
                alt="Loading..."
                className="w-24 h-24 md:w-32 md:h-32 object-contain"
                animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.05, 0.95] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{ filter: 'drop-shadow(0 0 20px rgba(0,191,255,0.6))' }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* The actual video element */}
        <video
          ref={videoRef}
          src="/intro-video.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onCanPlay={handleCanPlay}
          onEnded={handleEnded}
          className="w-full h-full"
          style={{
            objectFit: 'cover',
            backgroundColor: '#050505',
            /* Ensure no white/black flash on iOS */
            WebkitTransform: 'translateZ(0)',
          }}
        />
      </div>

      {/* ── Unmute Button (top-right) ── */}
      <motion.button
        onClick={toggleMute}
        onTouchEnd={toggleMute}
        className="absolute z-20 flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-black/50 backdrop-blur-md text-white/80 hover:text-white hover:border-cyan-400/50 hover:bg-black/70 transition-all active:scale-95"
        style={{
          top: 'max(env(safe-area-inset-top, 12px), 12px)',
          right: '16px',
          /* Larger touch target for mobile */
          minWidth: '44px',
          minHeight: '44px',
        }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        {/* Animated hint text */}
        <AnimatePresence>
          {showUnmuteHint && isMuted && (
            <motion.span
              className="text-[10px] font-mono font-bold tracking-wider uppercase whitespace-nowrap"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.3 }}
            >
              Tap to unmute
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* ── Skip Intro Button (bottom-center) ── */}
      {!skipped && (
        <motion.button
          onClick={handleSkip}
          className="absolute bottom-12 z-20 px-6 py-2.5 rounded-full border border-white/10 hover:border-cyan-400/40 hover:text-cyan-400 bg-white/5 hover:bg-cyan-500/10 text-xs font-mono font-bold tracking-widest transition-all hover:scale-105 active:scale-95 flex items-center gap-2 text-slate-400"
          style={{
            /* Larger touch target for mobile */
            minHeight: '44px',
            /* Respect safe areas on notched devices */
            marginBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          Skip Intro <ChevronRight size={14} />
        </motion.button>
      )}
    </motion.div>
  );
};
