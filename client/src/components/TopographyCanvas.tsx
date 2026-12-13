import { useEffect, useRef } from 'react';

interface TopographyCanvasProps {
  accentHex?: string;
  className?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [255, 255, 255];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function TopographyCanvas({ accentHex = '#FFFFFF', className = '' }: TopographyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRgbRef = useRef<[number, number, number]>([255, 255, 255]);

  useEffect(() => {
    targetRgbRef.current = hexToRgb(accentHex);
  }, [accentHex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const currentRgb: [number, number, number] = [255, 255, 255];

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
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();

    const draw = (now: number) => {
      if (disposed) return;
      updateSize();

      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;

      // Smoothly interpolate tint RGB toward hovered channel's accent color
      const [tr, tg, tb] = targetRgbRef.current;
      currentRgb[0] += (tr - currentRgb[0]) * 0.06;
      currentRgb[1] += (tg - currentRgb[1]) * 0.06;
      currentRgb[2] += (tb - currentRgb[2]) * 0.06;

      const t = reducedMotion ? 0 : (now - startTime) * 0.00038;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Crisp legible contour waves (0.14–0.22 alpha) tinted subtly near center/cursor
      const lineCount = 24;
      const stepX = Math.max(20, Math.floor(w / 54));

      for (let i = 0; i < lineCount; i += 1) {
        const ratio = i / (lineCount - 1);
        const baseY = ratio * h * 1.18 - h * 0.09 + pointer.y * (20 * (ratio - 0.5));
        const bandProximity = Math.exp(-Math.pow((ratio - 0.5) * 2.1, 2));

        const r = Math.round(220 + (currentRgb[0] - 220) * bandProximity * 0.72);
        const g = Math.round(220 + (currentRgb[1] - 220) * bandProximity * 0.72);
        const b = Math.round(220 + (currentRgb[2] - 220) * bandProximity * 0.72);
        const alpha = 0.09 + Math.sin(ratio * Math.PI) * 0.13;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = i % 4 === 0 ? 1.3 : 0.85;

        for (let x = 0; x <= w + stepX; x += stepX) {
          const nx = x / w;
          const elevation =
            Math.sin(nx * 5.4 + t + i * 0.34 + pointer.x * 0.45) * 30 +
            Math.cos(nx * 9.8 - t * 0.8 + i * 0.22) * 15 +
            Math.sin(nx * 2.5 + i * 0.65 - t * 0.5) * 22;
          const y = baseY + elevation;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Faint radar elevation rings + subtle architectural depth ticks
      const cx = w * 0.5 + pointer.x * 16;
      const cy = h * 0.5 + pointer.y * 12;
      const maxR = Math.min(w, h) * 0.48;

      for (let r = 1; r <= 3; r += 1) {
        const ringR = (maxR * r) / 3 + Math.sin(t * 2 + r) * 6;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${Math.round(currentRgb[0])}, ${Math.round(currentRgb[1])}, ${Math.round(currentRgb[2])}, 0.12)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 9]);
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Architectural depth ticks & elevation stamps
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(245, 245, 245, 0.22)';
      ctx.textAlign = 'left';
      const ticks = [
        { x: w * 0.08, y: h * 0.22, label: '+120M // LAT 34°N' },
        { x: w * 0.78, y: h * 0.28, label: 'AZIMUTH 042°' },
        { x: w * 0.12, y: h * 0.76, label: '-040M // HORIZON' },
        { x: w * 0.75, y: h * 0.78, label: 'ELEV +240M' },
      ];
      for (const tick of ticks) {
        const tx = tick.x + pointer.x * 8;
        const ty = tick.y + pointer.y * 8;
        ctx.fillText(`+ ${tick.label}`, tx, ty);
      }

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
