import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundStage } from "./BackgroundStage";
import { CameraRig } from "./CameraRig";
import { KineticLyrics } from "./KineticLyrics";
import { SpotifyPlayer } from "./SpotifyPlayer";
import { clamp01, findLastIndex, getPulse, getSceneAt } from "./beatUtils";
import editDataJson from "./editData.json";
import type { EditData } from "./types";

const DATA = editDataJson as EditData;

export const EditComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const beatPulse = getPulse(DATA.beats, t, 0.16);
  const downbeatPulse = getPulse(DATA.downbeats, t, 0.28);
  const cutIndex = findLastIndex(DATA.cuts, t);
  const beatIndex = findLastIndex(DATA.beats, t);
  const beatStartFrame = Math.round((DATA.beats[beatIndex] ?? 0) * fps);
  const energy = DATA.energy[Math.min(frame, DATA.energy.length - 1)] ?? 0;
  const bass = DATA.bass[Math.min(frame, DATA.bass.length - 1)] ?? 0;
  const scene = getSceneAt(t);

  const brollIdx = beatIndex % DATA.brollClips.length;
  const brollClip = DATA.brollClips[brollIdx];

  const activeTicker = DATA.phrases.find(
    (p) => p.kind === "ticker" && t >= p.start && t <= p.end
  );

  const startFrom = Math.round(DATA.startSec * fps);
  const endAt = Math.round(DATA.endSec * fps);
  const audioFadeSec = 1.35;
  const videoFadeSec = 1.15;
  const audioVolume = (f: number) => {
    const localT = f / fps;
    const rem = DATA.duration - localT;
    if (rem >= audioFadeSec) return 1;
    const x = clamp01(rem / audioFadeSec);
    return x * x;
  };
  const fadeOutAlpha = Math.pow(
    clamp01((t - (DATA.duration - videoFadeSec)) / videoFadeSec),
    1.7
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#08060A" }}>
      <Audio
        src={staticFile(DATA.audioFile)}
        startFrom={startFrom}
        endAt={endAt}
        volume={audioVolume}
      />

      <BackgroundStage
        t={t}
        frame={frame}
        sceneId={scene.id}
        beatPulse={beatPulse}
        downbeatPulse={downbeatPulse}
        cutIndex={cutIndex}
        beatIndex={beatIndex}
        beatStartFrame={beatStartFrame}
        energy={energy}
        bass={bass}
        brollClip={brollClip}
      />

      <CameraRig
        t={t}
        sceneId={scene.id}
        sceneProgress={scene.progress}
        beatPulse={beatPulse}
        downbeatPulse={downbeatPulse}
        bass={bass}
      >
        <SpotifyPlayer
          t={t}
          startSec={DATA.startSec}
          audioTotalDuration={DATA.audioTotalDuration}
          title={DATA.title}
          artist={DATA.artist}
          album={DATA.album}
          coverFile={DATA.coverFile}
          sceneId={scene.id}
          beatPulse={beatPulse}
          downbeatPulse={downbeatPulse}
          cutIndex={cutIndex}
          beatIndex={beatIndex}
          beatStartFrame={beatStartFrame}
          energy={energy}
          bass={bass}
          brollClip={brollClip}
          activeTicker={activeTicker}
        />

        <KineticLyrics
          t={t}
          sceneId={scene.id}
          beatPulse={beatPulse}
          downbeatPulse={downbeatPulse}
          phrases={DATA.phrases}
        />
      </CameraRig>

      {/* Subtle beat flash overlay on strong downbeats */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,${(downbeatPulse * 0.14).toFixed(3)}) 0%, rgba(200,30,43,${(downbeatPulse * 0.12).toFixed(3)}) 45%, transparent 100%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
          zIndex: 12,
        }}
      />

      {/* Smooth fade-out to black at ending */}
      {fadeOutAlpha > 0.001 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#08060A",
            opacity: fadeOutAlpha,
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
