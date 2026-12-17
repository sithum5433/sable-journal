import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eraser,
  Highlighter,
  Paintbrush,
  PenTool as PenIcon,
  Feather,
  Undo2,
  Trash2,
  Hand,
  Download,
} from 'lucide-react';
import type { InkPoint, InkStroke, PaperStyle, PenTool } from '../types/journal';

interface StylusCanvasProps {
  strokes: InkStroke[];
  paperStyle: PaperStyle;
  onChange: (strokes: InkStroke[]) => void;
  height?: number;
}

const INK_COLORS = [
  { name: 'Oxblood', hex: '#521C27' },
  { name: 'Espresso', hex: '#2A1B18' },
  { name: 'Forest Sage', hex: '#354C40' },
  { name: 'Midnight', hex: '#1E2A4A' },
  { name: 'Amber Gold', hex: '#B37F38' },
  { name: 'Rose Blush', hex: '#B84B59' },
];

const TOOLS: { id: PenTool; label: string; icon: React.ReactNode }[] = [
  { id: 'fountain', label: 'Fountain', icon: <Feather className="h-3.5 w-3.5" /> },
  { id: 'pen', label: 'Fineliner', icon: <PenIcon className="h-3.5 w-3.5" /> },
  { id: 'brush', label: 'Brush', icon: <Paintbrush className="h-3.5 w-3.5" /> },
  { id: 'highlighter', label: 'Highlight', icon: <Highlighter className="h-3.5 w-3.5" /> },
  { id: 'eraser', label: 'Eraser', icon: <Eraser className="h-3.5 w-3.5" /> },
];

function drawStroke(ctx: CanvasRenderingContext2D, stroke: InkStroke, width: number, height: number) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stroke.tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
  } else if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = stroke.color;
  } else if (stroke.tool === 'brush') {
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = stroke.color;
  } else {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = stroke.color;
  }

  if (pts.length === 1) {
    const p = pts[0];
    const r = Math.max(1, (stroke.size * (0.4 + p.pressure * 0.9)) / 2);
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, r, 0, Math.PI * 2);
    ctx.fillStyle = stroke.tool === 'eraser' ? '#000' : stroke.color;
    ctx.fill();
    ctx.restore();
    return;
  }

  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1] ?? curr;

    const p0x = prev.x * width;
    const p0y = prev.y * height;
    const p1x = curr.x * width;
    const p1y = curr.y * height;
    const midX = (p1x + next.x * width) / 2;
    const midY = (p1y + next.y * height) / 2;

    const pressure = (prev.pressure + curr.pressure) / 2;
    let factor = 0.5 + pressure * 0.95;
    if (stroke.tool === 'pen') factor = 0.75 + pressure * 0.35;
    if (stroke.tool === 'brush') factor = 0.4 + pressure * 1.45;
    if (stroke.tool === 'highlighter') factor = 2.6;
    if (stroke.tool === 'eraser') factor = 2.2;

    ctx.lineWidth = Math.max(0.8, stroke.size * factor);
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(p1x, p1y, midX, midY);
    ctx.stroke();
  }

  ctx.restore();
}

