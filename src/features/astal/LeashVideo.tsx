"use dom";

import React, { useEffect, useRef, useState } from "react";
import { I } from "./TrainingIcons";
import { matCss } from "./matStyle";
import type { DOMProps } from "expo/dom";

const asset = (v: string | { uri: string }) =>
  typeof v === "string" ? v : v.uri;
const movies = [
  asset(require("../../../assets/training/leash/kontakt.mp4")),
  asset(require("../../../assets/training/leash/to-skridt.mp4")),
  asset(require("../../../assets/training/leash/loes-snor.mp4")),
  asset(require("../../../assets/training/leash/snusepause.mp4")),
];
const titles = [
  "Find kontakten",
  "To små skridt",
  "Når snoren strammer",
  "Tid til at snuse",
];
const captions = [
  "Stå stille et øjeblik. Når din hvalp selv kigger op, så ros og giv en godbid ved dit ben.",
  "Tag to små skridt. Følger din hvalp med i løs snor, så beløn med det samme ved dit ben.",
  "Stop roligt, når snoren bliver stram. Invitér din hvalp tilbage. Gå først videre, når snoren er løs igen.",
  "Giv din hvalp plads til at snuse lidt. Lad den selv vælge, hvad den vil undersøge.",
];
const photos = [
  asset(require("../../../assets/training/leash/kontakt.jpg")),
  asset(require("../../../assets/training/leash/to-skridt.jpg")),
  asset(require("../../../assets/training/leash/loes-snor.jpg")),
  asset(require("../../../assets/training/leash/snusepause.jpg")),
];
const logo = asset(require("../../../assets/brand/asta-logo-sort.png"));
type Props = {
  step: number;
  short: boolean;
  topInset: number;
  bottomInset: number;
  onReady: () => Promise<void>;
  name: string;
  active: boolean;
  silent: boolean;
  subtitles: boolean;
  onAdvance: () => Promise<void>;
  onBack: () => Promise<void>;
  onAsk?: () => Promise<void>;
  onStop: () => Promise<void>;
  onPrefs: (silent: boolean, subtitles: boolean) => Promise<void>;
  dom?: DOMProps;
};

export default function LeashVideo(props: Props) {
  const [muted, mute] = useState(props.silent);
  const [cc, showCC] = useState(props.subtitles);
  return (
    <div
      className="matRoot"
      style={
        {
          "--mat-top": props.topInset + "px",
          "--mat-bottom": props.bottomInset + "px",
        } as React.CSSProperties
      }
    >
      <style>{matCss}</style>
      <WalkStep
        key={props.step}
        {...props}
        silent={muted}
        subtitles={cc}
        onPrefs={async (soundOff, show) => {
          mute(soundOff);
          showCC(show);
          await props.onPrefs(soundOff, show);
        }}
      />
    </div>
  );
}

