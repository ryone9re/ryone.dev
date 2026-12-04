import { useState, type CSSProperties, type MouseEvent } from "react";
import { Arrow, Hand } from "./Icons";
import { ScrambleText } from "./ScrambleText";

export type MemoryShard = {
  id: string;
  code: string;
  name: string;
  tag: "SYS" | "LIFE" | "WAVE" | "FUEL";
  hexColor: number;
  cssColor: string;
  note: string;
};

export const MEMORY_SHARDS: MemoryShard[] = [
  {
    id: "rust",
    code: "0x01",
    name: "Rust",
    tag: "SYS",
    hexColor: 0x00f0ff,
    cssColor: "var(--cyan)",
    note: "Memory-safe systems. Slightly less serious engineer.",
  },
  {
    id: "haskell",
    code: "0x02",
    name: "Haskell",
    tag: "SYS",
    hexColor: 0x00f0ff,
    cssColor: "var(--cyan)",
    note: "Pure functions floating in an impure, noisy net.",
  },
  {
    id: "dist",
    code: "0x03",
    name: "Distributed Systems",
    tag: "SYS",
    hexColor: 0x00f0ff,
    cssColor: "var(--cyan)",
    note: "Nodes, signals, and finding consensus across the sea.",
  },
  {
    id: "dog",
    code: "0x04",
    name: "Dog",
    tag: "LIFE",
    hexColor: 0xd4ff00,
    cssColor: "var(--acid)",
    note: "Highest-priority process in the ghost. Unconditional joy.",
  },
  {
    id: "lofi",
    code: "0x05",
    name: "Lo-Fi",
    tag: "WAVE",
    hexColor: 0xff2a4b,
    cssColor: "var(--crimson)",
    note: "Warm analog noise for late-night cyberbrain dives.",
  },
  {
    id: "sakanaction",
    code: "0x06",
    name: "Sakanaction",
    tag: "WAVE",
    hexColor: 0xff2a4b,
    cssColor: "var(--crimson)",
    note: "Resonance frequency locked. Night-fishing in the net.",
  },
  {
    id: "gyudon",
    code: "0x07",
    name: "Gyudon",
    tag: "FUEL",
    hexColor: 0xd4ff00,
    cssColor: "var(--acid)",
    note: "Essential cyber-body maintenance fuel. (Yakiniku also accepted.)",
  },
];

const DESTINATIONS = [
  {
    number: "001",
    name: "GitHub",
    description: "Things I build.",
    handle: "@ryone9re",
    url: "https://github.com/ryone9re",
    channel: "SRC // REPO",
  },
  {
    number: "002",
    name: "X / Twitter",
    description: "Signals from everyday life.",
    handle: "@ryone9re",
    url: "https://x.com/ryone9re",
    channel: "FEED // LIVE",
  },
  {
    number: "003",
    name: "Blog",
    description: "A few thoughts, in writing.",
    handle: "blog.ryone.dev",
    url: "https://blog.ryone.dev",
    channel: "LOG // TEXT",
  },
];

function layerStyle(
  depth: number,
  index: number,
  velocity: number,
  reducedMotion: boolean,
): { style: CSSProperties; interactive: boolean } {
  const offset = depth - index;
  const abs = Math.abs(offset);

  if (reducedMotion) {
    const active = Math.round(depth) === index;
    return {
      interactive: active,
      style: {
        opacity: active ? 1 : 0,
        visibility: active ? "visible" : "hidden",
        pointerEvents: active ? "auto" : "none",
      },
    };
  }

  const z = offset < 0 ? offset * 860 : offset * 540;
  const opacity = Math.max(0, 1 - abs * 1.38);
  const blur = Math.min(10, abs * 9.5);
  const tilt = Math.max(-5, Math.min(5, velocity * 1.6));
  const interactive = abs < 0.42;

  return {
    interactive,
    style: {
      opacity,
      visibility: opacity > 0.01 ? "visible" : "hidden",
      pointerEvents: interactive ? "auto" : "none",
      filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
      transform: `translate3d(0, 0, ${z.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg)`,
    },
  };
}

type DiveLayersProps = {
  depth: number;
  velocity: number;
  activeLayer: number;
  reducedMotion: boolean;
  paused: boolean;
  greeting: boolean;
  onDiveTo: (layer: number) => void;
  onHighFive: (event: MouseEvent<HTMLButtonElement>) => void;
  onSelectShard: (shard: MemoryShard | null) => void;
};

