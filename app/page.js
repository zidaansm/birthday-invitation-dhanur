"use client";

import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
} from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
// CONSTANTS & THEME
// ─────────────────────────────────────────────
const GOLD = "#B8975A";
const GOLD_LIGHT = "#D4AF70";
const EVENT_DATE = new Date("2026-05-31T19:00:00+08:00").getTime();
const GOOGLE_CAL_URL =
  "https://www.google.com/calendar/render?action=TEMPLATE&text=Dhanur%27s+17th+Milestone&dates=20260531T110000Z/20260531T150000Z&details=Sebuah+perayaan+tertutup+di+jantung+Mengwi,+Bali.+Dresscode:+All+Black.&location=JL+Kecubung+no+6+Pemebetan+Kapal+Mengwi,+Badung,+Bali.&sf=true&output=xml";
const MAPS_URL =
  "https://www.google.co.id/maps/place/Jl.+Kecubung+No.6,+Kapal,+Kec.+Mengwi,+Kabupaten+Badung,+Bali+80351/@-8.5714027,115.1789427,16z";

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────
function useCountdown(targetMs) {
  const [t, setT] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) return;
      setT({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetMs]);
  return t;
}

function useMagnet(strength = 0.4) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 20 });
  const sy = useSpring(y, { stiffness: 200, damping: 20 });

  const onMouseMove = useCallback(
    (e) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      x.set((e.clientX - cx) * strength);
      y.set((e.clientY - cy) * strength);
    },
    [strength, x, y]
  );

  const onMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return { ref, sx, sy, onMouseMove, onMouseLeave };
}

// ─────────────────────────────────────────────
// GRAIN TEXTURE OVERLAY
// ─────────────────────────────────────────────
function GrainOverlay() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[200]"
      style={{
        opacity: 0.045,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: "180px 180px",
      }}
    />
  );
}

