"use client";

import { motion, type MotionValue } from "motion/react";
import type { Courier } from "@/lib/api";

type VehicleProps = { spin?: MotionValue<number>; className?: string };

/** Le véhicule du livreur. spin fait tourner les roues. */
export function Vehicle({ kind, ...props }: VehicleProps & { kind: Courier["vehicle"] }) {
  return kind === "VAN" ? <Van {...props} /> : <Bike {...props} />;
}

function Wheel({ x, y, r, spin }: { x: number; y: number; r: number; spin?: MotionValue<number> }) {
  return (
    <motion.g style={{ rotate: spin }}>
      <circle cx={x} cy={y} r={r} fill="#13212c" />
      <circle cx={x} cy={y} r={r * 0.62} fill="#e8eef2" />
      <path
        d={`M${x - r * 0.6} ${y}h${r * 1.2}M${x} ${y - r * 0.6}v${r * 1.2}`}
        stroke="#13212c"
        strokeWidth={r * 0.13}
      />
    </motion.g>
  );
}

export function Van({ spin, className }: VehicleProps) {
  return (
    <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
      <path d="M10 28q0-12 12-12h176v114H10Z" fill="#d32d1b" />
      <path d="M198 40h52q10 0 16 9l30 40q6 8 6 17v24H198Z" fill="#b52314" />
      <path d="M212 52h36q6 0 10 6l20 30h-66Z" fill="#dff1fb" />
      <path d="M212 88l28-36h10l-28 36Z" fill="#fff" opacity=".7" />
      <rect x="4" y="124" width="304" height="10" rx="5" fill="#13212c" />
      <rect x="290" y="100" width="14" height="12" rx="4" fill="#ffe08a" />
      <rect x="56" y="44" width="64" height="58" fill="#d09c63" />
      <path d="M81 44h14v58H81Z" fill="#fff" opacity=".85" />
      <path d="M136 58h42M136 74h30M136 90h36" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <Wheel x={66} y={134} r={23} spin={spin} />
      <Wheel x={244} y={134} r={23} spin={spin} />
    </svg>
  );
}

export function Bike({ spin, className }: VehicleProps) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true">
      <Wheel x={56} y={158} r={36} spin={spin} />
      <Wheel x={186} y={158} r={36} spin={spin} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M56 158l36-52h68l26 52M92 106l28 52H56M120 158l44-60M160 84l5 20M156 84h20" stroke="#d32d1b" strokeWidth="7" />
        <path d="M94 88l34 26-8 40h14" stroke="#24364a" strokeWidth="14" />
        <path d="M94 86l22-46" stroke="#f3b431" strokeWidth="26" />
        <path d="M118 48l22 28 30 4" stroke="#f3b431" strokeWidth="11" />
      </g>
      <circle cx="128" cy="20" r="14" fill="#a8693c" />
      <path d="M112 18a16 16 0 0 1 32-2l6 4Z" fill="#d32d1b" />
      <rect x="26" y="46" width="54" height="50" rx="3" fill="#d09c63" />
      <path d="M47 46h12v50H47Z" fill="#fff" opacity=".85" />
      <path d="M34 98h50" stroke="#13212c" strokeWidth="6" />
    </svg>
  );
}

/** La cigogne en vol, son colis au bec. */
export function Stork({ className }: { className?: string }) {
  const flap = { duration: 0.9, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <svg viewBox="0 0 340 260" className={className} overflow="visible" aria-hidden="true">
      <path d="M70 128 2 142M72 136 6 156" stroke="#d32d1b" strokeWidth="6" strokeLinecap="round" />
      <motion.path
        d="M150 118C140 70 110 30 60 6c10 50 30 92 66 118Z"
        fill="#c9d6de"
        style={{ originX: 1, originY: 1 }}
        animate={{ scaleY: [1, -0.5, 1] }}
        transition={flap}
      />
      <path d="M62 132q42-34 104-26 32 2 60-22l14 12q-24 40-66 50-70 14-112-14Z" fill="#fff" />
      <circle cx="238" cy="86" r="16" fill="#fff" />
      <circle cx="243" cy="82" r="2.8" fill="#13212c" />
      <path d="M250 78l64 14-62 6Z" fill="#d32d1b" />
      <motion.g style={{ originX: 1, originY: 1 }} animate={{ scaleY: [1, -0.6, 1] }} transition={flap}>
        <path d="M178 122C176 66 146 20 96-14c0 54 14 106 50 136Z" fill="#fff" />
        <path d="M96-14c0 30 4 58 14 84L128 40Z" fill="#13212c" />
      </motion.g>
      <motion.g
        style={{ originX: 0.5, originY: 0 }}
        animate={{ rotate: [-5, 5, -5] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M296 94l-26 52h52Z" fill="#fff" opacity=".9" />
        <rect x="264" y="144" width="64" height="54" fill="#d09c63" />
        <path d="M289 144h14v54h-14Z" fill="#fff" opacity=".85" />
      </motion.g>
    </svg>
  );
}
