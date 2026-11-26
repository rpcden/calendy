import { useId } from "react";
import { getTheme, type Theme } from "@/lib/themes";
import { MONTHS } from "@/lib/format";

type Props = {
  themeId: string;
  variant?: "wall" | "desk";
  month?: number; // 0-11
  year?: number;
  title?: string;
  subtitle?: string;
  photo?: string;
  className?: string;
};

function monthGrid(year: number, month: number) {
  return {
    first: new Date(year, month, 1).getDay(),
    days: new Date(year, month + 1, 0).getDate(),
  };
}

/** Month-specific artwork drawn inside a w × h box. Each theme moves a little every month. */
function Art({ t, w, h, m }: { t: Theme; w: number; h: number; m: number }) {
  const [bg, c1, c2, c3] = t.art;
  const s = w; // base unit

  switch (t.id) {
    case "tidal": {
      const cx = w * (0.2 + 0.6 * (m / 11));
      const cy = h * 1.08;
      const palette = [c1, c2, c3];
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {Array.from({ length: 9 }, (_, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={h * 1.2 - i * h * 0.14}
              fill={i % 2 === 0 ? palette[(i / 2) % 3 | 0] : bg}
            />
          ))}
        </g>
      );
    }
    case "afterglow": {
      const cx = w * (0.28 + 0.44 * (m / 11));
      const cy = h * 0.5;
      const r = s * 0.34;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          <circle cx={w * 0.82} cy={h * 0.18} r={s * 0.05} fill={c3} />
          <circle cx={cx} cy={cy} r={s * 0.44} fill="none" stroke={c2} strokeWidth={s * 0.02} />
          <circle cx={cx} cy={cy} r={r} fill={c1} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={cx - r - 4}
              y={cy + r * 0.1 + i * r * 0.17}
              width={r * 2 + 8}
              height={1.5 + i * 1.6}
              fill={bg}
            />
          ))}
          <rect x={0} y={h * 0.84} width={w} height={h * 0.05} fill={c2} />
          <rect x={0} y={h * 0.92} width={w} height={h * 0.03} fill={c3} />
        </g>
      );
    }
    case "monolith": {
      const off = (m % 4) * (w * 0.04);
      const slabH = h * 0.2;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          <rect x={w * 0.08 + off} y={h - slabH} width={w * 0.78} height={slabH} fill={c1} />
          <rect x={w * 0.22 - off * 0.5} y={h - slabH * 2 - 4} width={w * 0.52} height={slabH} fill={c2} />
          <rect x={w * 0.34 + off} y={h - slabH * 3 - 8} width={w * 0.32} height={slabH} fill={c3} />
          <rect x={w * 0.14} y={h - slabH * 4 - 12} width={w * 0.36} height={slabH} fill={c1} opacity={m % 2 ? 1 : 0.0} />
          <circle cx={w * 0.78} cy={h * 0.2} r={s * 0.07} fill={c1} />
        </g>
      );
    }
    case "static": {
      const cols = 13;
      const rows = Math.ceil((h / w) * cols) + 1;
      const step = w / cols;
      const ox = m % 2 ? w * 0.92 : w * 0.08;
      const oy = h * 0.88;
      const maxD = Math.hypot(w, h) * 0.95;
      const dots: React.ReactNode[] = [];
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = i * step;
          const y = j * step;
          const d = Math.hypot(x - ox, y - oy);
          const r = Math.max(0, (1 - d / maxD) * step * 0.62);
          if (r > 0.4) dots.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={r} fill={c1} />);
        }
      }
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {dots}
          <circle cx={ox} cy={h * 0.25} r={s * 0.11} fill={c2} />
        </g>
      );
    }
    case "ember": {
      const cols = 3;
      const size = w / cols;
      const rows = Math.ceil(h / size);
      const palette = [c1, c2, c3];
      const tiles: React.ReactNode[] = [];
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const rot = ((i + j + m) % 4) * 90;
          const x = i * size;
          const y = j * size;
          tiles.push(
            <path
              key={`${i}-${j}`}
              d={`M${x} ${y} H${x + size} A${size} ${size} 0 0 1 ${x} ${y + size} Z`}
              transform={`rotate(${rot} ${x + size / 2} ${y + size / 2})`}
              fill={palette[(i * 2 + j + m) % 3]}
            />,
          );
        }
      }
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {tiles}
        </g>
      );
    }
    case "pitch": {
      const stripe = w / 14;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={i * stripe} y={0} width={stripe * 0.92} height={h} fill={i % 2 ? c1 : c2} opacity={0.5 + (m % 3) * 0.08} />
          ))}
          <circle cx={w * (0.3 + m * 0.04)} cy={h * 0.35} r={s * 0.11} fill={c3} />
          <rect x={w * 0.72} y={h * 0.12} width={s * 0.04} height={h * 0.55} fill={c3} opacity={0.7} />
          <rect x={w * 0.2} y={h * 0.08} width={s * 0.04} height={h * 0.48} fill={c3} opacity={0.45} />
        </g>
      );
    }
    case "crease": {
      const cx = w * (0.25 + 0.5 * (m / 11));
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {Array.from({ length: 5 }, (_, i) => (
            <path
              key={i}
              d={`M${cx - s * 0.35} ${h * 0.2 + i * h * 0.12} Q${cx + s * 0.15} ${h * 0.35 + i * h * 0.1} ${cx + s * 0.45} ${h * 0.75}`}
              fill="none"
              stroke={c1}
              strokeWidth={2.2 + i * 0.4}
            />
          ))}
          <circle cx={cx} cy={h * 0.55} r={s * 0.09} fill={c2} />
        </g>
      );
    }
    case "floodlight": {
      const lx = w * (0.15 + (m % 4) * 0.2);
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          <polygon points={`${lx},${h * 0.05} ${w * 0.95},${h * 0.95} ${w * 0.05},${h * 0.95}`} fill={c1} opacity={0.22} />
          <polygon points={`${lx},${h * 0.05} ${lx + w * 0.35},${h * 0.95} ${lx - w * 0.2},${h * 0.95}`} fill={c2} opacity={0.35} />
          <rect x={lx - 4} y={0} width={8} height={h * 0.08} fill={c3} />
        </g>
      );
    }
    case "trophy": {
      const tcx = w * 0.5;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          <rect x={w * 0.22} y={h * 0.62} width={w * 0.56} height={h * 0.08} fill={c1} />
          <path d={`M${tcx - s * 0.2} ${h * 0.62} Q${tcx - s * 0.28} ${h * 0.2} ${tcx} ${h * 0.18} Q${tcx + s * 0.28} ${h * 0.2} ${tcx + s * 0.2} ${h * 0.62} Z`} fill={c2} />
          <rect x={tcx - s * 0.04} y={h * 0.7} width={s * 0.08} height={h * 0.12} fill={c3} />
        </g>
      );
    }
    case "powercore": {
      const cx = w * 0.5;
      const cy = h * 0.52;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {[0.45, 0.32, 0.2, 0.1].map((r, i) => (
            <circle key={i} cx={cx} cy={cy} r={s * r} fill="none" stroke={i % 2 ? c1 : c2} strokeWidth={2 + i} opacity={0.9} />
          ))}
          <circle cx={cx} cy={cy} r={s * 0.06} fill={c3} />
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} cx={cx + Math.cos((i + m) * 0.9) * s * 0.35} cy={cy + Math.sin((i + m) * 0.9) * s * 0.25} r={2.5} fill={c3} />
          ))}
        </g>
      );
    }
    case "sentinel": {
      const blocks = [0.55, 0.38, 0.72, 0.3, 0.48, 0.65, 0.42];
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {blocks.map((bh, i) => (
            <rect key={i} x={i * (w / 7)} y={h * (1 - bh)} width={w / 7 - 2} height={h * bh} fill={i % 2 ? c1 : c2} opacity={0.85} />
          ))}
          <polygon points={`${w * 0.7},${h * 0.15} ${w * 0.85},${h * 0.35} ${w * 0.55},${h * 0.35}`} fill={c3} />
        </g>
      );
    }
    case "comicburst": {
      const cx = w * (0.35 + (m % 3) * 0.12);
      const cy = h * 0.45;
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(i * 0.45) * w} y2={cy + Math.sin(i * 0.45) * h} stroke={c1} strokeWidth={2} opacity={0.4} />
          ))}
          <circle cx={cx} cy={cy} r={s * 0.22} fill={c2} />
          <circle cx={cx} cy={cy} r={s * 0.12} fill={c3} />
        </g>
      );
    }
    case "maskmotion": {
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {Array.from({ length: 18 }, (_, i) => (
            <rect
              key={i}
              x={-w * 0.2 + i * w * 0.08}
              y={h * 0.1 + (i + m) * 4}
              width={w * 0.55}
              height={3 + (i % 3)}
              fill={i % 2 ? c1 : c2}
              opacity={0.35 + (i % 4) * 0.1}
              transform={`rotate(-28 ${w * 0.4} ${h * 0.5})`}
            />
          ))}
          <path d={`M${w * 0.25} ${h * 0.32} Q${w * 0.5} ${h * 0.2} ${w * 0.75} ${h * 0.38} L${w * 0.68} ${h * 0.55} Q${w * 0.5} ${h * 0.72} ${w * 0.32} ${h * 0.55} Z`} fill={c3} opacity={0.85} />
        </g>
      );
    }
    case "orbit":
    default: {
      const cx = w * 0.52;
      const cy = h * 0.54;
      const radii = [s * 0.17, s * 0.3, s * 0.43, s * 0.58];
      const a = (m * 30 * Math.PI) / 180;
      const planet = (r: number, k: number) => ({
        x: cx + r * Math.cos(a * (1 + k * 0.5) + k * 2),
        y: cy + r * Math.sin(a * (1 + k * 0.5) + k * 2),
      });
      const p1 = planet(radii[0], 0);
      const p2 = planet(radii[1], 1);
      const p3 = planet(radii[3], 2);
      return (
        <g>
          <rect width={w} height={h} fill={bg} />
          {radii.map((r, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={c1} strokeWidth={1.4} opacity={0.85} />
          ))}
          <circle cx={cx} cy={cy} r={s * 0.07} fill={c1} />
          <circle cx={p1.x} cy={p1.y} r={s * 0.025} fill={c3} />
          <circle cx={p2.x} cy={p2.y} r={s * 0.05} fill={c2} />
          <circle cx={p3.x} cy={p3.y} r={s * 0.035} fill={c3} />
        </g>
      );
    }
  }
}

