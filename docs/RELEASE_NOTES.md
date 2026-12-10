# v87.0.0: Professions, regions and China

**1,806 skills across 220 bundles** (from 1,470 across 179 in v86.0.0).

Forty-one new bundles in one release. Twenty-six cover professions and regions that had nothing; fifteen cover everyday life and work in China, with the tools to reach people there: group robots, the mini-programme, mainland models and pages in Chinese.

**Honest status:** no skill in this release has been reviewed by a practitioner in its field. Skills about law, tax, health and public services state no rate, threshold or deadline as fact; each names the official body to confirm it with. The group robot push, the mainland model runner and the agent store kits have not been tested live.

## Professions and regions

Nine skills in each bundle.

| Kind | Bundles |
|---|---|
| Professions | `pm-doctors`, `pm-therapists`, `pm-social-work`, `pm-faith-community`, `pm-manufacturing`, `pm-energy-utilities`, `pm-telecoms`, `pm-ml-engineering`, `pm-aviation`, `pm-maritime`, `pm-biotech-lab`, `pm-libraries-museums`, `pm-gamedev`, `pm-mobile-dev`, `pm-interior-design`, `pm-photo-film`, `pm-authors`, `pm-podcasters`, `pm-fitness`, `pm-local-services` |
| Regions | `pm-uk`, `pm-canada`, `pm-france`, `pm-nordics`, `pm-anz`, `pm-brazil` |

## China

Six skills in each bundle.

| Bundle | For |
|---|---|
| `pm-china-healthcare` | Hospital visits, reports, second opinions, discharge, chronic follow-up |
| `pm-china-property` | Renting, deposits, buying, mortgages, handover, renovation |
| `pm-china-elder-care` | Care plans, family meetings, rotas, home safety, medication lists |
| `pm-china-freelance` | Quotes, service contracts, invoices, chasing payment, side income |
| `pm-china-livestream` | Product line-up, run sheets, claims check, traffic, review, host training |
| `pm-china-short-video` | Positioning, series, hooks, shot lists, data review |
| `pm-china-xiaohongshu` | Account positioning, keywords, note data review |
| `pm-china-wechat-ops` | Official account calendar, communities, WeCom welcome flow, Moments |
| `pm-china-going-global` | Compliance questions, localisation, launch plan, trade shows, first hires |
| `pm-china-cross-border-sellers` | Profit per order, logistics, product compliance, returns |
| `pm-china-finance-careers` | CVs, qualifications, bank tests and interviews, CPA, audit busy season |
| `pm-china-graduate-jobs` | Recruitment calendar, group interviews, offers, the tripartite agreement |
| `pm-china-rural` | Village notices, project applications, co-operatives, farm ledgers, produce listings |
| `pm-china-foreigners` | Work permit papers, payment apps, arrival, renting, hospitals, leaving (answers in English) |
| `pm-greater-china` | Hong Kong, Taiwan and Macau: tenancy, employment, tax filing, MPF (Traditional Chinese) |

### Reaching people in China

- **Group robot push** for Feishu, DingTalk and WeCom, with no server: `integrations/cn-group-webhooks`.
- **WeChat mini-programme:** browse by bundle, favourites and recently viewed.
- **Mainland models:** a table of services and a runner, `docs/zh/models.md` and `integrations/cn-models`.
- **Agent stores:** a listing kit for every skill that has a Chinese version, `integrations/cn-agent-stores`.
- **Pages:** [这个时节用什么](https://mohitagw15856.github.io/pm-claude-skills/cn-now.html), [中文学习路径](https://mohitagw15856.github.io/pm-claude-skills/cn-paths.html), [国内访问入口](https://mohitagw15856.github.io/pm-claude-skills/china-mirrors.html).
- **Quality:** a Chinese description for every new skill, four more full translations, a trigger audit, a reviewer programme in Chinese and a map of official sources.

**Chinese routing:** on the test set, now 368 requests, the right skill comes first 72 to 75 per cent of the time and in the top three 87 to 89 per cent, depending on the method. The previous figures were 86 and 95 per cent on 200 requests. The set is larger and the catalogue has many more near neighbours.

## Tools

- **`scripts/bundle-from-spec.mjs`** builds a whole bundle from one spec file and refuses a name that is taken.
- **Gap finder:** the hosted server counts searches that match nothing, and `scripts/gap-report.mjs` ranks them.
- **`compatible` model provider:** any OpenAI-compatible service, set with three environment variables.
- **The catalogue is read in parts:** pages and the hosted server load an index and one bundle at a time.
- **Pages:** ten animated skill clips, six topic pages, eleven more profession pages, and comparisons with custom GPTs, Anthropic's official skills and MCP servers.
- **Sponsors:** a text row, two more placements and a price table.

## Install

```bash
npx pm-claude-skills@latest add --agent claude-code
npx --registry=https://registry.npmmirror.com pm-claude-skills add --agent trae   # from mainland China
```

Every change is in the [changelog](../CHANGELOG.md).
