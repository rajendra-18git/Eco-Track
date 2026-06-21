import { useState } from 'react';

/**
 * Pure SVG Donut/Pie Chart.
 * Eliminates external network dependencies, ensuring charts render offline.
 */
export function EcoPieChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Extract slices (skip headers)
  const slices = data.slice(1).map(([label, val]) => ({
    label,
    value: parseFloat(val) || 0
  })).filter(s => s.value > 0);

  const total = slices.reduce((sum, s) => sum + s.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-full text-xs text-slate-400 dark:text-zinc-500">
        No carbon data available to chart.
      </div>
    );
  }

  // Pre-configured colors matching our styling guidelines
  const colors = ["#10b981", "#0ea5e9", "#f59e0b", "#3b82f6", "#8b5cf6"];
  const r = 50;
  const circumference = 2 * Math.PI * r; // ~314.16

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-full w-full py-4">
      {/* SVG Donut */}
      <div className="relative w-44 h-44">
        <svg viewBox="0 0 120 120" className="w-full h-full transform -rotate-90">
          <circle cx="60" cy="60" r={r} fill="transparent" stroke="#e2e8f0" strokeWidth="12" className="dark:stroke-zinc-800" />
          {slices.map((slice, idx) => {
            const pct = slice.value / total;
            const strokeLength = pct * circumference;
            
            // Calculate starting percentage purely from previous slices
            const prevPctSum = slices.slice(0, idx).reduce((sum, s) => sum + (s.value / total), 0);
            const strokeOffset = -prevPctSum * circumference;
            const color = colors[idx % colors.length];

            const isHovered = hoveredIdx === idx;

            return (
              <circle
                key={slice.label}
                cx="60"
                cy="60"
                r={r}
                fill="transparent"
                stroke={color}
                strokeWidth={isHovered ? 16 : 12}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>
        {/* Core Center Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs text-slate-400 dark:text-zinc-500 uppercase tracking-widest font-bold">Total</span>
          <span className="text-lg font-bold text-slate-800 dark:text-zinc-100">{Math.round(total)} kg</span>
        </div>
      </div>

      {/* Legends list */}
      <div className="flex flex-col gap-2.5 text-xs text-slate-600 dark:text-zinc-400 w-full sm:w-auto">
        {slices.map((slice, idx) => {
          const color = colors[idx % colors.length];
          const pct = Math.round((slice.value / total) * 100);
          const isHovered = hoveredIdx === idx;

          return (
            <div 
              key={slice.label}
              className={`flex items-center gap-2.5 transition-all p-1.5 rounded-lg ${
                isHovered ? 'bg-slate-100 dark:bg-zinc-900 font-semibold text-slate-900 dark:text-zinc-100' : ''
              }`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
              <span className="truncate max-w-[120px]">{slice.label}</span>
              <span className="ml-auto font-bold">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Pure SVG Column/Bar Chart.
 */
export function EcoBarChart({ data = [] }) {
  const bars = data.slice(1).map(([label, val, color]) => ({
    label,
    value: parseFloat(val) || 0,
    color: color || '#10b981'
  }));

  const maxVal = Math.max(...bars.map(b => b.value), 10);
  const height = 150;

  return (
    <div className="flex flex-col justify-end h-full w-full pt-4">
      {/* Columns display */}
      <div className="flex items-end justify-around h-44 border-b border-slate-200 dark:border-zinc-800 px-4 relative">
        {/* Draw subtle grid line coordinates */}
        <div className="absolute left-0 right-0 top-0 border-t border-dashed border-slate-100 dark:border-zinc-900/30" />
        <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-slate-100 dark:border-zinc-900/30" />

        {bars.map((bar, i) => {
          const pct = bar.value / maxVal;
          const barHeight = Math.max(4, pct * height); // min height 4px for visual feedback

          return (
            <div key={i} className="flex flex-col items-center group relative w-full">
              {/* Tooltip on Hover */}
              <div className="absolute bottom-full mb-2 bg-slate-800 dark:bg-zinc-800 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm z-10 whitespace-nowrap">
                {bar.value.toFixed(1)} kg CO₂
              </div>
              
              {/* Colored Rect */}
              <div 
                className="w-8 rounded-t-lg transition-all duration-300 hover:brightness-110 shadow-sm"
                style={{ 
                  height: `${barHeight}px`, 
                  backgroundColor: bar.color 
                }}
              />
            </div>
          );
        })}
      </div>

      {/* X Axis Labels */}
      <div className="flex justify-around text-[10px] text-slate-400 dark:text-zinc-500 py-3 px-4 font-semibold">
        {bars.map((bar, i) => (
          <span key={i} className="truncate max-w-[60px] text-center" title={bar.label}>
            {bar.label.substring(0, 5)}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Pure SVG Line/Area Chart.
 */
export function EcoLineChart({ data = [] }) {
  // Renders a path timeline
  const points = data.slice(1).map(([label, val]) => ({
    label,
    value: parseFloat(val) || 0
  }));

  if (points.length === 0) return null;

  const maxVal = Math.max(...points.map(p => p.value), 10);
  const width = 500;
  const height = 150;
  const padding = 20;

  // Compute point coordinates
  const svgPoints = points.map((p, idx) => {
    const x = padding + (idx / Math.max(1, points.length - 1)) * (width - 2 * padding);
    const y = height - padding - (p.value / maxVal) * (height - 2 * padding);
    return { x, y, value: p.value, label: p.label };
  });

  // Build path string: M x y L x y ...
  let pathD = "";
  if (svgPoints.length > 0) {
    pathD = `M ${svgPoints[0].x} ${svgPoints[0].y} ` + svgPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
  }

  // Build filled area path (adds coordinates to bottom-right and bottom-left)
  let areaD = "";
  if (svgPoints.length > 0) {
    areaD = `${pathD} L ${svgPoints[svgPoints.length - 1].x} ${height - padding} L ${svgPoints[0].x} ${height - padding} Z`;
  }

  return (
    <div className="w-full h-full pt-4 flex flex-col justify-between">
      <div className="flex-1 min-h-[160px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
          <defs>
            <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.00"/>
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#f1f5f9" className="dark:stroke-zinc-900/30" strokeDasharray="4 4" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#f1f5f9" className="dark:stroke-zinc-900/30" strokeDasharray="4 4" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e2e8f0" className="dark:stroke-zinc-800" />

          {/* Area Fill */}
          {areaD && <path d={areaD} fill="url(#area-grad)" />}

          {/* Trend Line */}
          {pathD && <path d={pathD} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

          {/* Data Nodes */}
          {svgPoints.map((pt, i) => (
            <g key={i} className="group cursor-pointer">
              <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#10b981" strokeWidth="2" className="transition-all group-hover:r-5 group-hover:stroke-emerald-600" />
              {/* Tooltip */}
              <rect x={pt.x - 30} y={pt.y - 25} width="60" height="18" rx="4" fill="#1f2937" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <text x={pt.x} y={pt.y - 13} fill="#ffffff" fontSize="8" textAnchor="middle" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-bold">
                {pt.value.toFixed(1)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Axis Labels */}
      <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500 font-semibold px-4 pt-2">
        <span>{points[0]?.label || ''}</span>
        <span>{points[Math.floor(points.length / 2)]?.label || ''}</span>
        <span>{points[points.length - 1]?.label || ''}</span>
      </div>
    </div>
  );
}
