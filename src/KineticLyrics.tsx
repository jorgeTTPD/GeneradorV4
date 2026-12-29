import React from "react";
import { AbsoluteFill } from "remotion";
import { DISPLAY_FONT, easeOutBack, easeOutExpo } from "./beatUtils";
import type { LyricPhrase, SceneId } from "./types";

interface KineticLyricsProps {
  t: number;
  sceneId: SceneId;
  beatPulse: number;
  downbeatPulse: number;
  phrases: LyricPhrase[];
}

export const KineticLyrics: React.FC<KineticLyricsProps> = ({
  t,
  sceneId,
  beatPulse,
  downbeatPulse,
  phrases,
}) => {
  const pickup = phrases.find((p) => p.kind === "pickup");
  const hero = phrases.find(
    (p) => p.kind !== "pickup" && p.kind !== "ticker" && t >= p.start && t <= p.end
  );

  const showPickup = pickup && t >= pickup.start && t < 1.09;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      {showPickup && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              fontFamily: DISPLAY_FONT,
              fontSize: 280,
              fontWeight: 900,
              letterSpacing: "-0.04em",
              color: "#F8F4EC",
              WebkitTextStroke: "6px #C81E2B",
              transform: `scale(${0.75 + easeOutBack((t - pickup.start) / 0.25) * 0.4}) rotate(-4deg)`,
              textShadow: "0 0 60px rgba(200,30,43,0.9)",
            }}
          >
            NOW
          </div>
        </AbsoluteFill>
      )}

      {hero && sceneId !== "ui1" && sceneId !== "ui2" && (
        <HeroPhraseBlock
          phrase={hero}
          t={t}
          beatPulse={beatPulse}
          downbeatPulse={downbeatPulse}
        />
      )}
    </AbsoluteFill>
  );
};

interface HeroBlockProps {
  phrase: LyricPhrase;
  t: number;
  beatPulse: number;
  downbeatPulse: number;
}

