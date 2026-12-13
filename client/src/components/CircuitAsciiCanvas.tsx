import { useEffect, useRef } from 'react';

interface CircuitAsciiCanvasProps {
  className?: string;
}

const CIRCUIT_GLYPHS = ['─', '│', '┌', '┐', '└', '┘', '┼', '·', '0', '1', '+'] as const;

export function CircuitAsciiCanvas({ className = '' }: CircuitAsciiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const pointer = { x: -999, y: -999, targetX: -999, targetY: -999, pulseTime: -10 };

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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      pointer.targetX = (e.clientX - rect.left) * dpr;
      pointer.targetY = (e.clientY - rect.top) * dpr;
      pointer.pulseTime = performance.now() * 0.001;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();

    const draw = (now: number) => {
      if (disposed) return;
      updateSize();

      const t = (now - startTime) * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      if (pointer.x < 0 && pointer.targetX > 0) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      } else if (pointer.targetX > 0) {
        pointer.x += (pointer.targetX - pointer.x) * 0.14;
        pointer.y += (pointer.targetY - pointer.y) * 0.14;
      }

      ctx.fillStyle = '#0D1015';
      ctx.fillRect(0, 0, w, h);

      const cellSize = Math.max(26, Math.floor(Math.min(w, h) / 26));
      const cols = Math.ceil(w / cellSize);
      const rows = Math.ceil(h / cellSize);

      ctx.font = `500 ${Math.floor(cellSize * 0.52)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const rippleRadius = ((now * 0.001 - pointer.pulseTime) * 260) % 420;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = c * cellSize + cellSize * 0.5;
          const y = r * cellSize + cellSize * 0.5;

          const hash = Math.abs(Math.sin(c * 19.31 + r * 43.17)) * 1000;
          const isHorizontalBus = r % 3 === 1;
          const isVerticalBus = c % 4 === 2;

          let glyph = CIRCUIT_GLYPHS[Math.floor(hash) % CIRCUIT_GLYPHS.length] ?? '·';
          if (isHorizontalBus && isVerticalBus) glyph = '┼';
          else if (isHorizontalBus) glyph = Math.floor(hash) % 5 === 0 ? '0' : '─';
          else if (isVerticalBus) glyph = Math.floor(hash) % 5 === 0 ? '1' : '│';
          else if (Math.floor(hash) % 13 === 0) glyph = '+';

          // Signal packets traveling along orthogonal circuit lanes
          const hPacket = Math.exp(-Math.pow(((c - t * 9.5 + (r % 5) * 4) % 24) - 12, 2) * 0.18);
          const vPacket = Math.exp(-Math.pow(((r - t * 7.2 + (c % 4) * 5) % 20) - 10, 2) * 0.22);
          const packet = Math.max(isHorizontalBus ? hPacket : 0, isVerticalBus ? vPacket : 0);

          // Cursor voltage node proximity + ripple
          const dist = pointer.x >= 0 ? Math.hypot(x - pointer.x, y - pointer.y) : 9999;
          const nodeEnergy = Math.exp(-dist / (cellSize * 5.2));
          const ripple = Math.exp(-Math.pow(dist - rippleRadius, 2) / 1400) * 0.45;

          const energy = Math.min(1, packet * 0.72 + nodeEnergy * 0.85 + ripple);

          if (energy > 0.72) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.34 + energy * 0.22).toFixed(3)})`;
          } else if (energy > 0.34) {
            ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 + energy * 0.24).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(26, 92, 255, ${(0.14 + energy * 0.28).toFixed(3)})`;
          }

          ctx.fillText(glyph, x, y);
        }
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