export const StylusCanvas: React.FC<StylusCanvasProps> = ({
  strokes,
  paperStyle,
  onChange,
  height = 380,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeStrokeRef = useRef<InkStroke | null>(null);
  const isDrawingRef = useRef(false);

  const [tool, setTool] = useState<PenTool>('fountain');
  const [color, setColor] = useState('#521C27');
  const [size, setSize] = useState(3.2);
  const [penOnly, setPenOnly] = useState(false);
  const [lastPointerType, setLastPointerType] = useState<string>('ready');
  const [lastPressure, setLastPressure] = useState<number>(0);

  const renderAll = useCallback(
    (extraStroke?: InkStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      for (const s of strokes) {
        drawStroke(ctx, s, cssW, cssH);
      }
      if (extraStroke) {
        drawStroke(ctx, extraStroke, cssW, cssH);
      }
      ctx.restore();
    },
    [strokes]
  );

  // Resize observer for crisp HiDPI canvas on tablets & desktops
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${height}px`;
      renderAll();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [height, renderAll]);

  useEffect(() => {
    renderAll();
  }, [strokes, renderAll]);

  const toNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): InkPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    // PointerEvent.pressure is 0.5 for mice without pressure, 0..1 for Apple Pencil / S-Pen
    const pressure = e.pointerType === 'pen' ? Math.max(0.08, e.pressure) : e.pressure > 0 ? e.pressure : 0.5;
    return {
      x,
      y,
      pressure,
      tiltX: e.tiltX,
      tiltY: e.tiltY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setLastPointerType(e.pointerType);
    if (penOnly && e.pointerType !== 'pen') {
      return; // Palm rejection: let touch scroll naturally
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = toNormalizedPoint(e);
    setLastPressure(pt.pressure);

    activeStrokeRef.current = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color,
      size,
      points: [pt],
    };
    renderAll(activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    if (penOnly && e.pointerType !== 'pen') return;

    const coalesced = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    for (const ce of coalesced) {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (ce.clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (ce.clientY - rect.top) / rect.height));
      const pressure =
        e.pointerType === 'pen' ? Math.max(0.08, ce.pressure) : ce.pressure > 0 ? ce.pressure : 0.5;
      activeStrokeRef.current.points.push({ x, y, pressure });
      setLastPressure(pressure);
    }
    renderAll(activeStrokeRef.current);
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    isDrawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    onChange([...strokes, finished]);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    onChange(strokes.slice(0, -1));
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    onChange([]);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `sable-sketch-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const paperClass =
    paperStyle === 'lined'
      ? 'paper-lined'
      : paperStyle === 'dotted'
        ? 'paper-dotted'
        : paperStyle === 'grid'
          ? 'paper-grid'
          : '';

  return (
    <div className="rounded-2xl border border-[#3A1D1B]/15 bg-[#FBF7F0] shadow-inner overflow-hidden">
      {/* Stylus Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3A1D1B]/10 bg-[#F3ECE0] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              title={t.label}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                tool === t.id
                  ? 'bg-[#3A111A] text-[#F5EFE6] shadow-sm'
                  : 'text-[#543E39] hover:bg-[#3A111A]/10'
              }`}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Ink Colors */}
        <div className="flex items-center gap-1.5">
          {INK_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => {
                setColor(c.hex);
                if (tool === 'eraser') setTool('fountain');
              }}
              title={c.name}
              className={`h-5 w-5 rounded-full border transition-transform ${
                color === c.hex && tool !== 'eraser'
                  ? 'scale-125 border-[#3A111A] ring-2 ring-[#3A111A]/25'
                  : 'border-black/15 hover:scale-110'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        {/* Nib Size + Palm Rejection + Actions */}
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={1.2}
            max={9}
            step={0.4}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            title="Nib size"
            className="w-16 accent-[#521C27]"
          />

          <button
            type="button"
            onClick={() => setPenOnly((v) => !v)}
            title="Palm Rejection: Only Stylus/Pen draws; fingers scroll"
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              penOnly
                ? 'bg-[#521C27] text-[#F5EFE6]'
                : 'border border-[#3A1D1B]/15 bg-white/70 text-[#543E39] hover:bg-white'
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{penOnly ? 'Pen-Only' : 'Touch+Pen'}</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            title="Undo last stroke"
            className="rounded-lg p-1.5 text-[#543E39] hover:bg-black/5 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            title="Clear canvas"
            className="rounded-lg p-1.5 text-[#543E39] hover:bg-black/5 disabled:opacity-35"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            title="Export ink sketch as PNG"
            className="rounded-lg p-1.5 text-[#543E39] hover:bg-black/5"
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Drawing Surface */}
      <div ref={containerRef} className={`relative w-full ${paperClass}`}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className={`block w-full cursor-crosshair ${
            penOnly ? 'stylus-pen-only' : 'stylus-surface'
          }`}
          style={{ height }}
        />
        {strokes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <p className="font-handwriting text-2xl text-[#7B655F]/55">
              Write or sketch freely with Apple Pencil, S-Pen, or mouse…
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#8E7A74]/60">
              Pressure & tilt sensitive · {penOnly ? 'Palm rejection active' : 'Touch & Stylus enabled'}
            </p>
          </div>
        )}
      </div>

      {/* Live Telemetry Footer */}
      <div className="flex items-center justify-between border-t border-[#3A1D1B]/10 bg-[#F7F1E7] px-3 py-1.5 text-[11px] text-[#7B655F]">
        <span>
          Input: <strong className="font-medium text-[#3A111A]">{lastPointerType}</strong> · Pressure:{' '}
          <strong className="font-medium text-[#3A111A]">{Math.round(lastPressure * 100)}%</strong>
        </span>
        <span>{strokes.length} {strokes.length === 1 ? 'stroke' : 'strokes'} saved locally</span>
      </div>
    </div>
  );
};
