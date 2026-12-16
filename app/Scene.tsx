import { useEffect, useRef } from "react";
import { go } from "./store";
const curve =
  "M 82 469 C 133 398 402 473 434 384 S 92 352 129 273 S 455 246 410 160 S 226 143 282 64";
export function Scene({ preview = false }: { preview?: boolean }) {
  return (
    <div className="scene">
      <svg
        viewBox="0 0 560 520"
        aria-label="Mountain trail with engineering checkpoints"
        role="img"
      >
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#152642" />
            <stop offset=".49" stopColor="#537388" />
            <stop offset="1" stopColor="#101728" />
          </linearGradient>
          <linearGradient id="hill" x2=".35" y2="1">
            <stop stopColor="#294961" />
            <stop offset="1" stopColor="#0a111c" />
          </linearGradient>
          <radialGradient id="light">
            <stop stopColor="#b9ff79" stopOpacity=".48" />
            <stop offset="1" stopColor="#acff66" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="edge" x2="0" y2="1">
            <stop stopColor="#0b1018" stopOpacity="0" />
            <stop offset="1" stopColor="#0b1018" />
          </linearGradient>
          <symbol id="pine" viewBox="0 0 30 70">
            <path
              fill="#0a1824"
              d="M14 70V57H0L7 42H3L10 27H7L15 0 23 27H20L27 42H23L30 57H16V70Z"
            />
            <path
              fill="#315368"
              d="M15 0 7 27H10L3 42H7L0 57 15 49 9 49 16 33 10 34 15 20Z"
            />
          </symbol>
        </defs>
        <rect width="560" height="520" fill="url(#sky)" />
        {Array.from({ length: 80 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 103) % 560}
            cy={(i * i * 7) % 163}
            r={i % 5 === 0 ? 1.45 : 0.69}
            fill="#d7ecff"
            opacity=".7"
          />
        ))}
        <circle cx="406" cy="84" r="49" fill="#e7f2ff" />
        <path
          d="M0 133L93 52 172 143 229 82 340 154 427 100 460 125 539 37 560 40V360H0"
          fill="#34516c"
        />
        <path
          d="M93 52L57 142 87 123 111 149 99 110 172 143ZM539 37L493 174 540 105 560 146V40Z"
          fill="#22384f"
        />
        <path
          d="M0 197L105 142 187 157 280 56 349 129 411 163 560 106V520H0"
          fill="url(#hill)"
        />
        <path
          d="M280 56L245 130 199 153 243 141 165 185 286 147 349 129Z"
          fill="#507286"
        />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={"translate(0 " + i * 111 + ")"}>
            <path
              d="M0 123Q120 199 305 112T560 113V350H0Z"
              fill={["#29445b", "#213449", "#162639"][i]}
            />
            <path d="M0 181Q150 89 350 174T560 141V323H0Z" fill="url(#hill)" />
          </g>
        ))}
        {Array.from({ length: 68 }, (_, i) => {
          const x = (i * 157) % 570,
            y = 159 + ((i * i * 73) % 362),
            w = 7 + y / 28 + (i % 9);
          return (
            <use
              key={i}
              href="#pine"
              x={x}
              y={y - w * 2}
              width={w}
              height={w * 2.35}
            />
          );
        })}
        <g strokeLinecap="round" fill="none">
          {["#08111c", "#43586a", "#182531", "#9ce957"].map((s, i) => (
            <path
              key={s}
              d={curve}
              stroke={s}
              strokeWidth={[40, 38, 34, 2][i]}
              strokeDasharray={i === 3 ? "6 8" : ""}
              transform={i === 0 ? "translate(0 7)" : ""}
            />
          ))}
        </g>
        {[
          [131, 273],
          [434, 386],
          [409, 160],
          [282, 65],
          [169, 432],
        ].map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <circle r="72" fill="url(#light)" />
            <ellipse cy="9" rx="33" ry="23" fill="#42651f" />
            <ellipse
              rx="34"
              ry="24"
              stroke="#edffcf"
              strokeWidth="3"
              fill="var(--lime)"
            />
            <path
              d="M-11 0L-3 7L12 -7"
              stroke="#213909"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))}
        <path d="M282 66V8" stroke="white" strokeWidth="3" />
        <path d="M283 8L320 19 283 30Z" fill="var(--lime)" />
        <rect y="454" width="560" height="66" fill="url(#edge)" />
      </svg>
      <span className="heroBot">
        <Runner />
      </span>
      {preview && (
        <button className="sceneLabel" onClick={() => go("/learn/rust/0")}>
          01　Rust foundations　↗
        </button>
      )}
    </div>
  );
}
export function Runner() {
  return (
    <svg className="bot" viewBox="0 0 80 100" aria-hidden="true">
      <ellipse cx="40" cy="94" rx="32" ry="6" fill="#050c15" opacity=".6" />
      <g stroke="#0a1723" strokeWidth="3">
        <rect x="6" y="46" width="26" height="31" rx="8" fill="#6894ad" />
        {[21, 45].map((x) => (
          <g key={x} className={"leg l" + x}>
            <rect x={x} y="66" width="16" height="22" rx="7" fill="#8897af" />
            <rect x={x} y="81" width="22" height="12" rx="5" fill="#eef5ff" />
          </g>
        ))}
        <rect x="19" y="43" width="44" height="33" rx="10" fill="var(--lime)" />
        <path
          d="M17 53Q6 59 11 69M62 54L71 43"
          stroke="#effaff"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path d="M39 14V5" />
        <circle cx="39" cy="5" r="4" fill="var(--lime)" />
        <rect x="10" y="12" width="62" height="39" rx="18" fill="#effaff" />
        <rect x="24" y="21" width="46" height="25" rx="11" fill="#142338" />
      </g>
      <path
        d="M39 30v6m17-6v6"
        stroke="#bcff74"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Follow({
  path,
  index,
  advance,
}: {
  path: string;
  index: number;
  advance: boolean;
}) {
  const ref = useRef<SVGPathElement>(null),
    bot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!,
      b = bot.current!,
      run = advance && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    function move(now: number) {
      const f = run ? Math.max(0, Math.min(1, (now - start) / 1200)) : 1;
      const v = Math.max(0, index - 1) + (index ? f : 0),
        part = Math.min(4, Math.floor(v));
      const section = node.cloneNode() as SVGPathElement;
      const data = path.split(" M");
      section.setAttribute("d", (part ? "M" : "") + data[part]);
      const p = section.getPointAtLength(section.getTotalLength() * (v - part));
      b.style.left = p.x / 3.6 + "%";
      b.style.top = p.y + "px";
      b.classList.toggle("running", f < 1);
      if (f < 1) frame = requestAnimationFrame(move);
    }
    move(start);
    return () => cancelAnimationFrame(frame);
  }, [index, path, advance]);
  return (
    <>
      <svg
        width="100%"
        height="930"
        viewBox="0 0 360 930"
        preserveAspectRatio="none"
        className="track"
      >
        {["#081320", "#51647a", "#233549", "#a8bdd2"].map((s, i) => (
          <path
            ref={i === 0 ? ref : null}
            key={s}
            d={path}
            fill="none"
            stroke={s}
            strokeWidth={[50, 46, 40, 2][i]}
            strokeDasharray={i === 3 ? "6 9" : ""}
          />
        ))}
      </svg>
      <div ref={bot} className="runner">
        <Runner />
      </div>
    </>
  );
}

