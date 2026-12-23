// Small bar chart of the last few WPM scores (plain SVG, no chart library needed).
// data: [{ wpm }]  oldest -> newest. The newest bar is highlighted.

const W = 480;
const H = 150;
const TOP = 24;
const BOTTOM = 24;

export const ProgressChart = ({ data }) => {
  const n = data.length;
  if (n < 2) return null;

  const max = Math.max(10, ...data.map((d) => d.wpm));
  const chartH = H - TOP - BOTTOM;
  const gap = 12;
  const barW = Math.min(44, (W - 16 - gap * (n - 1)) / n);
  const totalW = n * barW + (n - 1) * gap;
  const startX = (W - totalW) / 2;
  const average = Math.round(data.reduce((sum, d) => sum + d.wpm, 0) / n);

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={`WPM of your last ${n} tests: ${data.map((d) => d.wpm).join(", ")}`}
        style={{ maxHeight: 190 }}
      >
        <line x1="0" x2={W} y1={H - BOTTOM} y2={H - BOTTOM} stroke="#C7D6EA" strokeWidth="1" />
        {data.map((d, i) => {
          const h = Math.max(3, (d.wpm / max) * chartH);
          const x = startX + i * (barW + gap);
          const y = H - BOTTOM - h;
          const isLatest = i === n - 1;
          const ago = n - 1 - i;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx="5"
                fill={isLatest ? "dodgerblue" : "#A9CFFB"}
              />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A5F">
                {d.wpm}
              </text>
              <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="#94A3B8">
                {ago === 0 ? "now" : `-${ago}`}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ textAlign: "center", fontSize: "0.9rem", color: "#64748B" }}>
        Last {n} tests, average <strong style={{ color: "#1E3A5F" }}>{average} WPM</strong>
      </div>
    </div>
  );
};
