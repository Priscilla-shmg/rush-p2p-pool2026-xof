import React, { useRef, useEffect, useState } from "react";

/**
 * LiveChart — canvas animated chart
 * @param {Array} data — [{value: number, time: number}]
 * @param {string} color — hex color
 * @param {string} unit — suffix for tooltip
 * @param {number} height
 */
export default function LiveChart({ data = [], color = "#00c882", unit = "", height = 180 }) {
  const canvasRef = useRef(null);
  const [hover, setHover] = useState(null); // { x, y, value, time }
  const [dims, setDims] = useState({ w: 0, h: 0 });

  // Resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      setDims({ w: canvas.offsetWidth, h: canvas.offsetHeight });
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const PAD_L = 50, PAD_R = 12, PAD_T = 12, PAD_B = 24;
    const cw = w - PAD_L - PAD_R;
    const ch = h - PAD_T - PAD_B;

    const vals = data.map(d => d.value);
    const min = Math.min(...vals) * 0.9985;
    const max = Math.max(...vals) * 1.0015;
    const range = max - min || 1;

    const toX = (i) => PAD_L + (i / (data.length - 1)) * cw;
    const toY = (v) => PAD_T + ((max - v) / range) * ch;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Horizontal grid
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 0.5;
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.font = "9px 'Space Mono', monospace";
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = PAD_T + (ch * i / 4);
      ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(w - PAD_R, y); ctx.stroke();
      const val = max - (range * i / 4);
      if (val >= 1000) ctx.fillText(Math.round(val).toLocaleString("fr"), PAD_L - 6, y + 3);
      else ctx.fillText(val.toFixed(4), PAD_L - 6, y + 3);
    }

    // Points
    const points = data.map((d, i) => ({ x: toX(i), y: toY(d.value) }));

    // Gradient fill under curve
    const grad = ctx.createLinearGradient(0, PAD_T, 0, h);
    grad.addColorStop(0, color + "25");
    grad.addColorStop(0.7, color + "08");
    grad.addColorStop(1, "transparent");

    ctx.beginPath();
    ctx.moveTo(points[0].x, h - PAD_B);
    ctx.lineTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1], c = points[i];
      const mx = (p.x + c.x) / 2;
      ctx.bezierCurveTo(mx, p.y, mx, c.y, c.x, c.y);
    }
    ctx.lineTo(points[points.length - 1].x, h - PAD_B);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1], c = points[i];
      const mx = (p.x + c.x) / 2;
      ctx.bezierCurveTo(mx, p.y, mx, c.y, c.x, c.y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glow dot on last point
    const last = points[points.length - 1];
    ctx.beginPath(); ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(last.x, last.y, 10, 0, Math.PI * 2);
    ctx.fillStyle = color + "20"; ctx.fill();
    ctx.beginPath(); ctx.arc(last.x, last.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = color + "0a"; ctx.fill();

    // Time labels
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.font = "8px monospace";
    ctx.textAlign = "center";
    const step = Math.max(1, Math.floor(data.length / 6));
    for (let i = 0; i < data.length; i += step) {
      const t = new Date(data[i].time);
      ctx.fillText(t.toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit", second: "2-digit" }), points[i].x, h - 4);
    }

    // Hover line
    if (hover) {
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(hover.x, PAD_T); ctx.lineTo(hover.x, h - PAD_B); ctx.stroke();
      ctx.setLineDash([]);

      // Tooltip dot
      ctx.beginPath(); ctx.arc(hover.x, hover.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff"; ctx.fill();
      ctx.beginPath(); ctx.arc(hover.x, hover.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
    }
  }, [data, color, hover, dims]);

  const handleMove = (e) => {
    if (data.length < 2) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const PAD_L = 50, PAD_R = 12;
    const cw = rect.width - PAD_L - PAD_R;
    const idx = Math.round(((mx - PAD_L) / cw) * (data.length - 1));
    if (idx >= 0 && idx < data.length) {
      const vals = data.map(d => d.value);
      const min = Math.min(...vals) * 0.9985;
      const max = Math.max(...vals) * 1.0015;
      const range = max - min || 1;
      const PAD_T = 12, ch = rect.height - PAD_T - 24;
      setHover({
        x: PAD_L + (idx / (data.length - 1)) * cw,
        y: PAD_T + ((max - data[idx].value) / range) * ch,
        value: data[idx].value,
        time: data[idx].time,
      });
    }
  };

  return (
    <div style={{ position: "relative" }}>
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height, display: "block", cursor: "crosshair" }}
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
      />
      {/* Tooltip overlay */}
      {hover && (
        <div style={{
          position: "absolute",
          left: Math.min(hover.x, (dims.w || 300) - 140),
          top: Math.max(hover.y - 50, 4),
          background: "rgba(10,18,16,0.95)",
          border: `1px solid ${color}40`,
          borderRadius: 8, padding: "6px 10px",
          fontFamily: "var(--mono)", fontSize: "0.72rem",
          color: "#fff", pointerEvents: "none",
          boxShadow: `0 4px 20px rgba(0,0,0,0.4)`,
          whiteSpace: "nowrap",
        }}>
          <div style={{ color, fontWeight: 700, marginBottom: 2 }}>
            {hover.value >= 1000
              ? Math.round(hover.value).toLocaleString("fr")
              : hover.value.toFixed(6)
            } {unit}
          </div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.6rem" }}>
            {new Date(hover.time).toLocaleTimeString("fr")}
          </div>
        </div>
      )}
      {data.length < 2 && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-dim)", fontSize: ".82rem", gap: 8,
        }}>
          <span className="spinner" /> Collecte des données...
        </div>
      )}
    </div>
  );
}
