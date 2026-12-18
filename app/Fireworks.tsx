'use client';

import { useEffect, useRef, useState } from 'react';
import { playWhistle, playExplosion, preloadSounds } from './sounds';

const PALETTES = [
  ['#c9a84c', '#f5d98b', '#fff7d6'],
  ['#ff6b9d', '#ff9ec4', '#ffffff'],
  ['#a78bfa', '#c4b5fd', '#ede9fe'],
  ['#34d399', '#6ee7b7', '#d1fae5'],
  ['#60a5fa', '#93c5fd', '#dbeafe'],
  ['#fb923c', '#fdba74', '#fff7ed'],
  ['#f472b6', '#c9a84c', '#ffffff'],
];

function rand(a: number, b: number) { return a + Math.random() * (b - a); }
function randInt(a: number, b: number) { return Math.floor(rand(a, b)); }
function pick<T>(arr: T[]): T { return arr[randInt(0, arr.length)]; }

type Trail = { x: number; y: number };
type Rocket = {
  x: number; y: number; vx: number; vy: number;
  targetY: number; palette: string[];
  trail: Trail[]; wobble: number; wobbleSpeed: number;
};
type Spark = {
  x: number; y: number; vx: number; vy: number;
  alpha: number; decay: number;
  color: string; size: number; gravity: number;
  shape: 'circle' | 'star' | 'rect' | 'ring';
  rotation: number; rotationSpeed: number; glow: boolean;
};
type Ring = { x: number; y: number; r: number; maxR: number; alpha: number; color: string };
type Flash = { alpha: number; color: string };

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const ia = ((i * 4 + 2) * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
    else ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    ctx.lineTo((r / 2) * Math.cos(ia), (r / 2) * Math.sin(ia));
  }
  ctx.closePath();
}

function glowCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  g.addColorStop(0, color + 'ff');
  g.addColorStop(0.3, color + '88');
  g.addColorStop(1, color + '00');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function explode(
  x: number, y: number, palette: string[],
  sparks: Spark[], rings: Ring[], flashes: Flash[],
  muted: boolean
) {
  if (!muted) playExplosion().catch(() => {});

  flashes.push({ alpha: 0.18, color: palette[0] });

  for (let r = 0; r < 3; r++)
    rings.push({ x, y, r: 0, maxR: rand(60, 160) + r * 40, alpha: 0.7, color: pick(palette) });

  const count = randInt(80, 130);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const speed = rand(2, 9);
    sparks.push({
      x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, decay: rand(0.010, 0.018),
      color: pick(palette), size: rand(2.5, 6),
      gravity: rand(0.05, 0.10),
      shape: pick(['circle', 'star', 'rect', 'circle', 'circle'] as Spark['shape'][]),
      rotation: rand(0, Math.PI * 2), rotationSpeed: rand(-0.15, 0.15),
      glow: Math.random() > 0.6,
    });
  }

  const secondCount = randInt(20, 35);
  for (let i = 0; i < secondCount; i++) {
    const angle = rand(0, Math.PI * 2);
    sparks.push({
      x: x + rand(-15, 15), y: y + rand(-15, 15),
      vx: Math.cos(angle) * rand(0.5, 3.5), vy: Math.sin(angle) * rand(0.5, 3.5),
      alpha: 0.9, decay: rand(0.008, 0.014),
      color: pick(palette), size: rand(1.5, 3.5),
      gravity: rand(0.03, 0.07), shape: 'circle',
      rotation: 0, rotationSpeed: 0, glow: true,
    });
  }

  for (let i = 0; i < 18; i++) {
    sparks.push({
      x: x + rand(-40, 40), y,
      vx: rand(-1.5, 1.5), vy: rand(1, 4),
      alpha: 1, decay: rand(0.006, 0.012),
      color: pick(['#c9a84c', '#f5d98b', '#ffffff']),
      size: rand(3, 8), gravity: 0.12, shape: 'rect',
      rotation: rand(0, Math.PI), rotationSpeed: rand(-0.08, 0.08), glow: false,
    });
  }
}

