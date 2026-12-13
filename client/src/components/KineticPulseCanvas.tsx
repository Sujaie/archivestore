import { useEffect, useRef } from 'react';

interface KineticPulseCanvasProps {
  className?: string;
}

export function KineticPulseCanvas({ className = '' }: KineticPulseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let lastScrollY = window.scrollY;
    let scrollEnergy = 0;

    const pointer = {
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      speed: 0,
    };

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
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = e.clientY / Math.max(window.innerHeight, 1);
      pointer.vx = nx - pointer.x;
      pointer.vy = ny - pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.speed = Math.min(1.8, pointer.speed + Math.hypot(pointer.vx, pointer.vy) * 14);
    };

    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollEnergy = Math.min(1.6, scrollEnergy + dy * 0.015);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const startTime = performance.now();

    const ribbons = [
      { color: 'rgba(74, 14, 78, 0.22)', freq: 2.1, speed: 1.6, amp: 44, yRatio: 0.34 },
      { color: 'rgba(124, 58, 237, 0.18)', freq: 2.8, speed: 2.1, amp: 52, yRatio: 0.44 },
      { color: 'rgba(56, 189, 248, 0.22)', freq: 3.4, speed: 2.4, amp: 38, yRatio: 0.54 },
      { color: 'rgba(192, 132, 252, 0.24)', freq: 2.4, speed: 1.9, amp: 48, yRatio: 0.64 },
      { color: 'rgba(74, 14, 78, 0.16)', freq: 4.0, speed: 2.7, amp: 30, yRatio: 0.74 },
    ];

    const draw = (now: number) => {
      if (disposed) return;
      updateSize();

      const t = reducedMotion ? 0 : (now - startTime) * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      pointer.speed *= 0.93;
      scrollEnergy *= 0.92;

      // 72 BPM athletic rhythmic surge (1.2 Hz)
      const bpmPhase = (t * 1.2) % 1;
      const heartbeatSurge =
        Math.exp(-Math.pow((bpmPhase - 0.18) * 10, 2)) * 0.55 +
        Math.exp(-Math.pow((bpmPhase - 0.34) * 14, 2)) * 0.32;

      const energyGain = 1 + heartbeatSurge + pointer.speed * 0.75 + scrollEnergy * 0.65;

      ctx.fillStyle = '#EEF0F7';
      ctx.fillRect(0, 0, w, h);

      const stepX = Math.max(16, Math.floor(w / 72));

      for (let rIdx = 0; rIdx < ribbons.length; rIdx += 1) {
        const rib = ribbons[rIdx]!;
        ctx.beginPath();
        ctx.strokeStyle = rib.color;
        ctx.lineWidth = 2.2;

        const baseY = h * rib.yRatio;
        for (let x = 0; x <= w + stepX; x += stepX) {
          const nx = x / w;
          const cursorDist = Math.abs(nx - pointer.x);
          const cursorDeflect = Math.exp(-cursorDist * 7) * (pointer.y - 0.5) * 90;

          const wave =
            Math.sin(nx * Math.PI * rib.freq + t * rib.speed + rIdx) * rib.amp * energyGain +
            Math.cos(nx * Math.PI * 5.2 - t * 1.4 + rIdx) * 14 * energyGain;

          const y = baseY + wave + cursorDeflect;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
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
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}