export function Scenery({ track }: { track: string }) {
  return (
    <svg
      aria-hidden="true"
      className="scenery"
      width="100%"
      height="930"
      viewBox="0 0 360 930"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="var(--tone)" opacity=".12" />
          <circle r="1.5" fill="var(--tone)" opacity=".24" />
        </pattern>
        <linearGradient id="wash" x2=".7" y2="1">
          <stop stopColor="var(--tone)" stopOpacity=".5" />
          <stop offset="1" stopColor="var(--tone)" stopOpacity=".1" />
        </linearGradient>
      </defs>
      <rect width="360" height="930" fill="url(#grid)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (i % 2 ? 323 : 32) +
            " " +
            (54 + i * 158) +
            ") rotate(" +
            (i % 2 ? 14 : -18) +
            ")"
          }
          opacity=".62"
          stroke="var(--tone)"
          fill="url(#wash)"
        >
          {track === "rust" ? (
            <>
              <circle
                r="32"
                strokeWidth="9"
                strokeDasharray="7 7"
                opacity=".4"
              />
              <circle r="27" />
              <circle r="13" fill="#101924" />
              <path d="M-6 0h12M0 -6V6" />
            </>
          ) : track === "fde" ? (
            <>
              {[-22, 0, 22].map((y) => (
                <g key={y} transform={"translate(0 " + y + ")"}>
                  <rect x="-28" y="-10" width="56" height="20" rx="4" />
                  <circle cx="-20" r="2" />
                  <path d="M-8 0H21" />
                </g>
              ))}
            </>
          ) : (
            <>
              {[0, 60, 120].map((r) => (
                <ellipse
                  key={r}
                  rx="33"
                  ry="12"
                  transform={"rotate(" + r + ")"}
                />
              ))}
              <circle r="4" fill="var(--tone)" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
