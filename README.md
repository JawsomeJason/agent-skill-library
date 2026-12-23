# Agent skill library

Two plugins that make a coding agent work from evidence instead of guesses. Each one holds a skill: a folder of instructions, scripts and output schemas that the agent loads when a task needs it.

| Plugin | What the agent can do with it |
| --- | --- |
| [`standards`](plugins/standards/README.md) | Turn a repo's code review comments into written coding standards, then test each rule and delete the ones agents already follow. |
| [`reference-craft`](plugins/reference-craft/README.md) | Measure screenshots and screen recordings: colors, layout, motion curves and sound timing. |

The skills follow the open [Agent Skills spec](https://agentskills.io/specification), so the same folder works in Claude Code, Codex and other agents that read it.

## Example: read a spring out of a recording

You want to match how a sheet opens in an existing app. [`sheet-open.csv`](plugins/reference-craft/examples/sheet-open.csv) holds the sheet's progress at each frame of one second at 60 fps. It was generated from a spring with stiffness 220 and damping ratio 0.6, so the right answer is known.

```sh
python3 plugins/reference-craft/skills/reference-measure/scripts/timing.py --csv plugins/reference-craft/examples/sheet-open.csv
```

```text
# timing: sheet-open.csv
- 60 samples at 59.88 fps (one frame = 16.7 ms)
- onset 0.1s, settle 0.5167s, duration 416.7 +- 16.7 ms
- best fit spring (k=220.1, zeta=0.6), rmse 0.0003, overshoot 9.5%; next linear 0.0409
```

The script recovers the spring and states its error of one frame. The agent puts those numbers in the code instead of tuning the animation by eye. The same script reads a video directly when you give it a region and a time window.

To run it yourself, install the packages in [`requirements.txt`](plugins/reference-craft/skills/reference-measure/scripts/requirements.txt) first.

## Install

In Claude Code:

```text
/plugin marketplace add JawsomeJason/agent-skill-library
/plugin install standards@agent-skill-library
```

In any other agent, use the [skills CLI](https://skills.sh):

```sh
npx skills add JawsomeJason/agent-skill-library --skill standards
```

To install the other plugin, use `reference-craft@agent-skill-library` in Claude Code, or `--skill reference-measure` with the skills CLI.

## How it is tested

```sh
npm test
```

This command needs Node 22 or later, and nothing to install. It runs two things:

- **A linter for the skills.** [`scripts/lint.mjs`](scripts/lint.mjs) checks each skill against the spec and the rules in [AGENTS.md](AGENTS.md) that a script can judge. Every lint rule has a fixture that breaks it.
- **Tests for the scripts.** The `standards` tests run against real temporary git repos and a fake code host. The `reference-craft` tests generate video, audio and images with known values, then check that the scripts measure those values. One test runs the example above and compares its output with this page.

The `reference-craft` tests skip when the Python packages or `ffmpeg` are missing. CI installs both and fails if any of those tests skip.

The skills' instructions are not covered. The tests check the scripts, not what an agent does with them.

## License

MIT. See [LICENSE](LICENSE).
