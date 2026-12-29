import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import type { SceneId } from "./types";

interface BackgroundStageProps {
  t: number;
  frame: number;
  sceneId: SceneId;
  beatPulse: number;
  downbeatPulse: number;
  cutIndex: number;
  beatIndex: number;
  beatStartFrame: number;
  energy: number;
  bass: number;
  brollClip: string;
}

export const BackgroundStage: React.FC<BackgroundStageProps> = ({
  t,
  sceneId,
  beatPulse,
  downbeatPulse,
  cutIndex,
  beatIndex,
  beatStartFrame,
  energy,
  bass,
  brollClip,
}) => {
  const isMono = sceneId === "phrase3a" && t >= 7.85 && t < 8.65;
  const isRedOverdrive = sceneId === "phrase2b" || (sceneId === "phrase3a" && t >= 8.65);

  const sweepA = Math.sin(t * 1.45) * 28;
  const sweepB = Math.cos(t * 1.15 + 1.1) * 32;
  const curtainDrift = Math.sin(t * 0.9) * 18;
  const clipZoom = 1.14 + beatPulse * 0.06 + (cutIndex % 2) * 0.03;
  const clipOffsetX = ((cutIndex % 3) - 1) * 16 + Math.sin(t * 2.2) * 12;

  const primaryHue = isMono
    ? "rgba(215, 222, 232, 0.20)"
    : isRedOverdrive
    ? "rgba(229, 32, 48, 0.56)"
    : "rgba(200, 30, 43, 0.42)";

  const secondaryHue = isMono
    ? "rgba(130, 140, 160, 0.14)"
    : "rgba(246, 196, 83, 0.20)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isMono ? "#06070A" : "#08060A",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          opacity: isMono ? 0.18 : 0.24 + energy * 0.12,
          filter: isMono
            ? "grayscale(1) contrast(1.4) brightness(0.55) blur(10px)"
            : "grayscale(0.35) contrast(1.25) saturate(1.2) blur(14px)",
          transform: `scale(${clipZoom}) translate3d(${clipOffsetX}px, ${Math.cos(t * 1.7) * 10}px, 0)`,
        }}
      >
        <Sequence key={`bg-${beatIndex}`} from={beatStartFrame} layout="none">
          <OffthreadVideo
            src={staticFile(brollClip)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: isMono
            ? "radial-gradient(circle at 50% 45%, rgba(45,48,58,0.45) 0%, rgba(7,8,12,0.94) 68%)"
            : `radial-gradient(ellipse 80% 65% at ${50 + Math.sin(t * 1.2) * 10}% ${42 + Math.cos(t * 0.9) * 8}%, ${primaryHue} 0%, rgba(48, 6, 13, 0.78) 46%, rgba(7, 6, 10, 0.96) 100%)`,
          mixBlendMode: "screen",
        }}
      />

      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(90deg, rgba(160,16,28,0.18) 0px, rgba(35,4,8,0.06) 44px, rgba(0,0,0,0.42) 96px, rgba(160,16,28,0.14) 140px)`,
          transform: `translateX(${curtainDrift}px) scaleX(${1.06 + bass * 0.03})`,
          opacity: isMono ? 0.12 : 0.45 + downbeatPulse * 0.25,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: "-22%",
          left: `${18 + sweepA}%`,
          width: 640,
          height: "150%",
          background: `linear-gradient(180deg, ${secondaryHue} 0%, rgba(246,196,83,0.0) 75%)`,
          transform: `rotate(${-18 + Math.sin(t * 1.7) * 6}deg)`,
          filter: "blur(36px)",
          opacity: 0.45 + beatPulse * 0.35,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: "-22%",
          right: `${16 - sweepB}%`,
          width: 580,
          height: "150%",
          background: `linear-gradient(180deg, ${isMono ? "rgba(255,255,255,0.14)" : "rgba(200,30,43,0.34)"} 0%, rgba(0,0,0,0) 78%)`,
          transform: `rotate(${19 + Math.cos(t * 1.4) * 7}deg)`,
          filter: "blur(40px)",
          opacity: 0.42 + beatPulse * 0.38,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)",
          transform: `translateY(${(t * 90) % 4}px)`,
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          border: `${2 + downbeatPulse * 14}px solid rgba(255, ${isMono ? "255, 255" : "52, 68"}, ${downbeatPulse * 0.42})`,
          boxShadow: `inset 0 0 ${110 + bass * 90}px rgba(0,0,0,0.88)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
