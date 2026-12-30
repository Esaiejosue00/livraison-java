"use client";

import { motion, type MotionValue, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const TILE = 1600; // le décor se répète tous les 1600 pixels
const copies = [0, 1, 2];
const moments = [0, 0.4, 0.7, 1]; // jour, fin d'après-midi, coucher du soleil, nuit

type Top = "flat" | "crenel" | "dome" | "minaret";
// position, largeur, hauteur, forme du toit
const buildings: [number, number, number, Top][] = [
  [0, 120, 90, "flat"],
  [120, 90, 130, "crenel"],
  [230, 54, 230, "minaret"],
  [300, 150, 80, "dome"],
  [450, 110, 120, "flat"],
  [580, 140, 95, "crenel"],
  [720, 80, 160, "flat"],
  [830, 170, 85, "dome"],
  [1010, 60, 260, "minaret"],
  [1080, 120, 110, "crenel"],
  [1220, 90, 150, "flat"],
  [1320, 160, 90, "crenel"],
  [1490, 100, 120, "flat"],
];
const stars = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  top: `${(i * i * 7.3) % 62}%`,
  size: 1 + (i % 3),
}));

/** Une distance qui augmente toute seule tant que moving est vrai. */
export function useDrive(moving: boolean, speed = 0.12) {
  const distance = useMotionValue(0);
  const still = useReducedMotion();
  useAnimationFrame((_, delta) => {
    if (moving && !still) distance.set(distance.get() + Math.min(delta, 50) * speed);
  });
  return distance;
}

type Props = { distance: MotionValue<number>; night: MotionValue<number> };

/** Le décor : montagnes, médina et route avancent à des vitesses différentes, et la nuit tombe avec night. */
export function Landscape({ distance, night }: Props) {
  const sky = useTransform(night, moments, ["#bfe0f5", "#ffd9ad", "#ea8160", "#0d1a30"]);
  const horizon = useTransform(night, moments, ["#eef8fd", "#fff0d6", "#ffc48a", "#24406b"]);
  const background = useTransform(() => `linear-gradient(${sky.get()}, ${horizon.get()})`);
  const mountains = useTransform(night, moments, ["#a3c6da", "#dfa78f", "#915f72", "#1b2f50"]);
  const town = useTransform(night, moments, ["#e3b27c", "#d8905f", "#7c4a58", "#15243d"]);
  const windows = useTransform(night, moments, ["#b67f49", "#a7623c", "#ffd27a", "#ffcf70"]);
  const palms = useTransform(night, moments, ["#3f7a5a", "#4a6b43", "#3c3340", "#0a1424"]);
  const road = useTransform(night, moments, ["#4c5f6d", "#5b5358", "#3b3242", "#0a1220"]);

  const farX = useTransform(distance, (d) => -((d * 0.12) % TILE));
  const townX = useTransform(distance, (d) => -((d * 0.45) % TILE));
  const nearX = useTransform(distance, (d) => -(d % TILE));
  const sunY = useTransform(night, [0, 0.75], ["0vh", "70vh"]);
  const dark = useTransform(night, [0.65, 1], [0, 1]);

  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ background }} aria-hidden="true">
      <motion.div className="absolute inset-0" style={{ opacity: dark }}>
        {stars.map((star, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{ left: star.left, top: star.top, width: star.size, height: star.size }}
          />
        ))}
        <div className="absolute right-[12%] top-[38%] size-14 sm:top-[12%] sm:size-20 rounded-full bg-[#f8efd2] shadow-[0_0_80px_20px_rgba(248,239,210,.35)]" />
      </motion.div>
      <motion.div
        className="absolute right-[14%] top-[14%] size-24 rounded-full bg-[#ffd45e] shadow-[0_0_90px_30px_rgba(255,212,94,.5)]"
        style={{ y: sunY }}
      />

      <motion.svg className="absolute bottom-16 left-0" width={TILE * 3} height="300" style={{ x: farX }}>
        {copies.map((c) => (
          <motion.path
            key={c}
            transform={`translate(${c * TILE})`}
            d="M0 300V170L160 70l140 90L470 40l170 130 180-90 160 90L1150 60l170 100 140-60 140 70v130Z"
            style={{ fill: mountains }}
          />
        ))}
      </motion.svg>

      <motion.svg className="absolute bottom-16 left-0" width={TILE * 3} height="320" style={{ x: townX }}>
        {copies.map((c) => (
          <g key={c} transform={`translate(${c * TILE})`}>
            {buildings.map(([x, w, h, top]) => (
              <Building key={x} x={x} w={w} h={h} top={top} fill={town} light={windows} />
            ))}
          </g>
        ))}
      </motion.svg>

      <motion.div className="absolute inset-x-0 bottom-0 h-16" style={{ background: road }} />
      <motion.svg className="absolute bottom-0 left-0" width={TILE * 3} height="230" style={{ x: nearX }}>
        {copies.map((c) => (
          <g key={c} transform={`translate(${c * TILE})`}>
            {[90, 640, 1230].map((x, i) => (
              <Palm key={x} x={x} size={1 + i * 0.12} fill={palms} />
            ))}
            {Array.from({ length: 16 }, (_, i) => (
              <rect key={i} x={i * 100} y="196" width="50" height="5" rx="2" fill="#fff" opacity="0.7" />
            ))}
          </g>
        ))}
      </motion.svg>
    </motion.div>
  );
}

