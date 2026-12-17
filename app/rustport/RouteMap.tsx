import { useRef, useState } from "react";
import { stops } from "./routeData";
import { samples, stationDistances } from "./geometry";
const line = samples
  .filter((_, i) => i % 3 === 0)
  .map(({ p }, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[2].toFixed(1))
  .join(" ");
export function Trail({ current }: { current: number }) {
  const end =
    stationDistances[Math.min(current, stationDistances.length - 1)] ?? 0;
  const completed = samples
    .filter((v, i) => v.s <= end && i % 3 === 0)
    .map(
      ({ p }, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[2].toFixed(1),
    )
    .join(" ");
  return (
    <g fill="none">
      <path d={line} stroke="#aab3b7" strokeWidth="2.5" strokeDasharray="5 5" />
      <path d={completed} stroke="#baff00" strokeWidth="3" />
    </g>
  );
}
export function MapLand() {
  return (
    <g>
      <rect x="-500" y="-500" width="2200" height="1000" fill="#087784" />
      <rect x="-250" y="-110" width="575" height="245" fill="#39424b" />
      <rect x="475" y="-270" width="800" height="330" fill="#39424b" />
      {Array.from({ length: 23 }, (_, i) => (
        <g key={"west" + i} fill="#505b63">
          {Array.from({ length: 3 }, (_, j) => (
            <rect
              key={j}
              x={-225 + i * 23}
              y={-105 + j * 24}
              width="19"
              height="19"
              rx="1"
            />
          ))}
        </g>
      ))}
      {Array.from({ length: 32 }, (_, i) => (
        <g key={"east" + i} fill="#505b63">
          {Array.from({ length: 4 }, (_, j) => (
            <rect
              key={j}
              x={481 + i * 24}
              y={-265 + j * 25}
              width="20"
              height="20"
              rx="1"
            />
          ))}
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={"pier" + i}
          x={230 + i * 12}
          y="83"
          width="6"
          height={22 + (i % 3) * 7}
          fill="#647078"
        />
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <g key={i} fill="#53616a">
          <rect x={-100 + i * 12} y="-88" width="8" height={20 + (i % 3) * 7} />
          <rect x={-100 + i * 12} y="-38" width="8" height="14" />
        </g>
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <g key={i} fill="#52616a">
          <rect x={490 + i * 22} y="-244" width="16" height="26" />
          <rect x={490 + i * 22} y="-196" width="16" height="28" />
        </g>
      ))}
      <rect x="325" y="6" width="150" height="12" fill="#72818a" />
      <rect x="516" y="12" width="38" height="56" fill="#9b5d42" />
      <path
        d={line}
        fill="none"
        stroke="#222b32"
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <path
        d={line}
        fill="none"
        stroke="#77828a"
        strokeWidth="8"
        strokeLinejoin="round"
      />
    </g>
  );
}
export function RouteMap({
  current,
  selected,
  choose,
  player,
}: {
  current: number;
  selected: number;
  choose: (i: number) => void;
  player: number[];
}) {
  const svg = useRef<SVGSVGElement>(null),
    pointers = useRef(new Map<number, [number, number]>());
  const [box, B] = useState([-35, -260, 1050, 360]);
  const boxRef = useRef(box);
  boxRef.current = box;
  function point(x: number, y: number) {
    const el = svg.current,
      matrix = el?.getScreenCTM();
    if (!el || !matrix) return [x, y];
    const p = new DOMPoint(x, y).matrixTransform(matrix.inverse());
    return [p.x, p.y];
  }
  function change(b: number[]) {
    boxRef.current = b;
    B(b);
  }
  function zoom(f: number, x: number, y: number) {
    const b = boxRef.current,
      w = Math.max(45, Math.min(1400, b[2] * f)),
      r = w / b[2];
    change([x - (x - b[0]) * r, y - (y - b[1]) * r, w, b[3] * r]);
  }
  const fit = () => change([-35, -260, 1050, 360]);
  return (
    <div className="rpMapArea">
      <svg
        ref={svg}
        viewBox={box.join(" ")}
        aria-label="Rustport route map"
        onWheel={(e) => {
          const p = point(e.clientX, e.clientY);
          zoom(e.deltaY > 0 ? 1.15 : 0.87, p[0], p[1]);
        }}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("[data-stop]")) return;
          pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          const other = [...pointers.current.entries()].find(
            ([id]) => id !== e.pointerId,
          )?.[1];
          if (other) {
            const old = Math.hypot(prev[0] - other[0], prev[1] - other[1]),
              now = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
            const p = point(
              (e.clientX + other[0]) / 2,
              (e.clientY + other[1]) / 2,
            );
            if (now > 5 && old > 5) zoom(old / now, p[0], p[1]);
          } else {
            const a = point(prev[0], prev[1]),
              b = point(e.clientX, e.clientY),
              v = boxRef.current;
            change([v[0] + a[0] - b[0], v[1] + a[1] - b[1], v[2], v[3]]);
          }
          pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
        }}
        onPointerUp={(e) => pointers.current.delete(e.pointerId)}
        onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
      >
        <MapLand />
        <Trail current={current} />
        {stops.map((s, i) => (
          <g
            key={s.id}
            data-stop=""
            role="button"
            tabIndex={0}
            aria-label={s.title}
            onClick={() => choose(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                choose(i);
              }
            }}
            transform={"translate(" + s.anchor[0] + " " + s.anchor[2] + ")"}
          >
            <circle
              r="9"
              fill={
                i === selected ? "#ff8500" : i < current ? "#a8eb00" : "#33414a"
              }
              stroke="white"
              strokeWidth="1.5"
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill={i < current ? "#152000" : "white"}
              fontSize="8"
            >
              {s.kind === "lesson" ? s.index + 1 : "◇"}
            </text>
            <title>{s.title}</title>
          </g>
        ))}
        <path
          d="M 9 0 L -6 -5 L -3 0 L -6 5 Z"
          fill="white"
          stroke="#172028"
          strokeWidth="1.5"
          transform={"translate(" + player[0] + " " + player[2] + ")"}
        />
      </svg>
      <div className="rpMapTools">
        <button
          onClick={() => zoom(0.75, box[0] + box[2] / 2, box[1] + box[3] / 2)}
        >
          +
        </button>
        <button
          onClick={() => zoom(1.33, box[0] + box[2] / 2, box[1] + box[3] / 2)}
        >
          −
        </button>
        <button onClick={fit}>Fit route</button>
        <button
          onClick={() => change([player[0] - 160, player[2] - 80, 320, 160])}
        >
          Recenter
        </button>
      </div>
    </div>
  );
}
