# standards

Reviewers often ask for the same conventions in one change after another. The `standards` skill reads a repo's review history, writes those conventions down as numbered rules, and checks which rules change what an agent writes.

| Command | What it does |
| --- | --- |
| `mine` | Reads the review comments and ranks the conventions behind them by frequency and severity. |
| `write` | Writes a standards skill into the repo. Each rule has its reason and the review comments behind it. |
| `prune` | Runs coding tasks with and without each rule, and deletes the rules agents follow without being told. |
| `review` | Adds a standards pass to an ordinary review of a diff. |
| `doctor` | Finds rules whose files have moved or gone, and prune results measured on an older model. |

Start with `mine`, then run `write`. A rule needs comments from at least 3 changes and 2 reviewers, so one person's taste does not become a standard.

## Use

```text
/standards mine
/standards review src/api/
/standards prune §2
```

With no argument, the skill shows a menu and waits.

## Requirements

- `git`.
- Optional: the `gh` or `glab` CLI, signed in. Without one, `mine` reads commits that say they address review feedback and finds fewer conventions.
- Optional: Node, for the scripts. Without it, the agent writes the same files by hand from their schemas.

`prune` starts one full agent session per run and lets the agent run the repo's own commands without asking. On macOS, each run can also reach your login keychain, because agents keep their login there. Use `prune` only on a repo you trust, or inside a container.
