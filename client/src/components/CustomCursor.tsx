import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type CursorMode = 'default' | 'tune' | 'inspect' | 'bag' | 'crosshair';

const MODE_LABELS: Record<Exclude<CursorMode, 'default' | 'crosshair'>, string> = {
  tune: '[ TUNE IN ]',
  inspect: '[ INSPECT ]',
  bag: '[ + BAG ]',
};

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const updatePointer = () => {
      setIsFinePointer(mq.matches);
      if (!mq.matches) {
        setHasMoved(false);
        document.body.classList.remove('has-custom-cursor');
      }
    };

    updatePointer();
    mq.addEventListener('change', updatePointer);

    return () => {
      mq.removeEventListener('change', updatePointer);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  useEffect(() => {
    if (!isFinePointer || !cursorRef.current) return;

    const el = cursorRef.current;
    gsap.set(el, { xPercent: -50, yPercent: -50 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.18, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.18, ease: 'power3.out' });

    const onMouseMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      if (!document.body.classList.contains('has-custom-cursor')) {
        document.body.classList.add('has-custom-cursor');
      }
      setHasMoved(true);

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest<HTMLElement>('[data-cursor]');
      const nextMode = (cursorHost?.dataset.cursor as CursorMode | undefined) ?? 'default';
      setMode((prev) => (prev === nextMode ? prev : nextMode));
    };

    const onMouseLeave = () => {
      setHasMoved(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.body.classList.remove('has-custom-cursor');
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  const isPill = mode === 'tune' || mode === 'inspect' || mode === 'bag';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[9999] transition-opacity duration-150 ${
        hasMoved ? 'opacity-100' : 'opacity-0'
      } ${isPill ? 'mix-blend-normal' : 'mix-blend-difference'}`}
    >
      {isPill ? (
        <div className="flex items-center justify-center rounded-full border border-white/25 bg-[#0D0D0D] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-[#FFFFFF] shadow-lg">
          {MODE_LABELS[mode]}
        </div>
      ) : mode === 'crosshair' ? (
        <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FFFFFF] font-mono text-sm text-[#FFFFFF]">
          ⊕
        </div>
      ) : (
        <div className="flex h-5 w-5 items-center justify-center rounded-full border border-[#FFFFFF]">
          <div className="h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" />
        </div>
      )}
    </div>
  );
}
