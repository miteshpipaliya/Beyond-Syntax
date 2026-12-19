"use client";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import * as Dialog from "@radix-ui/react-dialog";
import { Map, List, X, Play, Check, Lock, SkipForward } from "lucide-react";
import { Link, go, useApp, save } from "../store";
import { allowed } from "../domain";
import { brand } from "../config";
import {
  stops,
  lessonsOnRoute,
  currentIndex,
  practiceUnlocked,
} from "./routeData";
import { restDistance, stationDistances } from "./geometry";
import { Settings, ControlsHelp } from "./Settings";
import { LoadingCity } from "./LoadingCity";
import { TouchControls } from "./player/TouchControls";
import { takeReceipt, clearReceipt } from "./receipt";
import { RouteMap } from "./RouteMap";
import { CityMap } from "./map/CityMap";
import type { Ride, SceneControl } from "./World";
import type { Phase } from "./phase";

const World = dynamic(() => import("./World"), {
  ssr: false,
  loading: () => (
    <p className="rpLoading" role="status">
      Loading harbor…
    </p>
  ),
});
class SceneBoundary extends Component<
  { children: ReactNode; failed: () => void },
  { broken: boolean }
> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
export default function Rustport({
  current,
  names,
}: {
  current: number;
  names: string[];
}) {
  const { u, d, flag, flip } = useApp();
  const index = currentIndex(u.passes),
    lesson = Math.max(0, index < 0 ? 5 : index);
  const stopIndex = stops.findIndex(
    (s) => s.kind === "lesson" && s.index === lesson,
  );
  const [selected, S] = useState(stopIndex),
    [map, M] = useState(false),
    [phase, P] = useState<Phase>("Idle");
  const [ready, R] = useState(false),
    [failed, F] = useState(false),
    [retry, T] = useState(0);
  const [search, searchStops] = useState("");
  const [chapter, C] = useState("all"),
    [detail, D] = useState(false),
    [checked, Q] = useState(""),
    [feedback, B] = useState("");
  const [full, G] = useState(false),
    [notice, N] = useState("");
  useEffect(() => {
    try {
      G(sessionStorage.getItem("rustport-full-run") === "1");
    } catch {}
  }, []);
  const ride = useRef<Ride | null>(null),
    paused = useRef(false),
    position = useRef(restDistance(stopIndex));
  const target = useRef(stopIndex),
    marker = useRef<HTMLDivElement>(null),
    mapPosition = position;
  const look = useRef({ x: 0, y: 0 }),
    drag = useRef<{ x: number; y: number } | null>(null);
  const initialized = useRef(false),
    receipt = useRef<ReturnType<typeof takeReceipt>>(undefined);
  const manual = useRef(false);
  const live = useRef({ u, d, index, map });
  live.current = { u, d, index, map };
  paused.current = map;
  const onDone = useCallback(() => {
    if(manual.current){
      manual.current=false;ride.current=null;P("Idle");D(true);M(true);return;
    }
    const state = live.current,
      r = receipt.current;
    if (
      !r ||
      state.map ||
      document.hidden ||
      location.pathname.replace(/\/+$/, "") !== "/learn/rust"
    )
      return;
    receipt.current = undefined;
    if (
      state.u.id !== r.user ||
      !state.u.passes[r.source] ||
      !state.d.attempts.some(
        (a) =>
          a.id === r.attempt &&
          a.who === r.user &&
          a.key === r.source &&
          a.pass,
      ) ||
      state.index !== r.target ||
      !allowed(state.u, "rust-" + r.target)
    )
      return;
    go("/learn/rust/" + r.target, true);
  }, []);
  const onReady = useCallback(() => R(true), []);
  const onLost = useCallback(() => {
    F(true);
    ride.current = null;
    receipt.current = undefined;
    P("Idle");
  }, []);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const r = takeReceipt(u.id, u.passes);
    const advance = new URLSearchParams(location.search).has("advance");
    if (advance) window.history.replaceState(null, "", "/learn/rust");
    if (
      !r ||
      !advance ||
      !d.attempts.some(
        (a) =>
          a.id === r.attempt && a.who === u.id && a.key === r.source && a.pass,
      )
    )
      return;
    N("Lesson complete · +" + brand.xp + " XP");
    if (r.target === 6) {
      if (!flag("list")) {
        const last = stops.findIndex((s) => s.id === r.source);
        position.current = restDistance(last);
        ride.current = {
          from: position.current,
          to: position.current,
          elapsed: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 100000
            : 0,
          full: false,
          done: false,
          finish: true,
        };
      } else P("Complete");
      return;
    }
    if (flag("list")) return;
    if (r.target !== index) return;
    const from = stops.findIndex((s) => s.id === r.source),
      to = stops.findIndex((s) => s.id === "rust-" + r.target);
    if (from < 0 || to < 0) return;
    receipt.current = r;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){setTimeout(onDone,0);return;}
    position.current = restDistance(from);
    target.current = to;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = restDistance(to);
    let fullRun = false;
    try {
      fullRun = sessionStorage.getItem("rustport-full-run") === "1";
    } catch {}
    ride.current = {
      from: position.current,
      to: end,
      elapsed: reduced ? 100000 : 0,
      full: fullRun,
      done: false,
    };
    P("Confirmed");
  }, [u, d, index]);
  useEffect(() => {
    if (ready || failed) return;
    const timer = setTimeout(onLost, 60000);
    return () => clearTimeout(timer);
  }, [ready, failed, retry, onLost]);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        el.closest("input,textarea,select,[contenteditable],.cm-editor")
      )
        return;
      if (
        e.key.toLowerCase() === "m" &&
        (!document.querySelector('[role="dialog"]') || map)
      ) {
        e.preventDefault();
        M((v) => !v);
      }
    };
    addEventListener("keydown", handle);
    return () => removeEventListener("keydown", handle);
  }, [map]);
  useEffect(
    () => () => {
      clearReceipt();
    },
    [],
  );
  useEffect(() => {
    if (
      receipt.current &&
      (receipt.current.user !== u.id || index !== receipt.current.target)
    ) {
      receipt.current = undefined;
      ride.current = null;
      P("Idle");
      if (index >= 0) {
        const n = stops.findIndex((s) => s.id === "rust-" + index);
        position.current = restDistance(n);
        target.current = n;
        S(n);
      }
    }
  }, [u.id, index]);
  function cancel() {
    manual.current = false;
    receipt.current = undefined;
    ride.current = null;
    P("Idle");
    clearReceipt();
  }
  function inspect(i: number) {
    cancel();
    S(i);
    target.current = i;
    D(true);
    Q("");
    B("");
    M(true);
  }
  function choose(i: number) {
    cancel();
    S(i);
    target.current = i;
    D(true);
    Q("");
    B("");
  }
  function goCurrent() {
    cancel();
    const n = stops.findIndex((s) => s.id === "rust-" + lesson);
    position.current = restDistance(n);
    target.current = n;
    S(n);
    D(false);
    M(false);
  }
  function skip() {
    if (!ride.current) return;
    ride.current.elapsed = 100000;
  }
  function travel(i:number,autoRun:boolean) {
    cancel();target.current=i;
    if(autoRun){
      manual.current=true;
      ride.current={from:position.current,to:stationDistances[i],full:true,elapsed:0,done:false};
      P("Confirmed");
    } else position.current=stationDistances[i];
    M(false);D(false);
  }
  const control: SceneControl = {
    ride,
    paused,
    position,
    target,
    marker,
    look,
    onInteract:()=>inspect(target.current),
    onPhase: P,
    onDone,
    onReady,
  };
  const stop = stops[selected],
    unlocked =
      stop.kind === "lesson"
        ? allowed(u, stop.id)
        : practiceUnlocked(stop, u.passes);
  const status = (i: number) => {
    const s = stops[i];
    if (s.kind === "practice")
      return practiceUnlocked(s, u.passes) ? "Available" : "Locked";
    return u.passes[s.id]
      ? "Passed"
      : !allowed(u, s.id)
        ? "Locked"
        : d.attempts.some((a) => a.who === u.id && a.key === s.id)
          ? "Needs revision"
          : u.drafts[s.id] || u.drafts[s.id + "q"]
            ? "In progress"
            : "Available";
  };
  const title = (i: number) => {
    const s = stops[i];
    return s.kind === "lesson" ? names[s.index] : s.title;
  };
  const renderDetail = () => (
    <div className="rpDetail">
      <small>
        {stop.kind === "lesson"
          ? "Lesson 0" + (stop.index + 1)
          : "Optional practice"}{" "}
        · {status(selected)}
      </small>
      <h2>{title(selected)}</h2>
      <p>
        {stop.kind === "lesson" ? "15 min · +" + brand.xp + " XP" : stop.prompt}
      </p>
      {unlocked && <div className="rpTravel">
        <button onClick={()=>travel(selected,true)}>Auto-run</button>
        <button onClick={()=>travel(selected,false)}>Fast travel</button>
      </div>}
      {!unlocked ? (
        <>
          <p>Complete the preceding lesson to unlock this stop.</p>
          <Link className="btn main" to={"/learn/rust/" + lesson}>
            Go to required level
          </Link>
        </>
      ) : stop.kind === "lesson" ? (
        <Link
          className="btn main"
          to={"/learn/rust/" + stop.index}
          onClick={() => {}}
        >
          <Play size={17} />{" "}
          {u.passes[stop.id]
            ? "Review lesson"
            : status(selected) === "In progress"
              ? "Resume lesson"
              : "Start lesson"}
        </Link>
      ) : (
        <>
          <fieldset>
            <legend>Choose an answer</legend>
            {stop.choices.map((v) => (
              <label key={v}>
                <input
                  type="radio"
                  name="rpAnswer"
                  checked={checked === v}
                  onChange={() => Q(v)}
                />
                {v}
              </label>
            ))}
          </fieldset>
          <button
            onClick={() =>
              B(
                checked === stop.answer
                  ? "Correct · " + stop.explanation
                  : "Try again. " + stop.explanation,
              )
            }
          >
            Check
          </button>
          <p role="status">{feedback}</p>
          {feedback.startsWith("Correct") && (
            <button
              onClick={() => {
                void save((_, a) => {
                  if (!a.flags.includes("rustport-practice-" + stop.id))
                    a.flags.push("rustport-practice-" + stop.id);
                });
                B("");
                Q("");
                M(false);
                D(false);
              }}
            >
              Continue
            </button>
          )}
          <button
            onClick={() => {
              Q("");
              B("");
            }}
          >
            Retry
          </button>
          <button
            onClick={() => {
              M(false);
              D(false);
            }}
          >
            Skip
          </button>
        </>
      )}
    </div>
  );
  return (
    <section className="rustport" aria-label="Rustport learning route">
      <h1 className="sr-only">Rustport</h1>
      <div className="rpToolbar">
        <button onClick={() => M(true)}>
          <Map size={18} /> Route map
        </button>
        <button onClick={() => void flip("list")}>
          <List size={18} /> {flag("list") ? "Harbor view" : "List view"}
        </button>
        <Link to="/learn">Journeys</Link>
        <button onClick={goCurrent}>Current lesson</button>
        <Settings /><ControlsHelp />
      </div>
      {flag("list") ? (
        <div className="rpList">
          <small>{Object.keys(u.passes).length * brand.xp} XP</small>
          {lessonsOnRoute.map((s) => (
            <button
              id={"n" + s.index}
              key={s.id}
              onClick={() => {
                cancel();
                S(stops.indexOf(s));
                D(true);
                Q("");
                B("");
              }}
            >
              0{s.index + 1} · {names[s.index]} · {status(stops.indexOf(s))}
            </button>
          ))}
          {current < 0 && (
            <Link to={"/passport/" + u.handle}>
              Journey complete · View evidence
            </Link>
          )}
        </div>
      ) : (
        <div
          className="rpWorld"
          onPointerDown={(e) => {
            if (phase === "Idle" && e.target instanceof HTMLCanvasElement) {
              drag.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              look.current.x += (e.clientX-drag.current.x)*.003;
              look.current.y += (e.clientY-drag.current.y)*.003;
              drag.current={x:e.clientX,y:e.clientY};
            }
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {!failed && (
            <SceneBoundary key={retry} failed={onLost}>
              <World control={control} onLost={onLost} />
            </SceneBoundary>
          )}
          {!ready && !failed && <LoadingCity />}
          {ready && !failed && <TouchControls />}
          {failed && (
            <div className="rpFallback">
              <h2>Harbor view unavailable</h2>
              <p>Use the route map or lesson list to continue.</p>
              <button
                onClick={() => {
                  F(false);
                  R(false);
                  T((v) => v + 1);
                }}
              >
                Retry harbor
              </button>
              {index >= 0 ? (
                <Link to={"/learn/rust/" + index}>Continue to lesson</Link>
              ) : (
                <Link to={"/passport/" + u.handle}>View evidence</Link>
              )}
            </div>
          )}
          {!failed && (
            <>
              <div className="rpMarker" ref={marker}>
                {current < 0 ? (
                  <Link to={"/passport/" + u.handle}>
                    Journey complete · View evidence
                  </Link>
                ) : phase === "Idle" ? (
                  <>
                    <strong>
                      0{lesson + 1} ·{" "}
                      {lesson === 2 ? "Ownership" : names[lesson]}
                    </strong>
                    <small>
                      {names[lesson]} · 15 min · +{brand.xp} XP
                    </small>
                    <Link to={"/learn/rust/" + lesson}>
                      <Play size={16} />{" "}
                      {u.drafts["rust-" + lesson] ||
                      u.drafts["rust-" + lesson + "q"]
                        ? "Resume lesson"
                        : "Start lesson"}
                    </Link>
                  </>
                ) : phase === "Opening" ? (
                  "Opening lesson…"
                ) : phase === "Finish" || phase === "Complete" ? (
                  "Journey complete"
                ) : (
                  "Heading to " + names[lesson]
                )}
              </div>
              {ready && <button
                className="rpMini"
                onClick={() => M(true)}
                aria-label="Open route map"
              >
                <div className="rpRadar" aria-hidden="true"><CityMap position={mapPosition} selected={selected} current={stopIndex} choose={choose} radar /></div>
                <span>Open map · M</span>
              </button>}
            </>
          )}
          {notice && (
            <div className="rpNotice" role="status">
              <Check size={18} />
              {notice}
            </div>
          )}
          {ride.current && phase !== "Idle" && (
            <button className="rpSkip" onClick={skip}>
              <SkipForward size={17} /> Skip run
            </button>
          )}
        </div>
      )}
      <Dialog.Root open={map} onOpenChange={M}>
        <Dialog.Portal>
          <Dialog.Overlay className="rpOverlay" />
          <Dialog.Content className="rpDialog" aria-describedby={undefined}>
            <div className="rpDialogHead">
              <Dialog.Title>Rustport · Route map</Dialog.Title>
              <Dialog.Close aria-label="Close map">
                <X />
              </Dialog.Close>
            </div>
            <div className="rpMapLayout">
              <RouteMap
                current={index < 0 ? stops.length : stopIndex}
                selected={selected}
                choose={choose}
                position={position}
              />
              <div className="rpIndex">
                <select
                  aria-label="Chapter"
                  value={chapter}
                  onChange={(e) => C(e.target.value)}
                >
                  <option value="all">All chapters</option>
                  <option value="0">Foundations</option>
                  <option value="1">Applied skills</option>
                </select>
                <input aria-label="Search stops" placeholder="Search stops" value={search} onChange={e=>searchStops(e.target.value)} />
                {stops.map(
                  (s, i) =>
                    (chapter === "all" || s.chapter === Number(chapter)) && title(i).toLowerCase().includes(search.toLowerCase()) && (
                      <button
                        key={s.id}
                        className={selected === i ? "rpSelected" : ""}
                        onClick={() => choose(i)}
                      >
                        {status(i) === "Passed" ? (
                          <Check size={15} />
                        ) : status(i) === "Locked" ? (
                          <Lock size={15} />
                        ) : (
                          <span>◇</span>
                        )}{" "}
                        {title(i)}{" "}
                        <small>
                          {s.kind === "practice" ? "Practice" : status(i)}
                        </small>
                      </button>
                    ),
                )}
                {detail && renderDetail()}
                <label>
                  <input
                    type="checkbox"
                    checked={full}
                    onChange={(e) => {
                      G(e.target.checked);
                      try {
                        sessionStorage.setItem(
                          "rustport-full-run",
                          e.target.checked ? "1" : "0",
                        );
                      } catch {}
                    }}
                  />{" "}
                  Full run
                </label>
                <p>
                  {lessonsOnRoute.filter((s) => u.passes[s.id]).length} / 6
                  lessons
                </p>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {detail && !map && <div className="rpList">{renderDetail()}</div>}
      <span className="sr-only" role="status">
        {phase === "Opening"
          ? "Opening " + names[lesson]
          : phase === "Complete"
            ? "Journey complete"
            : ""}
      </span>
    </section>
  );
}








