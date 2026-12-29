import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
START = 149.7339
END = 167.9151
FPS = 60
DURATION = END - START
DURATION_FRAMES = round(DURATION * FPS)


def main() -> None:
    beats_raw = json.loads((ROOT / "data" / "beats.json").read_text(encoding="utf-8"))
    tx_raw = json.loads((ROOT / "data" / "transcript.json").read_text(encoding="utf-8"))

    beats = [round(t - START, 4) for t in beats_raw["beats"] if START - 0.01 <= t <= END + 0.01]
    downbeats = [round(t - START, 4) for t in beats_raw["downbeats"] if START - 0.01 <= t <= END + 0.01]
    cuts = [round(t - START, 4) for t in beats_raw["cuts"] if START - 0.01 <= t <= END + 0.01]
    # Normalize endpoints cleanly
    if cuts and cuts[0] > 0.0:
        cuts.insert(0, 0.0)
    if cuts and cuts[-1] < round(DURATION, 4):
        cuts.append(round(DURATION, 4))

    i0 = int(round(START * FPS))
    energy = [round(float(v), 3) for v in beats_raw["energy_60fps"][i0 : i0 + DURATION_FRAMES]]
    bass = [round(float(v), 3) for v in beats_raw["bass_60fps"][i0 : i0 + DURATION_FRAMES]]
    while len(energy) < DURATION_FRAMES:
        energy.append(energy[-1] if energy else 0.0)
    while len(bass) < DURATION_FRAMES:
        bass.append(bass[-1] if bass else 0.0)

    # Extract relative word timestamps in window
    rel_words = []
    for w in tx_raw["words"]:
        if w["end"] >= START and w["start"] <= END:
            rel_words.append(
                {
                    "w": w["w"],
                    "start": round(max(0.0, w["start"] - START), 3),
                    "end": round(min(DURATION, w["end"] - START), 3),
                }
            )

    def pick_words(abs_start: float, abs_end: float):
        return [
            {
                "w": w["w"].strip(".,!?").upper(),
                "start": round(max(0.0, w["start"] - START), 3),
                "end": round(min(DURATION, w["end"] - START), 3),
            }
            for w in tx_raw["words"]
            if w["start"] >= abs_start - 0.05 and w["start"] <= abs_end + 0.02
        ]

    # Exact structured scenes matching storyboard.md (Coro 2)
    phrases = [
        {
            "id": "pickup",
            "kind": "pickup",
            "label": "NOW",
            "start": 0.686,
            "end": 1.07,
            "words": pick_words(150.42, 150.55),
        },
        {
            "id": "phrase-1a",
            "kind": "hero1",
            "label": "THIS LOOKS LIKE A JOB FOR ME",
            "start": 1.006,
            "end": 3.216,
            "words": pick_words(150.74, 152.35),
        },
        {
            "id": "ticker-1",
            "kind": "ticker",
            "label": "So everybody just follow me",
            "start": 2.786,
            "end": 5.352,
            "words": pick_words(152.52, 154.35),
        },
        {
            "id": "phrase-2a",
            "kind": "hero2",
            "label": "CAUSE WE NEED A LITTLE CONTROVERSY",
            "start": 4.926,
            "end": 7.488,
            "words": pick_words(154.66, 155.85),
        },
        {
            "id": "phrase-3a",
            "kind": "hero3",
            "label": "CAUSE IT FEELS SO EMPTY WITHOUT ME",
            "start": 6.706,
            "end": 9.625,
            "words": pick_words(156.44, 158.65),
        },
        {
            "id": "phrase-1b",
            "kind": "hero1b",
            "label": "I SAID THIS LOOKS LIKE A JOB FOR ME",
            "start": 9.126,
            "end": 11.761,
            "words": pick_words(158.86, 160.90),
        },
        {
            "id": "ticker-2",
            "kind": "ticker",
            "label": "So everybody just follow me",
            "start": 11.366,
            "end": 13.897,
            "words": pick_words(161.10, 162.95),
        },
        {
            "id": "phrase-2b",
            "kind": "hero2b",
            "label": "CAUSE WE NEED A LITTLE CONTROVERSY",
            "start": 13.566,
            "end": 16.045,
            "words": pick_words(163.30, 164.35),
        },
        {
            "id": "phrase-3b",
            "kind": "hero3b",
            "label": "CAUSE IT FEELS SO EMPTY WITHOUT ME",
            "start": 15.286,
            "end": round(DURATION, 3),
            "words": pick_words(165.02, 167.25),
        },
    ]

    gaps = [round(cuts[i + 1] - cuts[i], 4) for i in range(len(cuts) - 1)]
    out = {
        "title": "Without Me",
        "artist": "Eminem",
        "album": "The Eminem Show",
        "year": "2002",
        "audioFile": "audio/without-me.flac",
        "coverFile": "cover.jpg",
        "audioTotalDuration": round(float(beats_raw["duration"]), 4),
        "startSec": START,
        "endSec": END,
        "duration": round(DURATION, 4),
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "durationInFrames": DURATION_FRAMES,
        "bpm": beats_raw["bpm"],
        "maxCutGapSec": max(gaps) if gaps else 0.0,
        "beats": beats,
        "downbeats": downbeats,
        "cuts": cuts,
        "energy": energy,
        "bass": bass,
        "phrases": phrases,
        "words": rel_words,
        "brollClips": [f"broll/clip_{i:02d}.mp4" for i in range(1, 11)],
    }

    dest = ROOT / "src" / "editData.json"
    dest.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(
        f"Wrote {dest} | frames={DURATION_FRAMES} | beats={len(beats)} | "
        f"cuts={len(cuts)} | max_gap={out['maxCutGapSec']:.4f}s | phrases={len(phrases)}"
    )


if __name__ == "__main__":
    main()
