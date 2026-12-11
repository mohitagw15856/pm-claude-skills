# Model providers

Most of this library needs no model key: a skill is a text file your own assistant reads. A key is only used by the few commands that call a model themselves, such as `pm-claude-skills council`, which has one vendor's model write and another's review.

## Built in

| Provider | Variable to set |
|---|---|
| `anthropic` | `ANTHROPIC_API_KEY` |
| `openai` | `OPENAI_API_KEY` |
| `gemini` | `GEMINI_API_KEY` |
| `meta` | `MODEL_API_KEY` |

## Any OpenAI-compatible service

Model gateways and inference hosts that speak the Chat Completions format work through the `compatible` provider. Set three variables:

```bash
export PM_SKILLS_COMPAT_BASE_URL="https://api.example.com/v1"   # https only
export PM_SKILLS_COMPAT_API_KEY="your key"
export PM_SKILLS_COMPAT_MODEL="the model name that service expects"
```

`compatible` then appears beside the others, for example as the critic in `council`. Requests go to `<base>/chat/completions` with your key as a bearer token. Nothing is sent unless you set these yourself, and the library keeps no copy of the key.

This route has been checked for its request shape and its refusal of a non-https address. It has not been run against a named service by the maintainer.

### Presets

For services this package already knows the address of, name the preset and set only the key:

```bash
export PM_SKILLS_COMPAT_PRESET="deepseek"      # or qwen, kimi, zhipu and the others listed below
export PM_SKILLS_COMPAT_API_KEY="your key"
```

The preset supplies the base address and a default model; `PM_SKILLS_COMPAT_BASE_URL` and `PM_SKILLS_COMPAT_MODEL` still win when set. The list is `bin/lib/provider-presets.json`, generated from the playground's provider list by `scripts/build-cn-model-table.mjs`, and described in [zh/models.md](zh/models.md). An unknown preset name is an error, never a silent fallback. No preset has been run against its service by the maintainer.

## A named provider for a sponsor

A sponsor that sells model access can be added as a named provider with a short usage guide. It is labelled as sponsored wherever it appears, it is never the default, and it is removed when the term ends. The `compatible` route above stays open to every service whether or not it sponsors. Terms are in [SPONSORS.md](../SPONSORS.md).
