import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { FOOTAGE, FootageScene, Seg } from "./scenes";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const FPS = 30;
const C = {
  bg: "#0c0a1a",
  panel: "rgba(255,255,255,0.06)",
  line: "rgba(255,255,255,0.12)",
  text: "#ffffff",
  muted: "#b8b2d3",
  dim: "#6f6890",
  accent: "#C174F2",
  accent2: "#7C5CFF",
  ok: "#5ee6a8",
  bad: "#ff7a8a",
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- timing helpers ----------
const segFrames = (s: Seg) =>
  "freeze" in s
    ? Math.round(s.dur * FPS)
    : Math.round(((s.to - s.from) / (s.rate ?? 1)) * FPS);

export const footageFrames = (sc: FootageScene) =>
  sc.segs.reduce((a, s) => a + segFrames(s), 0);

const srcToOut = (sc: FootageScene, t: number) => {
  let off = 0;
  for (const s of sc.segs) {
    if ("freeze" in s) {
      off += segFrames(s);
      continue;
    }
    if (t < s.from) return off;
    if (t <= s.to) return off + ((t - s.from) / (s.rate ?? 1)) * FPS;
    off += segFrames(s);
  }
  return off - 1;
};

const fadeInOut = (frame: number, dur: number, f = 12) =>
  interpolate(frame, [0, f, dur - f, dur], [0, 1, 1, 0], clamp);

// ---------- background ----------
const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  const a = frame / 240;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 1400,
          left: -300 + Math.sin(a) * 120,
          top: -700 + Math.cos(a * 0.8) * 80,
          background: `radial-gradient(circle, ${C.accent2}55 0%, transparent 60%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1300,
          height: 1300,
          right: -400 + Math.cos(a) * 100,
          bottom: -700 + Math.sin(a * 1.2) * 90,
          background: `radial-gradient(circle, ${C.accent}44 0%, transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({
  children,
  color = C.accent,
  size = 28,
}) => (
  <span
    style={{
      display: "inline-block",
      alignSelf: "flex-start",
      padding: `${size * 0.3}px ${size * 0.75}px`,
      borderRadius: 999,
      border: `2px solid ${color}`,
      color,
      fontSize: size,
      fontWeight: 700,
      letterSpacing: 1.5,
      textTransform: "uppercase",
    }}
  >
    {children}
  </span>
);

// word-by-word rise
const Rise: React.FC<{
  text: string;
  delay?: number;
  size: number;
  weight?: number;
  color?: string;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, size, weight = 800, color = C.text, stagger = 3, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.12, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = interpolate(frame - delay - i * stagger, [0, 18], [0, 1], { ...clamp, easing: ease });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${(1 - p) * size * 0.5}px)`,
              marginRight: size * 0.26,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame, [38, 58], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeInOut(frame, dur, 10) }}>
      <Rise text="Today, incubators run on" size={64} weight={600} color={C.muted} />
      <div style={{ position: "relative", marginTop: 10 }}>
        <Rise text="spreadsheets, emails & DMs." size={110} delay={8} />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "55%",
            height: 10,
            width: `${strike * 100}%`,
            background: C.accent,
            borderRadius: 6,
          }}
        />
      </div>
      <div style={{ marginTop: 40, opacity: interpolate(frame, [62, 78], [0, 1], clamp) }}>
        <Rise text="We built one platform instead." size={64} weight={700} color={C.accent} delay={62} />
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeInOut(frame, dur, 10) }}>
      <div style={{ transform: `scale(${0.9 + s * 0.1})`, textAlign: "center" }}>
        <div
          style={{
            fontSize: 180,
            fontWeight: 800,
            letterSpacing: -4,
            background: `linear-gradient(90deg, #fff 30%, ${C.accent})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          JEB Incubator
        </div>
        <Rise
          text="One platform for founders, investors and the incubator team"
          size={46}
          weight={500}
          color={C.muted}
          delay={14}
          stagger={2}
          style={{ marginTop: 10 }}
        />
        <div style={{ marginTop: 70, opacity: interpolate(frame, [40, 60], [0, 1], clamp), display: "flex", gap: 24, justifyContent: "center" }}>
          <Pill>Live demo</Pill>
          <Pill color={C.muted}>Eva · Elias · Joan</Pill>
          <Pill color={C.muted}>Track II</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PERSONAS = [
  { n: "Lina", r: "Founder", d: "Founder of PetCare+. Shows her startup, answers investors.", c: "#ff9bd2" },
  { n: "Marc", r: "Investor", d: "Looks for promising startups and contacts founders.", c: "#7cc4ff" },
  { n: "Sofia", r: "Admin", d: "Incubator staff. Keeps startups, news, events and users up to date.", c: "#ffd27c" },
];

const Personas: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ padding: "120px 120px", opacity: fadeInOut(frame, dur) }}>
      <Pill>Actors</Pill>
      <Rise text="Three users. One source of truth." size={88} delay={4} style={{ marginTop: 28 }} />
      <div style={{ display: "flex", gap: 40, marginTop: 80 }}>
        {PERSONAS.map((p, i) => {
          const s = spring({ frame: frame - 18 - i * 8, fps, config: { damping: 16, mass: 0.8 } });
          return (
            <div
              key={p.n}
              style={{
                flex: 1,
                padding: 48,
                borderRadius: 32,
                background: C.panel,
                border: `1px solid ${C.line}`,
                opacity: s,
                transform: `translateY(${(1 - s) * 80}px)`,
              }}
            >
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  background: p.c,
                  color: C.bg,
                  fontSize: 60,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {p.n[0]}
              </div>
              <div style={{ fontSize: 64, fontWeight: 800, color: C.text, marginTop: 32 }}>{p.n}</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: p.c, textTransform: "uppercase", letterSpacing: 2 }}>{p.r}</div>
              <div style={{ fontSize: 34, color: C.muted, marginTop: 20, lineHeight: 1.35 }}>{p.d}</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 34, color: C.dim, marginTop: 50, opacity: interpolate(frame, [60, 80], [0, 1], clamp) }}>
        + any visitor, without an account
      </div>
    </AbsoluteFill>
  );
};