const HeroPhraseBlock: React.FC<HeroBlockProps> = ({ phrase, t, beatPulse, downbeatPulse }) => {
  const isRightAligned = phrase.kind === "hero1";
  const isLeftAligned = phrase.kind === "hero1b";
  const isTopCenter = phrase.kind === "hero2b";
  const isDiagonal = phrase.kind === "hero2";
  const isEmptyScene = phrase.kind === "hero3" || phrase.kind === "hero3b";
  const isOutro = phrase.kind === "hero3b" && t > 17.2;

  const containerStyle: React.CSSProperties = {
    position: "absolute",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px 26px",
    maxWidth: isRightAligned || isLeftAligned ? 980 : 1640,
    opacity: isOutro ? Math.max(0, 1 - (t - 17.2) / 0.25) : 1,
    filter: isOutro ? `blur(${Math.min(16, (t - 17.2) * 48)}px)` : "none",
    transformOrigin: "50% 50%",
  };

  if (isRightAligned) {
    containerStyle.right = 88;
    containerStyle.top = "50%";
    containerStyle.justifyContent = "flex-end";
    containerStyle.textAlign = "right";
    containerStyle.transform = `translateY(-50%) rotate(-2deg) scale(${1 + beatPulse * 0.03})`;
  } else if (isLeftAligned) {
    containerStyle.left = 88;
    containerStyle.top = "50%";
    containerStyle.justifyContent = "flex-start";
    containerStyle.textAlign = "left";
    containerStyle.transform = `translateY(-50%) rotate(2deg) scale(${1 + beatPulse * 0.04})`;
  } else if (isDiagonal) {
    containerStyle.left = "52%";
    containerStyle.top = "38%";
    containerStyle.justifyContent = "center";
    containerStyle.transform = `translate(-50%, -50%) rotate(-4.5deg) scale(${1 + downbeatPulse * 0.05})`;
  } else if (isTopCenter) {
    containerStyle.left = "50%";
    containerStyle.top = "36%";
    containerStyle.justifyContent = "center";
    containerStyle.transform = `translate(-50%, -50%) scale(${1 + beatPulse * 0.04})`;
  } else if (isEmptyScene) {
    containerStyle.left = "50%";
    containerStyle.top = "36%";
    containerStyle.justifyContent = "center";
    containerStyle.transform = `translate(-50%, -50%) scale(${(isOutro ? 1.15 + (t - 17.25) * 0.9 : 1 + beatPulse * 0.03).toFixed(3)})`;
  } else {
    containerStyle.left = "50%";
    containerStyle.top = "44%";
    containerStyle.justifyContent = "center";
    containerStyle.transform = `translate(-50%, -50%) scale(${(isOutro ? 1.15 + (t - 17.25) * 0.9 : 1 + beatPulse * 0.03).toFixed(3)})`;
  }

  return (
    <div style={containerStyle}>
      {phrase.words.map((word, idx) => {
        const entered = t >= word.start - 0.03;
        if (!entered) return null;

        const age = Math.max(0, t - word.start);
        const pop = easeOutBack(age / 0.16);
        const settle = easeOutExpo(age / 0.25);
        const isCurrent = t >= word.start - 0.02 && t <= word.end + 0.1;

        const isKeyWord =
          word.w === "JOB" ||
          word.w === "ME" ||
          word.w === "CONTROVERSY" ||
          word.w === "EMPTY" ||
          word.w === "WITHOUT";

        const isHollow = isEmptyScene && word.w === "EMPTY" && t < word.end + 0.08;
        const rgbSplit =
          (word.w === "CONTROVERSY" && isCurrent) || (word.w === "WITHOUT" && isCurrent);
        const jitterX = rgbSplit ? Math.sin(t * 95 + idx) * 8 : 0;
        const jitterY = rgbSplit ? Math.cos(t * 82 + idx) * 5 : 0;

        const baseSize = isKeyWord
          ? word.w === "CONTROVERSY"
            ? phrase.kind === "hero2b"
              ? 172
              : 148
            : 156
          : isRightAligned || isLeftAligned
          ? 110
          : 118;

        const fillColor = isHollow
          ? "transparent"
          : isCurrent
          ? word.w === "CONTROVERSY" || word.w === "JOB" || word.w === "ME"
            ? "#F6C453"
            : "#FFFFFF"
          : isKeyWord
          ? "#C81E2B"
          : "#F8F4EC";

        const stroke = isHollow
          ? "5px #FFFFFF"
          : isCurrent
          ? "3px rgba(8,6,10,0.6)"
          : "2px rgba(8,6,10,0.45)";

        const shadow = rgbSplit
          ? `-7px 0 0 rgba(255,32,68,0.85), 7px 0 0 rgba(36,220,255,0.75), 0 18px 40px rgba(0,0,0,0.75)`
          : isCurrent
          ? `0 0 38px rgba(246,196,83,0.65), 0 14px 36px rgba(0,0,0,0.72)`
          : `0 12px 28px rgba(0,0,0,0.68)`;

        const floatY = Math.sin(t * 5.2 + idx * 0.9) * 5;

        return (
          <span
            key={`${phrase.id}-${idx}-${word.w}`}
            style={{
              display: "inline-block",
              fontFamily: DISPLAY_FONT,
              fontSize: baseSize,
              fontWeight: 900,
              lineHeight: 0.92,
              letterSpacing: word.w === "CONTROVERSY" ? "-0.045em" : "-0.03em",
              color: fillColor,
              WebkitTextStroke: stroke,
              textShadow: shadow,
              textTransform: "uppercase",
              transform: `translate3d(${jitterX.toFixed(1)}px, ${(
                (1 - settle) * 34 +
                jitterY +
                floatY
              ).toFixed(1)}px, 0) scale(${(
                (isCurrent ? 1.09 : 0.98) *
                (0.7 + pop * 0.3)
              ).toFixed(3)})`,
            }}
          >
            {word.w}
          </span>
        );
      })}
    </div>
  );
};
