import { useMemo } from 'react';

interface SkuBarcodeProps {
  sku: string;
  className?: string;
}

export function SkuBarcode({ sku, className = '' }: SkuBarcodeProps) {
  const bars = useMemo(() => {
    const result: Array<{ x: number; w: number }> = [];
    let cursor = 0;

    // Start guard pattern
    result.push({ x: cursor, w: 2 });
    cursor += 4;
    result.push({ x: cursor, w: 1 });
    cursor += 3;

    for (let i = 0; i < sku.length; i += 1) {
      const code = sku.charCodeAt(i);
      const b1 = (code % 3) + 1;
      const g1 = ((code >> 2) % 2) + 1;
      const b2 = ((code >> 4) % 3) + 1;
      const g2 = ((code >> 1) % 2) + 1;

      result.push({ x: cursor, w: b1 });
      cursor += b1 + g1;
      result.push({ x: cursor, w: b2 });
      cursor += b2 + g2;
    }

    // Stop guard pattern
    result.push({ x: cursor, w: 2 });
    cursor += 4;
    result.push({ x: cursor, w: 1 });
    cursor += 2;

    return { bars: result, totalWidth: cursor };
  }, [sku]);

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <svg
        viewBox={`0 0 ${bars.totalWidth} 28`}
        className="h-7 w-full"
        preserveAspectRatio="none"
        aria-label={`Barcode ${sku}`}
      >
        {bars.bars.map((bar, idx) => (
          <rect
            key={`${sku}-${idx}`}
            x={bar.x}
            y={0}
            width={bar.w}
            height={28}
            fill="currentColor"
          />
        ))}
      </svg>
      <span className="font-mono text-[9px] tracking-[0.26em] uppercase opacity-75">{sku}</span>
    </div>
  );
}