// ---------- architecture ----------
const TIERS = [
  { t: "Browser", s: "React SPA", h: "Netlify", c: "#7cc4ff" },
  { t: "REST API", s: "Laravel · routes → controllers → models", h: "Render (Docker)", c: C.accent },
  { t: "Database", s: "PostgreSQL", h: "Supabase", c: C.ok },
];

const Architecture: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ padding: "110px 120px", opacity: fadeInOut(frame, dur) }}>
      <Pill>Under the hood</Pill>
      <Rise text="Client–server, in three tiers" size={88} delay={4} style={{ marginTop: 28 }} />
      <div style={{ display: "flex", alignItems: "center", marginTop: 110 }}>
        {TIERS.map((tier, i) => {
          const s = spring({ frame: frame - 16 - i * 14, fps, config: { damping: 200 } });
          const arrow = interpolate(frame - 26 - i * 14, [0, 16], [0, 1], { ...clamp, easing: ease });
          return (
            <React.Fragment key={tier.t}>
              <div
                style={{
                  flex: i === 1 ? 1.35 : 1,
                  height: 380,
                  padding: 44,
                  borderRadius: 32,
                  background: C.panel,
                  border: `2px solid ${tier.c}`,
                  opacity: s,
                  transform: `scale(${0.85 + s * 0.15})`,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ fontSize: 62, fontWeight: 800, color: C.text }}>{tier.t}</div>
                  <div style={{ fontSize: 36, color: C.muted, marginTop: 14, lineHeight: 1.3 }}>{tier.s}</div>
                </div>
                <div style={{ fontSize: 30, fontWeight: 700, color: tier.c, textTransform: "uppercase", letterSpacing: 2 }}>
                  ☁ {tier.h}
                </div>
              </div>
              {i < TIERS.length - 1 && (
                <div style={{ width: 200, display: "flex", flexDirection: "column", alignItems: "center", opacity: arrow }}>
                  <div style={{ fontSize: 24, color: C.muted, fontWeight: 600, marginBottom: 6 }}>{i === 0 ? "JSON / HTTPS" : "SQL"}</div>
                  <div style={{ width: 120 * arrow, height: 4, background: C.muted, position: "relative" }}>
                    <div
                      style={{
                        position: "absolute",
                        right: -4,
                        top: -10,
                        borderLeft: `18px solid ${C.muted}`,
                        borderTop: "12px solid transparent",
                        borderBottom: "12px solid transparent",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 24, color: C.dim, fontWeight: 600, marginTop: 6 }}>{i === 0 ? "+ token" : ""}</div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ marginTop: 80, fontSize: 40, color: C.muted, opacity: interpolate(frame, [70, 90], [0, 1], clamp) }}>
        Separation of concerns: <span style={{ color: C.text, fontWeight: 700 }}>UI, logic and data</span> can evolve and deploy separately.
      </div>
    </AbsoluteFill>
  );
};

// ---------- chapter card ----------
const ChapterCard: React.FC<{ sc: FootageScene; dur: number }> = ({ sc, dur }) => {
  const frame = useCurrentFrame();
  const wipe = interpolate(frame, [0, 22], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 160px", opacity: out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <div
          style={{
            fontSize: 260,
            fontWeight: 800,
            color: "transparent",
            WebkitTextStroke: `4px ${C.accent}`,
            opacity: wipe,
            transform: `translateX(${(1 - wipe) * -80}px)`,
          }}
        >
          {sc.chapter}
        </div>
        <div>
          <div style={{ opacity: interpolate(frame, [6, 18], [0, 1], clamp) }}>
            <Pill>{sc.kicker}</Pill>
          </div>
          <Rise text={sc.title} size={120} delay={8} style={{ marginTop: 22 }} />
          <Rise text={sc.subtitle} size={46} weight={500} color={C.muted} delay={16} stagger={2} style={{ marginTop: 14 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- footage scene ----------
const BX = 60;
const BY = 180;
const BW = 1240;
const BH = Math.round((BW * 1080) / 1920); // 731
const BAR = 52;

const ClipPlayer: React.FC<{ sc: FootageScene }> = ({ sc }) => {
  let off = 0;
  return (
    <>
      {sc.segs.map((s, i) => {
        const d = segFrames(s);
        const from = off;
        off += d;
        if ("freeze" in s) {
          return (
            <Sequence key={i} from={from} durationInFrames={d} layout="none">
              <Freeze frame={0}>
                <OffthreadVideo
                  src={staticFile(sc.clip)}
                  muted
                  trimBefore={Math.floor(s.freeze * FPS) - 1}
                  style={{ width: "100%", height: "100%" }}
                />
              </Freeze>
            </Sequence>
          );
        }
        return (
          <Sequence key={i} from={from} durationInFrames={d} layout="none">
            <OffthreadVideo
              src={staticFile(sc.clip)}
              muted
              trimBefore={Math.round(s.from * FPS)}
              trimAfter={Math.round(s.to * FPS)}
              playbackRate={s.rate ?? 1}
              style={{ width: "100%", height: "100%" }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

const zoomAt = (sc: FootageScene, frame: number) => {
  if (!sc.zooms) return { s: 1, x: 0.5, y: 0.5 };
  const fr = sc.zooms.map((z) => srcToOut(sc, z.t));
  const g = (k: "s" | "x" | "y") =>
    interpolate(frame, fr, sc.zooms!.map((z) => z[k]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const s = g("s");
  const lim = 0.5 / s;
  return { s, x: Math.min(Math.max(g("x"), lim), 1 - lim), y: Math.min(Math.max(g("y"), lim), 1 - lim) };
};

const Footage: React.FC<{ sc: FootageScene; dur: number }> = ({ sc, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);

  const stepFrames = sc.steps.map((s) => srcToOut(sc, s.t));
  let active = 0;
  stepFrames.forEach((f, i) => {
    if (frame >= f - 4) active = i;
  });
  let path = "/";
  sc.steps.forEach((s, i) => {
    if (i <= active && s.path) path = s.path;
  });

  const z = zoomAt(sc, frame);
  const W = BW;
  const H = BH;

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* header */}
      <div style={{ position: "absolute", left: BX, top: 54, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: "transparent", WebkitTextStroke: `2px ${C.accent}` }}>{sc.chapter}</div>
        <div style={{ fontSize: 58, fontWeight: 800, color: C.text }}>{sc.title}</div>
      </div>

      {/* browser */}
      <div
        style={{
          position: "absolute",
          left: BX,
          top: BY,
          width: BW,
          height: BH + BAR,
          borderRadius: 22,
          overflow: "hidden",
          background: "#fff",
          boxShadow: `0 40px 120px rgba(0,0,0,0.55), 0 0 0 1px ${C.line}`,
          transform: `translateY(${(1 - enter) * 60}px) scale(${0.96 + enter * 0.04})`,
          opacity: enter,
        }}
      >
        <div style={{ height: BAR, background: "#1b1830", display: "flex", alignItems: "center", padding: "0 20px", gap: 10 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />
          ))}
          <div
            style={{
              marginLeft: 22,
              flex: 1,
              height: 34,
              borderRadius: 17,
              background: "rgba(255,255,255,0.08)",
              color: C.muted,
              fontSize: 20,
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              fontWeight: 500,
            }}
          >
            🔒&nbsp; JEB Incubator&nbsp;<span style={{ color: C.text }}>{path}</span>
          </div>
          <div
            style={{
              marginLeft: 16,
              padding: "6px 16px",
              borderRadius: 14,
              background: C.accent,
              color: "#1b1033",
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            {sc.who}
          </div>
        </div>
        <div style={{ position: "relative", width: W, height: H, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              width: W,
              height: H,
              transformOrigin: "0 0",
              transform: `translate(${W / 2}px, ${H / 2}px) scale(${z.s}) translate(${-z.x * W}px, ${-z.y * H}px)`,
            }}
          >
            <ClipPlayer sc={sc} />
          </div>
        </div>
      </div>

      {/* steps panel */}
      <div style={{ position: "absolute", left: BX + BW + 44, top: BY, width: 1920 - (BX + BW + 44) - 50 }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 18 }}>
          What you see
        </div>
        {sc.steps.map((st, i) => {
          const appear = interpolate(frame - (stepFrames[i] - 4), [0, 14], [0, 1], { ...clamp, easing: ease });
          const isActive = i === active;
          const done = i < active;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 16,
                marginBottom: 8,
                padding: isActive ? "14px 16px" : "5px 16px",
                borderRadius: 18,
                background: isActive ? "rgba(193,116,242,0.16)" : "transparent",
                border: isActive ? `1px solid ${C.accent}88` : "1px solid transparent",
                opacity: 0.35 + appear * 0.65,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  flexShrink: 0,
                  borderRadius: 19,
                  background: done ? C.ok : isActive ? C.accent : "transparent",
                  border: done || isActive ? "none" : `2px solid ${C.dim}`,
                  color: "#14102a",
                  fontWeight: 800,
                  fontSize: 22,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {done ? "✓" : isActive ? i + 1 : ""}
              </div>
              <div>
                <div style={{ fontSize: 29, fontWeight: 700, color: isActive ? C.text : done ? C.muted : C.dim, lineHeight: 1.2 }}>
                  {st.title}
                </div>
                {isActive && st.note && (
                  <div style={{ fontSize: 25, color: C.muted, marginTop: 6, lineHeight: 1.3, opacity: appear }}>{st.note}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* concept cards */}
      <div
        style={{
          position: "absolute",
          left: BX + BW + 44,
          width: 1920 - (BX + BW + 44) - 50,
          bottom: 1080 - (BY + BH + BAR),
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.accent, textTransform: "uppercase", marginBottom: 14 }}>
          Software engineering lens
        </div>
        {sc.concepts.map((c, i) => {
          const s = spring({ frame: frame - 24 - i * 12, fps, config: { damping: 15 } });
          return (
            <div
              key={i}
              style={{
                padding: "11px 18px",
                marginTop: 10,
                borderRadius: 16,
                background: C.panel,
                border: `1px solid ${C.line}`,
                borderLeft: `5px solid ${C.accent}`,
                opacity: s,
                transform: `translateX(${(1 - s) * 40}px)`,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, color: C.accent, textTransform: "uppercase", letterSpacing: 1.5 }}>{c.k}</div>
              <div style={{ fontSize: 25, fontWeight: 600, color: C.text, marginTop: 2, lineHeight: 1.25 }}>{c.v}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- trade-offs & next ----------
const TRADEOFFS = [
  { a: "Polling every 3 s", b: "instead of WebSockets", plus: "Simple, runs on free hosting", minus: "Up to 3 s delay" },
  { a: "Server cache (TTL)", b: "for catalog & news", plus: "Fast pages, fewer DB queries", minus: "Data can be a little stale" },
  { a: "Free cloud stack", b: "Netlify · Render · Supabase", plus: "€0, deployed in minutes", minus: "Cold start after idle" },
];

const TradeOffs: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ padding: "110px 120px", opacity: fadeInOut(frame, dur) }}>
      <Pill>Design decisions</Pill>
      <Rise text="No perfect solution, only trade-offs" size={84} delay={4} style={{ marginTop: 28 }} />
      <div style={{ display: "flex", gap: 36, marginTop: 80 }}>
        {TRADEOFFS.map((t, i) => {
          const s = spring({ frame: frame - 16 - i * 10, fps, config: { damping: 200 } });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                padding: 44,
                borderRadius: 30,
                background: C.panel,
                border: `1px solid ${C.line}`,
                opacity: s,
                transform: `translateY(${(1 - s) * 60}px)`,
              }}
            >
              <div style={{ fontSize: 50, fontWeight: 800, color: C.text }}>{t.a}</div>
              <div style={{ fontSize: 30, color: C.dim, marginTop: 8 }}>{t.b}</div>
              <div style={{ fontSize: 34, color: C.ok, marginTop: 40, fontWeight: 600 }}>+ {t.plus}</div>
              <div style={{ fontSize: 34, color: C.bad, marginTop: 16, fontWeight: 600 }}>− {t.minus}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const NEXT = [
  "Protect every write route with authentication + roles",
  "Automated tests: property-based, integration, end-to-end",
  "Real-time chat with WebSockets",
];

const Next: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "130px 120px", opacity: fadeInOut(frame, dur) }}>
      <Pill color={C.ok}>Honest next steps</Pill>
      <Rise text="What we would improve next" size={84} delay={4} style={{ marginTop: 28 }} />
      <div style={{ marginTop: 70 }}>
        {NEXT.map((n, i) => {
          const p = interpolate(frame - 20 - i * 12, [0, 16], [0, 1], { ...clamp, easing: ease });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                fontSize: 48,
                color: C.text,
                fontWeight: 600,
                marginBottom: 40,
                opacity: p,
                transform: `translateX(${(1 - p) * -60}px)`,
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: 10, background: C.accent }} />
              {n}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  const fadeOut = interpolate(frame, [dur - 20, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", opacity: Math.min(s, fadeOut) }}>
      <Rise text="It works. Try it live." size={130} />
      <div
        style={{
          marginTop: 50,
          padding: "22px 48px",
          borderRadius: 24,
          background: C.accent,
          color: "#1b1033",
          fontSize: 54,
          fontWeight: 800,
          opacity: interpolate(frame, [16, 30], [0, 1], clamp),
        }}
      >
        finalproject-jeb.netlify.app
      </div>
      <div style={{ marginTop: 60, fontSize: 40, color: C.muted, opacity: interpolate(frame, [30, 46], [0, 1], clamp) }}>
        Eva · Elias · Joan — thank you!
      </div>
    </AbsoluteFill>
  );
};

// ---------- timeline ----------
type Item = { key: string; dur: number; el: (dur: number) => React.ReactNode; label?: string };

const CH = 66; // chapter card frames

export const buildTimeline = (): Item[] => {
  const items: Item[] = [
    { key: "hook", dur: 110, el: (d) => <Hook dur={d} /> },
    { key: "title", dur: 120, el: (d) => <Title dur={d} /> },
    { key: "personas", dur: 170, el: (d) => <Personas dur={d} /> },
    { key: "arch", dur: 200, el: (d) => <Architecture dur={d} /> },
  ];
  for (const sc of FOOTAGE) {
    items.push({ key: sc.id + "-card", dur: CH, el: (d) => <ChapterCard sc={sc} dur={d} /> });
    items.push({ key: sc.id, dur: footageFrames(sc), el: (d) => <Footage sc={sc} dur={d} />, label: sc.title });
  }
  items.push({ key: "tradeoffs", dur: 230, el: (d) => <TradeOffs dur={d} /> });
  items.push({ key: "next", dur: 170, el: (d) => <Next dur={d} /> });
  items.push({ key: "outro", dur: 150, el: (d) => <Outro dur={d} /> });
  return items;
};

export const totalFrames = () => buildTimeline().reduce((a, i) => a + i.dur, 0);

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const total = totalFrames();
  return (
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(frame / total) * 100}%`, background: C.accent }} />
  );
};

export const Demo: React.FC = () => {
  const items = buildTimeline();
  let off = 0;
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Bg />
      {items.map((it) => {
        const from = off;
        off += it.dur;
        return (
          <Sequence key={it.key} from={from} durationInFrames={it.dur} name={it.key}>
            {it.el(it.dur)}
          </Sequence>
        );
      })}
      <ProgressBar />
    </AbsoluteFill>
  );
};