export function DiveLayers({
  depth,
  velocity,
  activeLayer,
  reducedMotion,
  paused,
  greeting,
  onDiveTo,
  onHighFive,
  onSelectShard,
}: DiveLayersProps) {
  const [activeShard, setActiveShard] = useState<MemoryShard>(MEMORY_SHARDS[0]);
  const disableScramble = reducedMotion || paused;

  const l0 = layerStyle(depth, 0, velocity, reducedMotion);
  const l1 = layerStyle(depth, 1, velocity, reducedMotion);
  const l2 = layerStyle(depth, 2, velocity, reducedMotion);
  const l3 = layerStyle(depth, 3, velocity, reducedMotion);

  const handleShardPick = (shard: MemoryShard) => {
    setActiveShard(shard);
    onSelectShard(shard);
  };

  return (
    <div className="spatial-stage" id="main">
      {/* =================================================================
          DEPTH 000m // LAYER 00: SURFACE SHELL (PUBLIC FACADE)
          ================================================================= */}
      <section
        className="dive-layer layer-entry"
        style={l0.style}
        aria-hidden={!l0.interactive}
        aria-labelledby="entry-title"
      >
        <div className="entry-inner">
          <div className="entry-meta micro">
            <span className="eyebrow-tag">DEPTH 000m // PUBLIC</span>
            <span>SEC-09 // NODE: RYONE</span>
            <span className="jp-stamp">表層・境界</span>
          </div>

          <h1
            id="entry-title"
            className="entry-title"
            aria-label="Digital digitaler."
          >
            <span className="title-line" aria-hidden="true">
              {Array.from("DIGITAL").map((letter, i) => (
                <span
                  className="title-letter"
                  key={i}
                  style={{ "--letter": i } as CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </span>
            <span className="title-line title-line-italic" aria-hidden="true">
              <em>
                {Array.from("digitaler.").map((letter, i) => (
                  <span
                    className="title-letter"
                    key={i}
                    style={{ "--letter": i + 7 } as CSSProperties}
                  >
                    {letter}
                  </span>
                ))}
              </em>
            </span>
          </h1>

          <p className="entry-lead">
            Hello, net. I’m <strong>ryone</strong> — just exploring the space
            between code, curiosity, and a good time.
          </p>

          <div className="entry-actions">
            <button
              type="button"
              className="dive-cta"
              onClick={() => onDiveTo(1)}
            >
              <span>DIVE INTO THE SEA</span>
              <span className="cta-jp micro">電脳ダイブ</span>
              <Arrow direction="down" />
            </button>

            <button
              type="button"
              className={`sync-button ${greeting ? "is-greeting" : ""}`}
              onClick={onHighFive}
            >
              <Hand />
              <span>{greeting ? "Right back at you!" : "Hi Five!"}</span>
            </button>
          </div>

          <p className="dive-hint micro" aria-hidden="true">
            SCROLL FORWARD TO FALL DEEPER — THE CORE TRUTH LIES AT 400m
          </p>
        </div>
      </section>

      {/* =================================================================
          DEPTH 120m // LAYER 01: OUTER NET TRACES (PUBLIC COORDINATES)
          ================================================================= */}
      <section
        className="dive-layer layer-net"
        style={l1.style}
        aria-hidden={!l1.interactive}
        aria-labelledby="net-title"
      >
        <div className="net-panel" data-inner-scroll>
          <div className="card-header micro">
            <span>
              <ScrambleText
                text="01 // DEPTH 120m — CLEARANCE: NET-TRACE"
                active={activeLayer === 1}
                disabled={disableScramble}
              />
            </span>
            <span className="jp-stamp">外縁・公開座標</span>
          </div>

          <div className="net-heading">
            <h2 id="net-title">
              The net is vast.
              <br />
              <em>Public traces.</em>
            </h2>
            <p>
              Outer-layer coordinates—you can find me
              <br />
              in these little corners of the net.
            </p>
          </div>

          <div className="net-grid">
            {DESTINATIONS.map((dest) => (
              <a
                key={dest.name}
                className="net-card"
                href={dest.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="net-card-top micro">
                  <span className="net-number">NODE.{dest.number}</span>
                  <span>{dest.handle}</span>
                </div>
                <div className="net-card-name">
                  <h3>{dest.name}</h3>
                  <Arrow />
                </div>
                <div className="net-card-bottom">
                  <p>{dest.description}</p>
                  <span className="net-channel micro">{dest.channel}</span>
                </div>
              </a>
            ))}
          </div>

          <div className="memory-footer">
            <button
              type="button"
              className="layer-next-btn micro"
              onClick={() => onDiveTo(2)}
            >
              BREACH 260m // MEMORY SECTORS <Arrow direction="down" />
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================
          DEPTH 260m // LAYER 02: DEEP MEMORY SECTORS (PERSONAL INTERESTS)
          ================================================================= */}
      <section
        className="dive-layer layer-memory"
        style={l2.style}
        aria-hidden={!l2.interactive}
        aria-labelledby="memory-title"
      >
        <div className="memory-panel" data-inner-scroll>
          <div className="card-header micro">
            <span>
              <ScrambleText
                text="02 // DEPTH 260m — CLEARANCE: DEEP-MEM"
                active={activeLayer === 2}
                disabled={disableScramble}
              />
            </span>
            <span className="jp-stamp">深層・記憶断片</span>
          </div>

          <div className="memory-top">
            <div>
              <h2 id="memory-title">
                Things in my <em>orbit.</em>
              </h2>
              <p className="memory-sub micro">
                PERSONAL MEMORY FRAGMENTS // CLICK A SHARD TO SYNC
              </p>
            </div>

            <div
              className="memory-readout"
              style={{ "--shard-accent": activeShard.cssColor } as CSSProperties}
            >
              <div className="readout-meta micro">
                <span>MEM.{activeShard.code}</span>
                <span>{activeShard.tag}</span>
              </div>
              <div className="readout-name">{activeShard.name}</div>
              <p className="readout-note">{activeShard.note}</p>
            </div>
          </div>

          <div
            className="shard-grid"
            role="listbox"
            aria-label="Interests and memory sectors"
          >
            {MEMORY_SHARDS.map((shard) => {
              const selected = activeShard.id === shard.id;
              return (
                <button
                  key={shard.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`memory-shard ${selected ? "is-selected" : ""}`}
                  style={{ "--shard-accent": shard.cssColor } as CSSProperties}
                  onClick={() => handleShardPick(shard)}
                  onMouseEnter={() => handleShardPick(shard)}
                >
                  <span className="shard-top micro">
                    <span>{shard.code}</span>
                    <span className="shard-tag">{shard.tag}</span>
                  </span>
                  <span className="shard-name">{shard.name}</span>
                </button>
              );
            })}
          </div>

          <div className="memory-footer">
            <button
              type="button"
              className="layer-next-btn micro"
              onClick={() => onDiveTo(3)}
            >
              DIVE TO 400m // GHOST CORE <Arrow direction="down" />
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================
          DEPTH 400m // LAYER 03: ABYSSAL GHOST CORE (DEEPEST CLASSIFIED TRUTH)
          ================================================================= */}
      <section
        className="dive-layer layer-ghost"
        style={l3.style}
        aria-hidden={!l3.interactive}
        aria-labelledby="ghost-title"
      >
        <div className="dossier-card" data-inner-scroll>
          <span className="corner corner-tl" aria-hidden="true" />
          <span className="corner corner-tr" aria-hidden="true" />
          <span className="corner corner-bl" aria-hidden="true" />
          <span className="corner corner-br" aria-hidden="true" />

          <div className="card-header micro">
            <span>
              <ScrambleText
                text="03 // DEPTH 400m — DECRYPTED: GHOST CORE"
                active={activeLayer === 3}
                disabled={disableScramble}
              />
            </span>
            <span className="jp-stamp">最深部・電脳核</span>
          </div>

          <div className="dossier-grid">
            <div className="dossier-left">
              <h2 id="ghost-title">
                Human,
                <br />
                <em>after all.</em>
              </h2>
              <p className="dossier-tagline micro">
                CLEARANCE: LEVEL-09 CORE
                <br />
                SUBJECT: RYONE
                <br />
                STATUS: NOT ALL THAT SERIOUS
              </p>
            </div>

            <div className="dossier-copy">
              <p className="dossier-intro">
                An engineer. A collection of curiosities.
                <br />A small ghost in a vast and infinite net.
              </p>
              <p>
                Sorry—this is where I <em>should</em> list my tech passions and
                strongest stacks, but I’m a slightly un-serious engineer, so…
                nothing here. Appreciate you diving all the way down anyway.
              </p>
              <p>
                Side gigs? I’m always game—<em>if</em> the pay’s on point. If I
                name a number first I end up looking like the villain, so hit me
                with your offer. I’m chill: buy me some legit{" "}
                <strong>yakiniku</strong> and we’re square.
              </p>
              <p className="bio-aside">
                (Geeks write their bios like this, right?)
              </p>
            </div>
          </div>

          <div className="net-actions">
            <button
              type="button"
              className={`sync-button ${greeting ? "is-greeting" : ""}`}
              onClick={onHighFive}
            >
              <Hand />
              <span>{greeting ? "Right back at you!" : "Hi Five!"}</span>
            </button>

            <button
              type="button"
              className="surface-btn micro"
              onClick={() => onDiveTo(0)}
            >
              SURFACE TO 000m <Arrow direction="up" />
            </button>

            <span className="net-copyright micro">
              ryone.dev © {new Date().getFullYear()} // GHOST CONTINUES
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