type BuildingProps = {
  x: number;
  w: number;
  h: number;
  top: Top;
  fill: MotionValue<string>;
  light: MotionValue<string>;
};

function Building({ x, w, h, top, fill, light }: BuildingProps) {
  const y = 320 - h;
  const columns = Math.max(1, Math.floor(w / 36));
  const rows = Math.max(1, Math.floor(h / 48));
  return (
    <g>
      <motion.g style={{ fill }}>
        <rect x={x} y={y} width={w + 1} height={h} />
        {top === "crenel" &&
          Array.from({ length: Math.floor(w / 18) }, (_, i) => <rect key={i} x={x + i * 18} y={y - 9} width="10" height="10" />)}
        {top === "dome" && <path d={`M${x + w / 2 - 36} ${y + 1}a36 38 0 0 1 72 0Z`} />}
        {top === "minaret" && (
          <>
            <rect x={x + w / 2 - 13} y={y - 34} width="26" height="35" />
            <path d={`M${x + w / 2 - 13} ${y - 34}a13 15 0 0 1 26 0Zm12-14v-16h2v16Z`} />
          </>
        )}
      </motion.g>
      <motion.g style={{ fill: light }}>
        {Array.from({ length: columns * rows }, (_, i) => {
          const wx = x + (w / columns) * ((i % columns) + 0.5) - 5;
          const wy = y + 18 + Math.floor(i / columns) * 46;
          return (i * 7 + x) % 5 === 0 ? null : <path key={i} d={`M${wx} ${wy + 18}v-12a5 6 0 0 1 10 0v12Z`} />;
        })}
      </motion.g>
    </g>
  );
}

function Palm({ x, size, fill }: { x: number; size: number; fill: MotionValue<string> }) {
  return (
    <motion.g style={{ fill }} transform={`translate(${x} 168) scale(${size})`}>
      <path d="M-4 0q8-60 2-112h7Q14-58 7 0Z" />
      {[-160, -125, -85, -50, -15, 20].map((angle) => (
        <path key={angle} d="M0 0q34-20 66 8-34-10-66-2Z" transform={`translate(1 -110) rotate(${angle})`} />
      ))}
    </motion.g>
  );
}

/** Des nuages qui traversent le ciel. */
export function Clouds() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.svg
          key={i}
          viewBox="0 0 200 70"
          className="absolute w-56 opacity-90"
          style={{ top: `${6 + i * 17}%`, scale: 0.6 + (i % 3) * 0.4 }}
          initial={{ left: `${i * 28 - 10}%` }}
          animate={{ left: ["-25%", "110%"] }}
          transition={{ duration: 60 + i * 14, delay: -i * 22, repeat: Infinity, ease: "linear" }}
        >
          <path d="M30 60a22 22 0 0 1 4-43 34 34 0 0 1 62-6 28 28 0 0 1 46 12 19 19 0 0 1 20 37Z" fill="#fff" />
        </motion.svg>
      ))}
    </div>
  );
}
