"use dom";
import React, { useEffect, useRef, useState } from "react";
import type { DOMProps } from "expo/dom";
import {
  caption,
  duration,
  goal,
  type MatPage,
  type Variant,
} from "./matSteps";
import { I } from "./TrainingIcons";
import { matCss } from "./matStyle";

const pic = (x: string | { uri: string }) =>
  typeof x === "string" ? x : x.uri;
const logo = pic(require("../../../assets/brand/asta-logo-sort.png"));
const rest = pic(require("../../../assets/illustrations/asta-scenes/rest.png"));
const photo = pic(require("../../../assets/training/mat/pote.jpg"));
const start = pic(require("../../../assets/training/mat/goal.jpg"));
const finish = pic(require("../../../assets/training/mat/end.jpg"));
const film = pic(require("../../../assets/training/mat/demo.mp4"));
const narration = pic(require("../../../assets/training/mat/intro.mp3"));
function Supplies() {
  return (
    <div className="gear">
      <span>
        <I n="mat" />
        Et tæppe
      </span>
      <span>
        <I n="snack" />
        Små godbidder
      </span>
    </div>
  );
}
function Wave({ progress }: { progress: number }) {
  return (
    <span className="wave" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          style={{
            height:
              14 + Math.abs(Math.cos(i * 0.51) * Math.cos(i * 1.89)) * 85 + "%",
            opacity: i / 42 <= progress ? 1 : 0.45,
          }}
        />
      ))}
    </span>
  );
}
const shine = (
  <svg
    className="shine"
    viewBox="0 0 72 72"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.8"
    strokeLinecap="round"
  >
    <path
      d="M37 5 Q35 32 12 33 Q36 35 36 61 Q39 34 61 33 Q38 31 37 5Z"
      fill="#fffbed"
    />
    <path d="M57 44 Q56 55 48 56 Q56 57 57 68 Q59 57 67 56 Q59 54 57 44Z" />
  </svg>
);
const heart = (
  <svg
    className="heart"
    viewBox="0 0 70 70"
    fill="none"
    stroke="#e86542"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M29 59C17 43 -2 23 10 14C20 6 31 25 32 32C42 -8 90 8 29 59L20 65" />
  </svg>
);
type Props = {
  silent?: boolean;
  subtitles?: boolean;
  onPrefs?: (silent: boolean, subtitles: boolean) => Promise<void>;
  initialPage?: "intro" | "listen" | "turn";
  onStage?: (n: number) => Promise<void>;
  tip?: string;
  offer?: string;
  onVariant?: (yes: boolean) => Promise<void>;

  active: boolean;
  gentle?: boolean;
  dom?: DOMProps;
  variant?: Variant;
  topInset?: number;
  bottomInset?: number;
  onExit?: () => Promise<void>;
  onFinish?: () => Promise<void>;
  onSelect?: () => Promise<void>;
};
export default function MatVideo({
  active,
  gentle = false,
  silent = false,
  subtitles = false,
  onPrefs,
  initialPage = "intro",
  onStage,
  tip,
  offer,
  onVariant,
  variant = "Film",
  topInset = 0,
  bottomInset = 0,
  onExit,
  onFinish,
  onSelect,
}: Props) {
  const [page, setPage] = useState<MatPage>(initialPage);
  const [cc, showCC] = useState(subtitles),
    [help, hint] = useState(false),
    [extra, choose] = useState(false);
  useEffect(() => {
    void onStage?.(page === "turn" ? 2 : page === "intro" ? 0 : 1);
  }, [page]);

  const [speaking, speak] = useState(false),
    [playing, playState] = useState(false),
    [muted, mute] = useState(silent),
    [failed, fail] = useState(false);
  const [pos, time] = useState(0),
    [fraction, setFraction] = useState(0);
  const intro = useRef<HTMLAudioElement>(null),
    video = useRef<HTMLVideoElement>(null);
  const turn = page === "turn",
    watching = page === "video",
    listening = page === "listen",
    first = page === "intro";
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const kind =
    variant === "Film"
      ? "cinema"
      : variant === "Illustration"
        ? "draw"
        : variant === "Lydguide"
          ? "player"
          : variant === "Opskrift"
            ? "recipe"
            : "album";
  const label = turn ? "Nu er det din tur" : "Ro på tæppet";
  const text = turn
    ? ((extra ? offer : tip) ??
      (gentle
        ? "Beløn én pote på tæppet. Én gang er nok i dag."
        : "Beløn den første pote på tæppet."))
    : goal;
  function quiet() {
    video.current?.pause();
    intro.current?.pause();
  }
  useEffect(() => {
    const a = intro.current!,
      v = video.current!;
    const stop = () => {
      a.pause();
      v.pause();
    };
    if (!active) stop();
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      if (active) stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [active]);
  function ready() {
    quiet();
    setPage("listen");
    setFraction(0);
    intro.current!.currentTime = 0;
    if (!muted) playIntro();
  }
  function playIntro() {
    if (!active) return;
    setUnavailable(false);
    const a = intro.current!;
    if (!a.paused) {
      a.pause();
      return;
    }
    void onSelect?.();
    if (a.ended) a.currentTime = 0;
    void a.play().catch((e) => {
      speak(false);
      if (e.name !== "AbortError") setUnavailable(true);
    });
  }
  function run(again = false) {
    const v = video.current!;
    void onSelect?.();
    intro.current?.pause();
    if (!active) return;
    setLoading(true);
    if (failed) v.load();
    v.muted = muted;
    if (again) {
      time(0);
      v.currentTime = 0;
      setPage("video");
    }
    fail(false);
    void v.play().catch((e) => {
      setLoading(false);
      if (e.name !== "AbortError") fail(true);
    });
  }
  function reset() {
    quiet();
    setPage("intro");
    setLoading(false);
    setUnavailable(false);
    time(0);
    setFraction(0);
    fail(false);
    intro.current!.currentTime = 0;
    video.current!.currentTime = 0;
  }
  function leave() {
    quiet();
    if (onExit) void onExit();
    else reset();
  }
  function done() {
    quiet();
    if (onFinish) void onFinish();
    else reset();
  }
  const listenLabel = speaking ? "Sæt intro på pause" : "Hør intro";
  const illustration = kind === "draw";
  const hero = (
    <div className="hero">
      <img
        className="picture"
        alt={
          illustration
            ? "En hvalp hviler på et grønt tæppe"
            : "Hvalp ved tæppet"
        }
        src={
          illustration
            ? rest
            : turn
              ? finish
              : kind === "cinema" || kind === "album"
                ? photo
                : start
        }
      />
      {kind === "recipe" && shine}
      {kind === "album" && heart}
    </div>
  );
  const title = <h1>{label}</h1>;
  const body = <p>{text}</p>;
  return (
    <div
      className="matRoot"
      style={
        {
          "--mat-top": topInset + "px",
          "--mat-bottom": bottomInset + "px",
        } as React.CSSProperties
      }
    >
      <style>{matCss}</style>
      <section
        className={"mat3 " + kind + " " + page}
        aria-label={"Ro på tæppet · " + variant}
      >
        <audio
          preload="auto"
          ref={intro}
          src={narration}
          onPlaying={() => speak(true)}
          onPause={() => speak(false)}
          onEnded={() => {
            speak(false);
            setFraction(1);
          }}
          onTimeUpdate={({ currentTarget: a }) =>
            setFraction(a.currentTime / a.duration || 0)
          }
        />
        <video
          className="movie"
          ref={video}
          playsInline
          preload={first ? "none" : "auto"}
          poster={start}
          src={film}
          muted={muted}
          aria-label="En hvalp går hen på tæppet og får en godbid"
          onPlaying={() => {
            setLoading(false);
            playState(true);
            fail(false);
          }}
          onPause={() => {
            playState(false);
            setLoading(false);
          }}
          onTimeUpdate={({ currentTarget: v }) => {
            time(v.currentTime);
            if (v.currentTime >= duration && watching) setPage("turn");
          }}
          onEnded={() => {
            playState(false);
            setPage("turn");
          }}
          onError={() => {
            setLoading(false);
            fail(true);
          }}
        />
        {kind === "cinema" && !watching && hero}
        <header>
          {first && !onExit ? (
            <span />
          ) : (
            <button
              className="mini"
              style={{ width: first ? 44 : 62, fontSize: 14 }}
              onClick={leave}
              aria-label={first ? "Luk" : "Stop her"}
            >
              {first ? <I n="close" /> : "Stop"}
            </button>
          )}
          {watching || first ? (
            <button
              style={{
                color: cc ? "#e4f8bc" : "white",
                background: "#14241dbb",
                padding: "12px 16px",
                borderRadius: 24,
                fontSize: 13,
              }}
              aria-pressed={cc}
              onClick={() => {
                showCC(!cc);
                void onPrefs?.(muted, !cc);
              }}
            >
              Undertekster {cc ? "til" : "fra"}
            </button>
          ) : (
            <img className="brand" alt="Asta" src={logo} />
          )}
          {watching ? (
            <button
              className="mini"
              aria-label={muted ? "Slå lyd til" : "Slå lyd fra"}
              onClick={() => {
                mute(!muted);
                void onPrefs?.(!muted, cc);
              }}
            >
              <I n={muted ? "mute" : "sound"} />
            </button>
          ) : first || listening ? (
            <button
              className="mini"
              aria-label={muted ? "Slå lyd til" : "Slå lyd fra"}
              onClick={() => {
                if (!muted) intro.current?.pause();
                else if (listening) playIntro();
                mute(!muted);
                void onPrefs?.(!muted, cc);
              }}
            >
              <I n={muted ? "mute" : "sound"} />
            </button>
          ) : (
            <span />
          )}
        </header>
        {watching ? (
          <div className="watch">
            {loading && (
              <img
                className="loadingPhoto"
                src={kind === "cinema" ? photo : start}
                alt=""
              />
            )}
            <button
              className="toggle"
              aria-label={
                loading
                  ? "Henter video"
                  : playing
                    ? "Pause"
                    : failed
                      ? "Prøv igen"
                      : "Fortsæt"
              }
              onClick={() =>
                playing || loading ? video.current?.pause() : run()
              }
            >
              {!playing && !loading && (
                <span>
                  <I n="play" />
                </span>
              )}
            </button>
            {failed ? (
              <p>Videoen kunne ikke afspilles. Tryk for at prøve igen.</p>
            ) : cc ? (
              <p
                style={{
                  background: "rgba(10, 23, 18, 0.9)",
                  color: "white",
                  padding: "0.5em 0.75em",
                  borderRadius: 12,
                  fontSize: "max(18px, 4.8cqw)",
                  lineHeight: 1.4,
                  textShadow: "none",
                }}
              >
                {caption(pos)}
              </p>
            ) : null}
          </div>
        ) : listening ? (
          <div className="body listenBody" key={page}>
            {kind !== "cinema" && hero}
            <div className="brief">
              <button
                className={"speechMark" + (speaking ? " live" : "")}
                aria-label={listenLabel}
                onClick={() => {
                  mute(false);
                  playIntro();
                }}
              >
                <span className="voiceCircle">
                  <I
                    n={
                      speaking ? "pause" : fraction >= 0.99 ? "replay" : "sound"
                    }
                  />
                </span>
                <span className="pulse" aria-hidden="true">
                  {[10, 20, 14, 30, 18, 24, 12].map((h, i) => (
                    <i
                      key={i}
                      style={{ height: h, animationDelay: -(i * 0.19) + "s" }}
                    />
                  ))}
                </span>
                <span>
                  {speaking
                    ? "Lyt med"
                    : unavailable
                      ? "Prøv lyd igen"
                      : fraction >= 0.99
                        ? "Hør igen"
                        : fraction > 0
                          ? "Lyt videre"
                          : "Hør intro"}
                </span>
              </button>
              <h1>Ro på tæppet</h1>
              <p>
                Læg tæppet et roligt sted, og hav et par små godbidder klar. Se
                først, hvordan du belønner den første pote på tæppet.
              </p>
            </div>
            <footer>
              <button className="main" onClick={() => run(true)}>
                Lad os komme i gang
                <I n="play" />
              </button>
            </footer>
          </div>
        ) : (
          <div className="body" key={page}>
            {kind === "recipe" ? (
              <>
                {title}
                {hero}
                {body}
              </>
            ) : kind === "draw" ? (
              <>
                {title}
                {body}
                {hero}
              </>
            ) : (
              <>
                {kind !== "cinema" && hero}
                {title}
                {body}
              </>
            )}
            {first && kind === "player" && !muted && (
              <button
                className="trackIntro"
                aria-label={listenLabel}
                onClick={playIntro}
              >
                <I n={speaking ? "pause" : "play"} />
                <Wave progress={fraction} />
                <small>0:06</small>
              </button>
            )}
            {first && <Supplies />}
            {first && (
              <details style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", padding: "12px 0" }}>
                  Læs videoens undertekster
                </summary>
                <ol style={{ margin: 0, paddingLeft: "1.5em" }}>
                  <li>{caption(0)}</li>
                  <li>{caption(duration)}</li>
                </ol>
              </details>
            )}
            {turn && (
              <>
                <button className="replay" onClick={() => hint(!help)}>
                  {help ? "Luk tip" : "Vil din hvalp ikke hen på tæppet?"}
                </button>
                {help && (
                  <p>
                    Læg tæppet fladt. Beløn først et blik mod kanten. Lad din
                    hvalp gå væk, og prøv senere uden at trække den hen.
                  </p>
                )}
                {offer &&
                  offer !== "Beløn den første pote på tæppet." &&
                  !help && (
                    <button
                      className="replay"
                      onClick={() => {
                        choose(!extra);
                        void onVariant?.(!extra);
                      }}
                    >
                      {extra ? "Tilbage til første pote" : "Prøv en variation"}
                    </button>
                  )}
              </>
            )}
            <footer>
              <button
                className="main"
                onClick={() => (turn ? done() : ready())}
              >
                {turn
                  ? onFinish
                    ? "Vi er færdige"
                    : "Forfra"
                  : "Okay, det har jeg"}
                <I n={turn ? (onFinish ? "arrow" : "replay") : "arrow"} />
              </button>
              {turn && (
                <button className="replay" onClick={() => run(true)}>
                  <I n="replay" />
                  Se igen
                </button>
              )}
            </footer>
          </div>
        )}
      </section>
    </div>
  );
}