// ─────────────────────────────────────────────
// PREMIUM CURSOR
// ─────────────────────────────────────────────
function PremiumCursor() {
  const dot = useMotionValue(-20);
  const dotY = useMotionValue(-20);
  const ring = useMotionValue(-20);
  const ringY = useMotionValue(-20);

  const springX = useSpring(ring, { stiffness: 80, damping: 18 });
  const springY = useSpring(ringY, { stiffness: 80, damping: 18 });

  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    const move = (e) => {
      dot.set(e.clientX);
      dotY.set(e.clientY);
      ring.set(e.clientX);
      ringY.set(e.clientY);

      const el = e.target;
      setHovered(!!(el?.closest("button") || el?.closest("a")));
    };
    const down = () => setClicked(true);
    const up = () => setClicked(false);

    window.addEventListener("mousemove", move);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
    };
  }, [dot, dotY, ring, ringY]);

  return (
    <div className="hidden md:block">
      {/* Outer ring */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ x: springX, y: springY }}
      >
        <motion.div
          className="rounded-full border border-white"
          style={{ marginLeft: -20, marginTop: -20 }}
          animate={{
            width: hovered ? 56 : 40,
            height: hovered ? 56 : 40,
            marginLeft: hovered ? -28 : -20,
            marginTop: hovered ? -28 : -20,
            borderColor: hovered ? GOLD : "rgba(255,255,255,0.7)",
            scale: clicked ? 0.85 : 1,
          }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
      </motion.div>

      {/* Inner dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ x: dot, y: dotY }}
      >
        <motion.div
          className="rounded-full"
          style={{
            width: 4,
            height: 4,
            marginLeft: -2,
            marginTop: -2,
            backgroundColor: hovered ? GOLD_LIGHT : "white",
          }}
          animate={{ scale: clicked ? 0.5 : 1 }}
          transition={{ duration: 0.1 }}
        />
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────
// FLOATING PARTICLES
// ─────────────────────────────────────────────
function FloatingParticles() {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    setParticles(
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        size: Math.random() * 2 + 1,
        x: Math.random() * 100,
        y: Math.random() * 100,
        tx: Math.random() * 100,
        ty: Math.random() * 100,
        dur: 30 + Math.random() * 30,
        delay: Math.random() * -30,
        opacity: 0.1 + Math.random() * 0.2,
      }))
    );
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            background: Math.random() > 0.5 ? "#fff" : GOLD,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            x: [`0vw`, `${(p.tx - p.x) * 0.3}vw`, `0vw`],
            y: [`0vh`, `${(p.ty - p.y) * 0.3}vh`, `0vh`],
            opacity: [p.opacity * 0.5, p.opacity, p.opacity * 0.5],
          }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// SCROLL REVEAL
// ─────────────────────────────────────────────
function Reveal({ children, delay = 0, y = 60, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// CLIP TEXT REVEAL (Per line)
// ─────────────────────────────────────────────
function ClipReveal({ text, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "100%" }}
        animate={inView ? { y: "0%" } : {}}
        transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {text}
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAGNETIC BUTTON
// ─────────────────────────────────────────────
function MagneticButton({ children, className = "", href, onClick, gold }) {
  const { ref, sx, sy, onMouseMove, onMouseLeave } = useMagnet(0.35);
  const Tag = href ? "a" : "button";
  const extraProps = href
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { onClick };

  return (
    <Tag
      {...extraProps}
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="cursor-none inline-block"
    >
      <motion.div style={{ x: sx, y: sy }} className={className}>
        {children}
      </motion.div>
    </Tag>
  );
}

// ─────────────────────────────────────────────
// SECTION DIVIDER
// ─────────────────────────────────────────────
function SectionLabel({ num, label }) {
  return (
    <Reveal className="w-full max-w-5xl flex items-center gap-6 mb-16 md:mb-24">
      <span
        className="text-[10px] tracking-[0.5em] uppercase font-light"
        style={{ color: GOLD }}
      >
        {num}
      </span>
      <span className="text-[10px] tracking-[0.5em] text-gray-600 uppercase font-light">
        {label}
      </span>
      <div
        className="flex-grow h-px"
        style={{
          background: `linear-gradient(to right, #1a1a1a, transparent)`,
        }}
      />
    </Reveal>
  );
}

// ─────────────────────────────────────────────
// COUNTDOWN DIGIT BLOCK
// ─────────────────────────────────────────────
function DigitBlock({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-16 md:w-24 h-16 md:h-24 flex items-center justify-center overflow-hidden"
        style={{
          border: `1px solid #1c1c1c`,
          background: "rgba(0,0,0,0.6)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${GOLD}08 0%, transparent 60%)`,
          }}
        />
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-2xl md:text-4xl font-bold tracking-tight tabular-nums relative z-10"
          >
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>

        {/* Corner accents */}
        <div
          className="absolute top-1 left-1 w-2 h-2"
          style={{
            borderTop: `1px solid ${GOLD}50`,
            borderLeft: `1px solid ${GOLD}50`,
          }}
        />
        <div
          className="absolute top-1 right-1 w-2 h-2"
          style={{
            borderTop: `1px solid ${GOLD}50`,
            borderRight: `1px solid ${GOLD}50`,
          }}
        />
        <div
          className="absolute bottom-1 left-1 w-2 h-2"
          style={{
            borderBottom: `1px solid ${GOLD}50`,
            borderLeft: `1px solid ${GOLD}50`,
          }}
        />
        <div
          className="absolute bottom-1 right-1 w-2 h-2"
          style={{
            borderBottom: `1px solid ${GOLD}50`,
            borderRight: `1px solid ${GOLD}50`,
          }}
        />
      </div>
      <span
        className="mt-2 text-[9px] md:text-[10px] tracking-[0.35em] uppercase"
        style={{ color: "#444" }}
      >
        {label}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────
// PARALLAX WRAPPER
// ─────────────────────────────────────────────
function ParallaxText({ children, speed = 0.15 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <motion.div ref={ref} style={{ y }} className="will-change-transform">
      {children}
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [isOpened, setIsOpened] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const audioRef = useRef(null);
  const countdown = useCountdown(EVENT_DATE);

  // Auto-dismiss loading screen after 2.8s
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 2800);
    return () => clearTimeout(t);
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (audioEnabled) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setAudioEnabled(!audioEnabled);
  };

  const handleOpen = () => {
    setIsOpened(true);
    setTimeout(() => setShowHint(true), 2200);
    setTimeout(() => setShowHint(false), 5500);
  };

  // Scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <main
      className="bg-[#030303] text-white overflow-x-hidden relative min-h-screen cursor-none"
      style={{ fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}
    >
      <GrainOverlay />
      <PremiumCursor />
      <FloatingParticles />

      {/* Scroll progress */}
      {isOpened && (
        <motion.div
          className="fixed top-0 left-0 right-0 h-[2px] z-[150] origin-left"
          style={{
            scaleX,
            background: `linear-gradient(to right, ${GOLD}, ${GOLD_LIGHT})`,
          }}
        />
      )}

      {/* Audio */}
      <audio ref={audioRef} loop>
        <source src="/jamrud-hbd.mp3" type="audio/mpeg" />
      </audio>

      {/* Audio toggle — shown after open */}
      {isOpened && (
        <div className="fixed bottom-6 right-6 z-[160] flex items-center gap-3">
          <AnimatePresence>
            {showHint && (
              <motion.button
                initial={{ opacity: 0, x: 16, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                onClick={toggleAudio}
                className="cursor-none flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium tracking-wide"
                style={{
                  background: "rgba(0,0,0,0.75)",
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${GOLD}50`,
                  color: GOLD,
                }}
              >
                <span>♪</span>
                <span>Tap untuk play musik</span>
              </motion.button>
            )}
          </AnimatePresence>
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onClick={toggleAudio}
            className="cursor-none w-11 h-11 rounded-full flex items-center justify-center text-sm flex-shrink-0 transition-all duration-300"
            style={{
              border: `1px solid ${audioEnabled ? GOLD : GOLD + "50"}`,
              color: audioEnabled ? GOLD : GOLD + "80",
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(12px)",
              boxShadow: audioEnabled ? `0 0 16px ${GOLD}30` : "none",
            }}
          >
            ♩
          </motion.button>
        </div>
      )}

      {/* ─────────────── LOADING SCREEN ─────────────── */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loader"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[300] bg-[#030303] flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Ambient glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse 50% 40% at 50% 50%, ${GOLD}0d 0%, transparent 70%)`,
              }}
            />

            {/* Outer rotating ring */}
            <div className="relative flex items-center justify-center">
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: 140,
                  height: 140,
                  border: `1px solid ${GOLD}25`,
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />

              {/* Arc progress ring (SVG) */}
              <motion.svg
                width="160"
                height="160"
                viewBox="0 0 160 160"
                className="absolute"
                style={{ rotate: -90 }}
              >
                <motion.circle
                  cx="80"
                  cy="80"
                  r="68"
                  fill="none"
                  stroke={GOLD}
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeDasharray="427"
                  initial={{ strokeDashoffset: 427 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{
                    duration: 2.2,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0.2,
                  }}
                />
              </motion.svg>

              {/* Corner ticks on ring */}
              {[0, 90, 180, 270].map((deg, i) => (
                <motion.div
                  key={deg}
                  className="absolute rounded-full"
                  style={{
                    width: 4,
                    height: 4,
                    background: GOLD,
                    top: "50%",
                    left: "50%",
                    transformOrigin: "0 0",
                    transform: `rotate(${deg}deg) translateX(68px) translateY(-2px)`,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.15, duration: 0.4 }}
                />
              ))}

              {/* Center monogram */}
              <div className="relative z-10 flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.3,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="overflow-hidden"
                >
                  <motion.span
                    className="block font-black uppercase tracking-[-0.04em] leading-none select-none"
                    style={{ fontSize: "3.5rem", color: GOLD }}
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: 0.7,
                      delay: 0.4,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    D
                  </motion.span>
                </motion.div>
              </div>
            </div>

            {/* Bottom label */}
            <motion.div
              className="absolute bottom-16 flex flex-col items-center gap-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-px" style={{ background: `${GOLD}40` }} />
                <span
                  className="text-[9px] tracking-[0.6em] uppercase"
                  style={{ color: `${GOLD}80` }}
                >
                  Dhanur XVII
                </span>
                <div className="w-8 h-px" style={{ background: `${GOLD}40` }} />
              </div>

              {/* Loading dots */}
              <div className="flex items-center gap-1.5 mt-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="rounded-full"
                    style={{ width: 3, height: 3, background: `${GOLD}60` }}
                    animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      delay: i * 0.2,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────── COVER ─────────────── */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-50 bg-[#030303] flex flex-col items-center justify-center p-6 text-center"
          >
            {/* Ambient center glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${GOLD}0a 0%, transparent 70%)`,
              }}
            />

            {/* Big watermark */}
            <div
              className="absolute select-none pointer-events-none"
              style={{
                fontSize: "clamp(4rem, 18vw, 18rem)",
                fontWeight: 900,
                letterSpacing: "-0.05em",
                color: "transparent",
                WebkitTextStroke: `1px #ffffff06`,
                top: "50%",
                left: "50%",
                transform: "translate(-50%,-50%)",
                whiteSpace: "nowrap",
                lineHeight: 1,
              }}
            >
              XVII
            </div>

            <div className="relative z-10 flex flex-col items-center">
              {/* Top line */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="flex items-center gap-4 mb-10"
              >
                <div
                  className="w-12 h-px"
                  style={{ background: GOLD + "60" }}
                />
                <span
                  className="text-[9px] tracking-[0.7em] uppercase"
                  style={{ color: GOLD }}
                >
                  You Are Invited
                </span>
                <div
                  className="w-12 h-px"
                  style={{ background: GOLD + "60" }}
                />
              </motion.div>

              {/* Main name */}
              <div className="overflow-hidden mb-1">
                <motion.h1
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 1,
                    delay: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-[clamp(3.5rem,14vw,11rem)] font-black uppercase tracking-[-0.04em] leading-none"
                >
                  DHANUR
                </motion.h1>
              </div>

              {/* Subtitle */}
              <div className="overflow-hidden mb-12">
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.9,
                    delay: 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex items-baseline gap-4"
                >
                  <span
                    className="text-[clamp(1.5rem,5vw,3.5rem)] font-light italic"
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      color: GOLD,
                    }}
                  >
                    Seventeen
                  </span>
                  <span className="text-gray-600 text-sm tracking-widest">
                    MMXXVI
                  </span>
                </motion.div>
              </div>

              {/* Date bar */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 1, delay: 1, ease: [0.16, 1, 0.3, 1] }}
                className="mb-14 overflow-hidden"
                style={{
                  borderTop: `1px solid #1a1a1a`,
                  borderBottom: `1px solid #1a1a1a`,
                }}
              >
                <div className="flex items-center gap-6 px-8 py-3">
                  <span className="text-[10px] tracking-[0.4em] text-gray-500">
                    MAY
                  </span>
                  <span style={{ color: GOLD }} className="text-lg font-bold">
                    31
                  </span>
                  <div className="w-px h-4 bg-gray-800" />
                  <span className="text-[10px] tracking-[0.4em] text-gray-500">
                    2026
                  </span>
                  <div className="w-px h-4 bg-gray-800" />
                  <span className="text-[10px] tracking-[0.4em] text-gray-500">
                    19:00 WITA
                  </span>
                </div>
              </motion.div>

              {/* CTA button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.3 }}
              >
                <MagneticButton onClick={handleOpen} className="group relative">
                  <div
                    className="relative overflow-hidden px-10 py-4 text-[10px] tracking-[0.5em] uppercase font-bold transition-all duration-500 rounded-full"
                    style={{ border: `1px solid ${GOLD}50`, color: "#fff" }}
                  >
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ background: GOLD }}
                      initial={{ scale: 0, borderRadius: "50%" }}
                      whileHover={{ scale: 1.5, borderRadius: "0%" }}
                      transition={{ duration: 0.5 }}
                    />
                    <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                      Buka Undangan
                    </span>
                  </div>
                </MagneticButton>
              </motion.div>

              {/* Scroll hint */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8, duration: 1 }}
                className="absolute -bottom-24 flex flex-col items-center gap-3"
              >
                <span className="text-[9px] tracking-[0.4em] text-gray-700 uppercase">
                  Scroll
                </span>
                <motion.div
                  className="w-px h-10 bg-gradient-to-b from-gray-700 to-transparent"
                  animate={{ scaleY: [0, 1, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.5,
                    ease: "easeInOut",
                  }}
                  style={{ transformOrigin: "top" }}
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────── INVITATION CONTENT ─────────────── */}
      {isOpened && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.8 }}
          className="relative z-10"
        >
          {/* ── HERO SECTION ── */}
          <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
            {/* Radial glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse 80% 60% at 50% 50%, ${GOLD}07 0%, transparent 65%)`,
              }}
            />

            {/* Dot grid */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(circle, #ffffff15 1px, transparent 1px)`,
                backgroundSize: "28px 28px",
              }}
            />

            {/* Big watermark letters */}
            <div
              className="absolute select-none pointer-events-none overflow-hidden"
              style={{
                fontSize: "clamp(8rem, 30vw, 28rem)",
                fontWeight: 900,
                letterSpacing: "-0.06em",
                color: "transparent",
                WebkitTextStroke: `1px #ffffff04`,
                lineHeight: 0.85,
                top: "50%",
                left: "50%",
                transform: "translate(-50%,-50%)",
                whiteSpace: "nowrap",
              }}
            >
              DHANUR
            </div>

            <ParallaxText>
              <div className="text-center relative z-10 px-6 flex flex-col items-center">
                <div className="overflow-hidden mb-4">
                  <motion.p
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      duration: 1,
                      delay: 1.2,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="text-[9px] tracking-[0.7em] uppercase mb-2"
                    style={{ color: GOLD }}
                  >
                    The Chapter Has Begun
                  </motion.p>
                </div>

                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 1,
                      delay: 1.4,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="text-[clamp(4rem,16vw,12rem)] font-black uppercase tracking-[-0.04em] leading-none"
                  >
                    DHANUR
                  </motion.h1>
                </div>

                <div className="overflow-hidden mb-16">
                  <motion.p
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 0.9,
                      delay: 1.6,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="text-2xl md:text-3xl font-light italic mt-2"
                    style={{ fontFamily: "Georgia, serif", color: "#555" }}
                  >
                    His Seventeenth Year
                  </motion.p>
                </div>

                {/* Countdown */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 1,
                    delay: 1.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <p
                    className="text-[9px] tracking-[0.5em] uppercase mb-6"
                    style={{ color: "#444" }}
                  >
                    Waktu Tersisa
                  </p>
                  <div className="flex items-center gap-3 md:gap-5">
                    <DigitBlock value={countdown.days} label="Days" />
                    <span
                      className="text-2xl font-light mb-6"
                      style={{ color: GOLD + "60" }}
                    >
                      :
                    </span>
                    <DigitBlock value={countdown.hours} label="Hours" />
                    <span
                      className="text-2xl font-light mb-6"
                      style={{ color: GOLD + "60" }}
                    >
                      :
                    </span>
                    <DigitBlock value={countdown.minutes} label="Mins" />
                    <span
                      className="text-2xl font-light mb-6"
                      style={{ color: GOLD + "60" }}
                    >
                      :
                    </span>
                    <DigitBlock value={countdown.seconds} label="Secs" />
                  </div>
                </motion.div>
              </div>
            </ParallaxText>

            {/* Bottom fade */}
            <div
              className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
              style={{
                background: "linear-gradient(to top, #030303, transparent)",
              }}
            />
          </section>

          {/* ── DETAILS SECTION ── */}
          <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-32">
            <SectionLabel num="01 —" label="The Detail" />

            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date card */}
              <Reveal delay={0.1}>
                <div
                  className="relative overflow-hidden h-full p-10 md:p-14"
                  style={{ border: `1px solid #111` }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(135deg, ${GOLD}06 0%, transparent 50%)`,
                    }}
                  />
                  <div
                    className="absolute top-0 left-0 w-12 h-12 pointer-events-none"
                    style={{
                      borderTop: `1px solid ${GOLD}30`,
                      borderLeft: `1px solid ${GOLD}30`,
                    }}
                  />
                  <div
                    className="absolute bottom-0 right-0 w-12 h-12 pointer-events-none"
                    style={{
                      borderBottom: `1px solid ${GOLD}30`,
                      borderRight: `1px solid ${GOLD}30`,
                    }}
                  />

                  <p
                    className="text-[9px] tracking-[0.5em] uppercase mb-8 relative z-10"
                    style={{ color: GOLD }}
                  >
                    Date & Time
                  </p>

                  <div className="relative z-10">
                    <div
                      className="text-7xl md:text-8xl font-black leading-none mb-2 tabular-nums"
                      style={{ color: "#111", WebkitTextStroke: `1px #1f1f1f` }}
                    >
                      31
                    </div>
                    <h3 className="text-4xl md:text-5xl font-bold uppercase leading-tight mb-1">
                      SUNDAY
                    </h3>
                    <p
                      className="text-xl italic mb-8"
                      style={{ fontFamily: "Georgia, serif", color: "#555" }}
                    >
                      May 2026
                    </p>

                    <div
                      className="inline-flex items-center gap-3 px-5 py-3"
                      style={{
                        border: `1px solid #1a1a1a`,
                        background: "#070707",
                      }}
                    >
                      <span
                        className="text-2xl font-bold tracking-tight"
                        style={{ color: GOLD }}
                      >
                        19:00
                      </span>
                      <span className="text-xs text-gray-600 uppercase tracking-widest">
                        WITA
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Venue card */}
              <Reveal delay={0.25}>
                <div
                  className="relative overflow-hidden h-full p-10 md:p-14"
                  style={{ border: `1px solid #111` }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(225deg, ${GOLD}06 0%, transparent 50%)`,
                    }}
                  />
                  <div
                    className="absolute top-0 right-0 w-12 h-12 pointer-events-none"
                    style={{
                      borderTop: `1px solid ${GOLD}30`,
                      borderRight: `1px solid ${GOLD}30`,
                    }}
                  />
                  <div
                    className="absolute bottom-0 left-0 w-12 h-12 pointer-events-none"
                    style={{
                      borderBottom: `1px solid ${GOLD}30`,
                      borderLeft: `1px solid ${GOLD}30`,
                    }}
                  />

                  {/* Ghost text */}
                  <div
                    className="absolute -bottom-6 -right-4 select-none pointer-events-none font-black uppercase leading-none"
                    style={{
                      fontSize: "clamp(5rem, 15vw, 9rem)",
                      color: "transparent",
                      WebkitTextStroke: `1px #0f0f0f`,
                      letterSpacing: "-0.05em",
                    }}
                  >
                    BALI
                  </div>

                  <p
                    className="text-[9px] tracking-[0.5em] uppercase mb-8 relative z-10"
                    style={{ color: GOLD }}
                  >
                    Venue
                  </p>

                  <div className="relative z-10">
                    <h3 className="text-2xl md:text-3xl font-bold uppercase leading-tight mb-2">
                      JL Kecubung
                    </h3>
                    <h3 className="text-2xl md:text-3xl font-bold uppercase leading-tight mb-6">
                      No. 6, Mengwi
                    </h3>
                    <p className="text-xs text-gray-600 mb-2">
                      Badung, Bali — Indonesia
                    </p>
                    <p className="text-sm text-gray-500 leading-relaxed mb-10 max-w-xs">
                      Sebuah perayaan tertutup di jantung Mengwi. Harap hadir
                      tepat waktu.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <MagneticButton
                        href={MAPS_URL}
                        className="group flex items-center gap-3 px-5 py-3 text-[10px] tracking-[0.3em] uppercase font-bold overflow-hidden relative"
                        style={{ border: `1px solid white`, color: "white" }}
                      >
                        <div
                          className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"
                          style={{ background: "white" }}
                        />
                        <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                          Open Maps
                        </span>
                        <span className="relative z-10 group-hover:text-black transition-colors duration-300">
                          →
                        </span>
                      </MagneticButton>

                      <MagneticButton
                        href={GOOGLE_CAL_URL}
                        className="group flex items-center gap-3 px-5 py-3 text-[10px] tracking-[0.3em] uppercase font-bold overflow-hidden relative"
                        style={{ border: `1px solid #1c1c1c`, color: "#555" }}
                      >
                        <div
                          className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"
                          style={{ background: `${GOLD}15` }}
                        />
                        <span className="relative z-10 group-hover:text-white transition-colors duration-300">
                          Save the Date
                        </span>
                      </MagneticButton>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ── DRESSCODE SECTION ── */}
          <section
            className="relative min-h-screen flex flex-col items-center justify-center px-6 py-32 overflow-hidden"
            style={{ background: "#000" }}
          >
            {/* Horizontal ambient line */}
            <div
              className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-px pointer-events-none"
              style={{
                background: `linear-gradient(to right, transparent, ${GOLD}15, transparent)`,
              }}
            />

            <SectionLabel num="02 —" label="Dresscode" />

            <Reveal className="text-center flex flex-col items-center w-full">
              {/* Big circle */}
              <div className="relative mb-12">
                <motion.div
                  className="w-36 h-36 md:w-48 md:h-48 rounded-full border-2 flex items-center justify-center relative"
                  style={{ borderColor: `${GOLD}40` }}
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 30,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  {/* Dots on orbit */}
                  {[0, 90, 180, 270].map((deg) => (
                    <div
                      key={deg}
                      className="absolute w-1.5 h-1.5 rounded-full"
                      style={{
                        background: GOLD,
                        top: "50%",
                        left: "50%",
                        transform: `rotate(${deg}deg) translateX(68px) translateY(-50%)`,
                        opacity: 0.6,
                      }}
                    />
                  ))}
                </motion.div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-24 h-24 md:w-32 md:h-32 rounded-full"
                    style={{ background: "#030303", border: `1px solid #111` }}
                  />
                </div>
              </div>

              <div className="overflow-hidden mb-3">
                <motion.h2
                  initial={{ y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[clamp(3rem,12vw,9rem)] font-black uppercase tracking-[-0.04em] leading-none"
                >
                  ALL BLACK.
                </motion.h2>
              </div>

              <div className="overflow-hidden mb-12">
                <motion.div
                  initial={{ y: "100%" }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.9,
                    delay: 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <span
                    className="text-2xl md:text-4xl font-light italic"
                    style={{ fontFamily: "Georgia, serif", color: GOLD }}
                  >
                    Strictly Enforced.
                  </span>
                </motion.div>
              </div>

              <Reveal delay={0.3} className="max-w-lg">
                <p className="text-sm text-gray-500 leading-relaxed text-center">
                  Aturan berpakaian adalah mutlak. Kami mewajibkan seluruh tamu
                  undangan untuk mengenakan pakaian serba hitam.{" "}
                  <span style={{ color: "#666" }}>
                    Elegan, rapi, dan pekat.
                  </span>
                  <br />
                  <span style={{ color: GOLD }}>Tanpa kompromi.</span>
                </p>
              </Reveal>
            </Reveal>
          </section>

          {/* ── QUOTE / ANTHEM ── */}
          <section className="relative py-32 md:py-48 px-6 flex flex-col items-center justify-center overflow-hidden">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse 70% 50% at 50% 50%, ${GOLD}05 0%, transparent 70%)`,
              }}
            />

            <div className="w-full max-w-5xl mx-auto relative z-10">
              <div className="flex flex-col md:flex-row gap-10 md:gap-20 items-start">
                <Reveal>
                  <div
                    className="font-black leading-none select-none"
                    style={{
                      fontSize: "clamp(6rem, 15vw, 10rem)",
                      color: `${GOLD}20`,
                      fontFamily: "Georgia, serif",
                    }}
                  >
                    "
                  </div>
                </Reveal>

                <div className="flex-1">
                  <Reveal delay={0.15}>
                    <h2 className="text-2xl md:text-4xl font-light leading-relaxed mb-14">
                      Semoga Tuhan melindungi kamu,{" "}
                      <span
                        className="italic"
                        style={{ fontFamily: "Georgia, serif", color: "#555" }}
                      >
                        serta tercapai semua angan
                      </span>{" "}
                      dan cita-citamu.
                    </h2>
                  </Reveal>

                  <Reveal delay={0.25}>
                    <div
                      className="flex items-center gap-4 p-4 w-fit"
                      style={{
                        border: `1px solid #111`,
                        background: "#050505",
                      }}
                    >
                      {/* Animated bars */}
                      <div className="flex items-end gap-0.5 h-6">
                        {[3, 5, 4, 6, 3, 5, 4].map((h, i) => (
                          <motion.div
                            key={i}
                            className="w-1 rounded-sm"
                            style={{ background: GOLD, height: `${h * 4}px` }}
                            animate={
                              audioEnabled
                                ? {
                                    scaleY: [1, 1.8, 0.6, 1.4, 1],
                                    opacity: [0.6, 1, 0.7, 1, 0.6],
                                  }
                                : { scaleY: 1, opacity: 0.3 }
                            }
                            transition={{
                              duration: 0.6 + i * 0.1,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: i * 0.08,
                            }}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="font-bold tracking-[0.15em] text-xs">
                          JAMRUD
                        </p>
                        <p className="text-[10px] text-gray-600 mt-0.5">
                          Happy Birthday — BGM
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* ── FOOTER ── */}
          <section className="relative py-40 px-6 flex flex-col items-center justify-center text-center overflow-hidden">
            {/* Top accent line */}
            <div
              className="w-full h-px mb-24 pointer-events-none"
              style={{
                background: `linear-gradient(to right, transparent, ${GOLD}30, transparent)`,
              }}
            />

            <Reveal>
              <div className="flex flex-col items-center">
                {/* Roman numeral */}
                <p
                  className="text-[9px] tracking-[0.6em] uppercase mb-6"
                  style={{ color: GOLD }}
                >
                  MMXXVI — XVII
                </p>

                <div className="overflow-hidden mb-4">
                  <motion.h2
                    initial={{ y: "100%" }}
                    whileInView={{ y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="text-[clamp(3.5rem,14vw,10rem)] font-black uppercase tracking-[-0.04em] leading-none"
                  >
                    BE THERE.
                  </motion.h2>
                </div>

                <div
                  className="w-full max-w-sm h-px my-10"
                  style={{ background: "#111" }}
                />

                <div className="flex flex-col items-center gap-3">
                  <p className="text-xs tracking-[0.4em] text-gray-600 uppercase">
                    Dhanur's 17th Milestone
                  </p>
                  <p className="text-[10px] tracking-[0.2em] text-gray-700 uppercase">
                    No late arrivals. Pure experience.
                  </p>
                </div>

                {/* Bottom signature */}
                <motion.div
                  className="mt-20 flex items-center gap-4"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 1 }}
                >
                  <div
                    className="w-8 h-px"
                    style={{ background: GOLD + "40" }}
                  />
                  <span
                    className="text-xs italic"
                    style={{ fontFamily: "Georgia, serif", color: GOLD + "60" }}
                  >
                    Dhanur Dhaurweda
                  </span>
                  <div
                    className="w-8 h-px"
                    style={{ background: GOLD + "40" }}
                  />
                </motion.div>
              </div>
            </Reveal>
          </section>
        </motion.div>
      )}
    </main>
  );
}
