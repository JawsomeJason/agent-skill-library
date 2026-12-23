# Repo conventions

These rules apply to every agent and person who edits this repo.

## Layout

- `plugins/<name>/skills/<skill>/` holds a skill: `SKILL.md`, with optional `references/`, `scripts/` and `assets/`.
- `plugins/<name>/.claude-plugin/plugin.json` and the root `.claude-plugin/marketplace.json` are install manifests. Skills never depend on them.
- `plugins/<name>/tests/` holds the tests for that plugin's scripts.
- `scripts/` holds the linter, its rules, its fixtures and its tests.

## Skills follow the Agent Skills spec

Read the [spec](https://agentskills.io/specification) before you write a skill.

- Frontmatter uses the spec's keys: `name`, `description`, `license`, `compatibility`, `metadata` and `allowed-tools`. Any other key must be listed in `extensionKeys` in `scripts/lint-rules.json`, because an agent may reject a key it does not know.
- `name` matches the skill's directory.
- `description` says what the skill does and when to use it, in at most 1024 characters.
- The body of `SKILL.md` stays under 5000 tokens. Put examples and long code in `references/`.

## Skills outlast their tools

- **Agent tools.** Describe the action with a verb, such as "run" or "ask the user". A tool's name differs between agents.
- **Models and vendors.** Name none in a skill's instructions. Describe the category and give a fallback. A script may name the agents it can run.
- **Dependencies.** Scripts use the standard library. A skill that needs packages declares them in `compatibility` and in a `requirements.txt`, and says what to do without them. The skill never installs anything by itself.
- **Script output.** Every script has a schema in `references/schemas/`, so an agent can write the same file by hand when the script cannot run.
- **Links.** Relative links stay inside the skill's folder. The spec is the one external URL a skill may carry, apart from the `$schema` line of a JSON schema.
- **Time.** Prose carries no dates and no words such as `currently`, because both go stale.
- **Reasons.** Every rule says why it exists.
- **Identity.** A skill names neither its author nor a private path, so it works for any user.

## Before you push

```sh
npm install       # once, for the formatter
npm run format    # reflow the Markdown
npm test          # lint the skills and run every test
```

The linter prints `file:line rule message` for each problem. When you add a lint rule, add a fixture that breaks it and a test. When you add a plugin, add its `plugin.json` and its entry in `marketplace.json`. The linter checks that the two agree.

Pin each CI action by its full commit SHA.

`plugins/standards/tests/routing.json` lists requests and the command each one should reach. After you change the `standards` skill's `SKILL.md`, give a fresh agent that file and one request at a time, and score it as `how_to_score` says. The automated test checks that the file is well formed and covers every command. It does not check the routing.
