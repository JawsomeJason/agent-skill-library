# reference-craft

The `reference-measure` skill reads numbers out of screenshots and screen recordings of an existing interface, so an agent can match it without judging by eye.

| Script | What it measures |
| --- | --- |
| `keyframes.py` | The moments a recording changes scene, with one contact sheet to look at. |
| `timing.py` | When a motion starts and settles, and the easing curve or spring that fits it. |
| `colors.py` | Colors, matched to the nearest design token by CIEDE2000 distance. |
| `layout.py` | Panel positions, sizes and corner radii, in points at a stated design width. |
| `audio.py` | When sounds start, how loud they are and how far music drops under them. |

`common.py` holds the shared code and the cache, so a rerun on the same input reuses the saved result.

Results name the method behind each measurement and tag curve fits as `estimate`. The agent looks at small crops and contact sheets instead of full frames, because images cost far more tokens than numbers.

Use captures of someone else's product for measuring only. The skill tells the agent to keep them out of version control and out of what you ship.

## Requirements

Python 3 with the packages in [`requirements.txt`](skills/reference-measure/scripts/requirements.txt), and the `ffmpeg` and `ffprobe` CLIs for video and audio. Without them, `SKILL.md` gives a procedure to follow by hand.
