import { useEffect, useRef } from 'react';

interface PaperInkCanvasProps {
  className?: string;
}

export function PaperInkCanvas({ className = '' }: PaperInkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const inkTrail: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const px = (e.clientX - rect.left) * dpr;
      const py = (e.clientY - rect.top) * dpr;

      pointer.targetX = (e.clientX - rect.left) / rect.width;
      pointer.targetY = (e.clientY - rect.top) / rect.height;

      inkTrail.push({ x: px, y: py, r: 8, alpha: 0.22 });
      if (inkTrail.length > 18) inkTrail.shift();
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();

    const draw = (now: number) => {
      if (disposed) return;
      updateSize();

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      const t = (now - startTime) * 0.00045;
      const w = canvas.width;
      const h = canvas.height;

      // Archival Cotton Bone Paper base
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(0, 0, w, h);

      // Subtle organic cotton fiber flecks
      ctx.fillStyle = 'rgba(20, 20, 20, 0.045)';
      for (let i = 0; i < 65; i += 1) {
        const fx = ((Math.sin(i * 91.7) * 0.5 + 0.5) * w) % w;
        const fy = ((Math.cos(i * 47.3) * 0.5 + 0.5) * h) % h;
        ctx.fillRect(fx, fy, (i % 3) + 1, 1);
      }

      const cx = w * (0.5 + (pointer.x - 0.5) * 0.08);
      const cy = h * (0.45 + (pointer.y - 0.5) * 0.08);

      // Architectural Drafting Compass Arcs
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 20, 20, 0.11)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i += 1) {
        const r = Math.min(w, h) * (0.18 * i);
        const startA = t * (i % 2 === 0 ? 0.5 : -0.4) + i;
        ctx.beginPath();
        ctx.arc(cx, cy, r, startA, startA + Math.PI * 1.15);
        ctx.stroke();
      }

      // Fountain-Pen Calligraphy Bezier Contours in Charcoal & Blueprint Cobalt
      for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(29, 78, 216, 0.14)' : 'rgba(20, 20, 20, 0.10)';
        ctx.lineWidth = k % 2 === 0 ? 1.35 : 0.9;

        const yOff = h * (0.16 + k * 0.17);
        const wave1 = Math.sin(t + k * 0.9 + pointer.x * 2) * 75;
        const wave2 = Math.cos(t * 0.8 - k + pointer.y * 2) * 85;

        ctx.moveTo(-40, yOff);
        ctx.bezierCurveTo(
          w * 0.32,
          yOff + wave1,
          w * 0.68,
          yOff - wave2,
          w + 40,
          yOff + wave1 * 0.5,
        );
        ctx.stroke();
      }

      // Cursor wet-ink contour ripples
      for (let i = inkTrail.length - 1; i >= 0; i -= 1) {
        const drop = inkTrail[i]!;
        drop.r += 1.4;
        drop.alpha *= 0.94;
        if (drop.alpha < 0.015) {
          inkTrail.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.strokeStyle = `rgba(29, 78, 216, ${drop.alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}