export default function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);

  function toggleMute() {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  }

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let animId: number;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const rings: Ring[] = [];
    const flashes: Flash[] = [];

    preloadSounds();

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function launchRocket(xOverride?: number) {
      const palette = pick(PALETTES);
      if (!mutedRef.current) playWhistle().catch(() => {});
      rockets.push({
        x: xOverride ?? rand(canvas.width * 0.08, canvas.width * 0.92),
        y: canvas.height + 5,
        vx: rand(-0.8, 0.8), vy: rand(-16, -11),
        targetY: rand(canvas.height * 0.08, canvas.height * 0.42),
        palette, trail: [], wobble: 0, wobbleSpeed: rand(0.08, 0.18),
      });
    }

    // Opening salvo
    launchRocket(canvas.width * 0.25);
    setTimeout(() => launchRocket(canvas.width * 0.75), 300);
    setTimeout(() => launchRocket(canvas.width * 0.5), 650);
    setTimeout(() => launchRocket(), 1100);
    setTimeout(() => launchRocket(), 1500);

    let nextLaunch = 700;
    function scheduleLaunch() {
      setTimeout(() => {
        const salvo = Math.random() > 0.7 ? 3 : 1;
        for (let s = 0; s < salvo; s++) setTimeout(launchRocket, s * 180);
        scheduleLaunch();
      }, nextLaunch);
      nextLaunch = rand(600, 1400);
    }
    scheduleLaunch();

    function draw() {
      ctx.fillStyle = 'rgba(10,10,10,0.20)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        ctx.save(); ctx.globalAlpha = f.alpha; ctx.fillStyle = f.color;
        ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.restore();
        f.alpha -= 0.012;
        if (f.alpha <= 0) flashes.splice(i, 1);
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += (rg.maxR - rg.r) * 0.12;
        rg.alpha -= 0.022;
        if (rg.alpha <= 0) { rings.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = rg.alpha; ctx.strokeStyle = rg.color;
        ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.wobble += r.wobbleSpeed;
        r.x += r.vx + Math.sin(r.wobble) * 0.4;
        r.y += r.vy;
        r.vy *= 0.985;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 28) r.trail.shift();

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const progress = t / r.trail.length;
          ctx.save(); ctx.globalAlpha = progress * 0.85;
          ctx.fillStyle = r.palette[0];
          ctx.shadowBlur = 8; ctx.shadowColor = r.palette[0];
          ctx.beginPath(); ctx.arc(pt.x, pt.y, progress * 3.5, 0, Math.PI * 2);
          ctx.fill(); ctx.restore();
        }

        glowCircle(ctx, r.x, r.y, 4, r.palette[0], 0.9);
        ctx.save(); ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 12; ctx.shadowColor = r.palette[0];
        ctx.beginPath(); ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();

        if (r.y <= r.targetY) {
          explode(r.x, r.y, r.palette, sparks, rings, flashes, mutedRef.current);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy;
        p.vy += p.gravity; p.vx *= 0.97;
        p.alpha -= p.decay; p.rotation += p.rotationSpeed;
        if (p.alpha <= 0) { sparks.splice(i, 1); continue; }

        ctx.save(); ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
        if (p.glow) { ctx.shadowBlur = 10; ctx.shadowColor = p.color; }
        ctx.translate(p.x, p.y); ctx.rotate(p.rotation);

        if (p.shape === 'circle') {
          ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size); ctx.fill();
        } else if (p.shape === 'ring') {
          ctx.lineWidth = 1.5; ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 0 }}
      />
      {/* Mute toggle */}
      <button
        onClick={toggleMute}
        className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
        style={{
          zIndex: 10,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(201,168,76,0.25)',
          color: muted ? 'rgba(255,255,255,0.3)' : '#f5d98b',
          fontSize: '18px',
        }}
        title={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </>
  );
}
