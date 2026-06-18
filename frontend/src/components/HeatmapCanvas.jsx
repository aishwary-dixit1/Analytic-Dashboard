import { useEffect, useRef, useState } from 'react';

const REF_W = 1280;
const REF_H = 800;
const BLOB_RADIUS = 28;

export default function HeatmapCanvas({ clicks }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ w: REF_W, h: REF_H });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !clicks.length) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scaleX = canvas.width / REF_W;
    const scaleY = canvas.height / REF_H;

    clicks.forEach(({ x, y }) => {
      const cx = x * scaleX;
      const cy = y * scaleY;
      const r = BLOB_RADIUS * Math.min(scaleX, scaleY);

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.75)');
      gradient.addColorStop(0.4, 'rgba(251, 146, 60, 0.45)');
      gradient.addColorStop(1, 'rgba(251, 191, 36, 0)');

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    });
  }, [clicks, canvasSize]);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const { width } = entries[0].contentRect;
      const h = Math.round(width * (REF_H / REF_W));
      setCanvasSize({ w: Math.round(width), h });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  if (!clicks.length) return null;

  return (
    <div ref={containerRef} className="relative overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <canvas
        ref={canvasRef}
        width={canvasSize.w}
        height={canvasSize.h}
        className="block h-auto w-full bg-[#f1f5f9]"
        aria-label={`Heatmap showing ${clicks.length} click positions`}
      />
      <div className="flex items-center gap-4 border-t border-gray-200 bg-white px-4 py-2.5 text-[0.78rem] text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500/80" />
          High density
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/60" />
          Low density
        </span>
        <span className="ml-auto font-semibold text-gray-900">{clicks.length} clicks</span>
      </div>
    </div>
  );
}