function WalkStep({
  step,
  short,
  name,
  active,
  silent,
  subtitles,
  onAdvance,
  onReady,
  onStop,
  onBack,
  onAsk,
  onPrefs,
}: Props) {
  const [help, setHelp] = useState(false);
  const [practice, turn] = useState(false);
  const [tip, showTip] = useState(false);
  const [playing, play] = useState(false);
  const [failed, fail] = useState(false);
  const [loading, setLoading] = useState(true);
  // Keep the native still until WebKit has a frame, or needs a manual tap.
  useEffect(() => {
    if (!loading) {
      void onReady();
      return;
    }
    const timer = setTimeout(() => setLoading(false), 3500);
    return () => clearTimeout(timer);
  }, [loading]);
  const ref = useRef<HTMLVideoElement>(null);
  const guide = useRef<HTMLAudioElement>(null);
  const [listening, listen] = useState(false);
  const clip = help ? 2 : step === 1 ? 0 : step === 2 ? 1 : 3;
  const title = titles[clip];
  const started = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const video = ref.current;
    if (!active || !video || video === started.current) return;
    started.current = video;
    void video.play().catch(() => {
      if (ref.current === video) {
        setLoading(false);
        play(false);
      }
    });
  }, [active, practice, clip]);
  useEffect(() => {
    const audio = guide.current;
    const video = ref.current;
    return () => {
      audio?.pause();
      video?.pause();
    };
  }, [practice, clip]);
  useEffect(() => {
    if (!active) {
      ref.current?.pause();
      guide.current?.pause();
    }
  }, [active]);
  function watch(extra = false) {
    guide.current?.pause();
    listen(false);
    turn(false);
    setHelp(extra);
    setLoading(true);
    showTip(false);
    play(false);
    fail(false);
  }
  function toggle() {
    const video = ref.current;
    if (!video || !active) return;
    if (failed) {
      fail(false);
      video.load();
    }
    if (video.paused)
      void video.play().catch((e) => {
        if (e.name !== "AbortError") fail(true);
      });
    else video.pause();
  }
  const action = [
    "Vent på, at " +
      name +
      " kigger op. Ros med det samme, og giv en godbid ved dit ben." +
      (short ? " Ét blik er nok i dag." : ""),
    "Tag to små skridt. Beløn " +
      name +
      " ved dit ben, mens snoren stadig er løs.",
    "Stå stille, og kald roligt på " +
      name +
      ". Gå først videre, når snoren er løs igen.",
    "Lad " +
      name +
      " snuse i fred et øjeblik. I kan sagtens slutte her efter et par gode skridt.",
  ];
  const label =
    (help ? "Hjælp" : short ? "Gå pænt i snor" : "Trin " + step + " af 3") +
    " · " +
    title;
  return (
    <section
      className={"mat3 cinema leash " + (practice ? "turn" : "video")}
      aria-label={"Gå pænt i snor · " + title}
    >
      {practice ? (
        <div className="hero">
          <img className="picture" alt="" src={photos[clip]} />
        </div>
      ) : (
        <video
          ref={ref}
          className="movie"
          poster={photos[clip]}
          src={movies[clip] + "#t=0.01"}
          preload="auto"
          muted={silent}
          playsInline
          aria-label={title}
          onPlaying={() => {
            setLoading(false);
            play(true);
          }}
          onPause={() => play(false)}
          onError={() => {
            setLoading(false);
            fail(true);
          }}
          onEnded={() => {
            play(false);
            turn(true);
          }}
        />
      )}
      <header>
        <button
          className="mini"
          style={{ width: 62, fontSize: 14 }}
          aria-label="Stop her"
          onClick={() => {
            ref.current?.pause();
            guide.current?.pause();
            void onStop();
          }}
        >
          Stop
        </button>
        {practice ? (
          <img className="brand" alt="Asta" src={logo} />
        ) : (
          <button
            className="subtitleSwitch"
            aria-pressed={subtitles}
            onClick={() => void onPrefs(silent, !subtitles)}
          >
            Undertekster {subtitles ? "til" : "fra"}
          </button>
        )}
        {practice ? (
          !failed ? (
            <button
              className="mini"
              aria-label={
                listening ? "Sæt lyd på pause" : "Hør instruktionen igen"
              }
              onClick={() => {
                const a = guide.current;
                if (!a || !active) return;
                if (!a.paused) a.pause();
                else void a.play().catch(() => listen(false));
              }}
            >
              <I n={listening ? "pause" : "sound"} />
            </button>
          ) : (
            <span />
          )
        ) : (
          <button
            className="mini"
            aria-label={silent ? "Slå lyd til" : "Slå lyd fra"}
            onClick={() => void onPrefs(!silent, subtitles)}
          >
            <I n={silent ? "mute" : "sound"} />
          </button>
        )}
      </header>
      {!practice ? (
        <div className="watch">
          {(loading || failed) && (
            <img className="loadingPhoto" src={photos[clip]} alt="" />
          )}
          <button
            className="toggle"
            aria-label={playing ? "Pause" : failed ? "Prøv igen" : "Afspil"}
            onClick={toggle}
          >
            {!playing && !loading && (
              <span>
                <I n="play" />
              </span>
            )}
          </button>
          {(failed || subtitles || silent) && (
            <p>
              {failed && "Videoen kunne ikke afspilles. "}
              {captions[clip]}
            </p>
          )}
          {!playing && !loading && (
            <button
              className="skipClip"
              onClick={() => {
                ref.current?.pause();
                turn(true);
              }}
            >
              Prøv selv <I n="arrow" />
            </button>
          )}
        </div>
      ) : (
        <div className="body">
          <div>
            <small>{label}</small>
            <h1>Nu er det din tur</h1>
            <p>
              {tip
                ? step === 1
                  ? "Gå lidt tættere på, og vent et øjeblik. Giv " +
                    name +
                    " tid til selv at søge kontakt."
                  : "Giv " +
                    name +
                    " tid til at snuse. Prøv så med ét skridt, mens snoren hænger løst."
                : action[clip]}
            </p>
            {!failed && (
              <audio
                ref={guide}
                src={movies[clip]}
                preload="none"
                onPlaying={() => listen(true)}
                onPause={() => listen(false)}
                onEnded={() => listen(false)}
              />
            )}
            {!help && step === 2 && (
              <button className="replay" onClick={() => watch(true)}>
                {name} trækker i snoren
              </button>
            )}
            {!help && step < 3 && (
              <button
                className="replay"
                aria-expanded={tip}
                onClick={() => showTip(!tip)}
              >
                {tip
                  ? "Tilbage til øvelsen"
                  : step === 1
                    ? "Vi har brug for hjælp"
                    : name + " bliver stående"}
              </button>
            )}
          </div>
          <footer>
            <button
              className="main"
              onClick={() => (help ? watch(false) : void onAdvance())}
            >
              {help
                ? "Prøv de to skridt igen"
                : short || step === 3
                  ? "Hvordan gik det?"
                  : step === 1
                    ? "Vi fik kontakt"
                    : name + " følger med"}{" "}
              <I n="arrow" />
            </button>
            <div className="walkTools">
              {step > 1 && !help && (
                <button className="replay" onClick={() => void onBack()}>
                  <I n="back" />
                  Tilbage
                </button>
              )}
              <button className="replay" onClick={() => watch(help)}>
                <I n="replay" />
                Se igen
              </button>
              {onAsk && (
                <button
                  className="replay"
                  onClick={() => {
                    guide.current?.pause();
                    void onAsk();
                  }}
                >
                  Spørg Asta
                </button>
              )}
            </div>
          </footer>
        </div>
      )}
    </section>
  );
}