function DateGrid({
  t,
  year,
  month,
  x0,
  y0,
  colW,
  rowH,
  fontSize,
}: {
  t: Theme;
  year: number;
  month: number;
  x0: number;
  y0: number;
  colW: number;
  rowH: number;
  fontSize: number;
}) {
  const { first, days } = monthGrid(year, month);
  const letters = ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <g>
      {letters.map((l, i) => (
        <text
          key={i}
          x={x0 + colW / 2 + i * colW}
          y={y0}
          textAnchor="middle"
          fontSize={fontSize * 0.72}
          fontWeight={600}
          fill={t.muted}
        >
          {l}
        </text>
      ))}
      {Array.from({ length: days }, (_, d) => {
        const idx = first + d;
        const col = idx % 7;
        const row = Math.floor(idx / 7);
        return (
          <text
            key={d}
            x={x0 + colW / 2 + col * colW}
            y={y0 + rowH * 1.1 + row * rowH}
            textAnchor="middle"
            fontSize={fontSize}
            fontWeight={col === 0 ? 800 : 500}
            fill={col === 0 ? t.accent : t.ink}
          >
            {d + 1}
          </text>
        );
      })}
    </g>
  );
}

export default function CalendarArt({
  themeId,
  variant = "wall",
  month = 0,
  year = 2027,
  title,
  subtitle,
  photo,
  className,
}: Props) {
  const t = getTheme(themeId);
  const clipId = useId().replace(/:/g, "");
  const label = `${t.name} ${variant} calendar, ${MONTHS[month]} ${year}`;
  const font = { fontFamily: "var(--font-display)" } as const;

  if (variant === "desk") {
    const W = 420;
    const H = 300;
    const artW = 168;
    return (
      <svg viewBox={`0 0 ${W} ${H + 16}`} role="img" aria-label={label} className={className} style={font}>
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={artW} height={H} />
          </clipPath>
        </defs>
        <path d={`M14 ${H} H${W - 14} L${W - 2} ${H + 14} H2 Z`} fill="#000" opacity={0.4} />
        <rect width={W} height={H} fill={t.paper} />
        <g clipPath={`url(#${clipId})`}>
          {photo ? (
            <image href={photo} x={0} y={0} width={artW} height={H} preserveAspectRatio="xMidYMid slice" />
          ) : (
            <Art t={t} w={artW} h={H} m={month} />
          )}
        </g>
        {title ? (
          <g>
            <rect x={0} y={H - 62} width={artW} height={62} fill={t.paper} />
            <text x={14} y={H - 34} fontSize={17} fontWeight={800} fill={t.ink}>
              {title.slice(0, 22)}
            </text>
            {subtitle ? (
              <text x={14} y={H - 16} fontSize={10} fontWeight={500} fill={t.muted}>
                {subtitle.slice(0, 30)}
              </text>
            ) : null}
          </g>
        ) : null}
        {Array.from({ length: 16 }, (_, i) => (
          <g key={i}>
            <rect x={196 + i * 13.4} y={-2} width={2.4} height={14} rx={1.2} fill="#cfcfd6" />
            <circle cx={197.2 + i * 13.4} cy={14} r={3.4} fill="#0d1030" stroke="#cfcfd6" strokeWidth={1.4} />
          </g>
        ))}
        <text x={196} y={62} fontSize={32} fontWeight={800} fill={t.ink} letterSpacing={-1}>
          {MONTHS[month]}
        </text>
        <text x={W - 20} y={62} textAnchor="end" fontSize={32} fontWeight={300} fill={t.accent}>
          {year}
        </text>
        <DateGrid t={t} year={year} month={month} x0={190} y0={96} colW={31} rowH={24} fontSize={12.5} />
      </svg>
    );
  }

  const W = 300;
  const artH = 236;
  return (
    <svg viewBox="0 -26 300 446" role="img" aria-label={label} className={className} style={font}>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={W} height={artH} />
        </clipPath>
      </defs>
      <path d="M62 10 L150 -16 L238 10" fill="none" stroke="#cfcfd6" strokeWidth={1.4} />
      <circle cx={150} cy={-18} r={3} fill="#cfcfd6" />
      <rect width={W} height={420} fill={t.paper} />
      <g clipPath={`url(#${clipId})`}>
        {photo ? (
          <image href={photo} x={0} y={0} width={W} height={artH} preserveAspectRatio="xMidYMid slice" />
        ) : (
          <Art t={t} w={W} h={artH} m={month} />
        )}
      </g>
      {title ? (
        <g>
          <rect x={0} y={artH - 44} width={W} height={44} fill={t.paper} />
          <text x={22} y={artH - 21} fontSize={20} fontWeight={800} fill={t.ink} letterSpacing={-0.5}>
            {title.slice(0, 26)}
          </text>
          {subtitle ? (
            <text x={22} y={artH - 7} fontSize={9.5} fontWeight={500} fill={t.muted}>
              {subtitle.slice(0, 40)}
            </text>
          ) : null}
        </g>
      ) : null}
      {Array.from({ length: 19 }, (_, i) => (
        <g key={i}>
          <rect x={31 + i * 13.2} y={-2} width={2.4} height={16} rx={1.2} fill="#cfcfd6" />
          <circle cx={32.2 + i * 13.2} cy={14} r={3.6} fill="#0d1030" stroke="#cfcfd6" strokeWidth={1.4} />
        </g>
      ))}
      <text x={24} y={273} fontSize={31} fontWeight={800} fill={t.ink} letterSpacing={-1}>
        {MONTHS[month]}
      </text>
      <text x={W - 24} y={273} textAnchor="end" fontSize={31} fontWeight={300} fill={t.accent}>
        {year}
      </text>
      <DateGrid t={t} year={year} month={month} x0={24} y0={298} colW={36} rowH={18.5} fontSize={11.5} />
    </svg>
  );
}
