<sub>[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · **Español** · [Português (BR)](README.pt-BR.md)</sub>

# 🧠 PM Skills: Agent Skills profesionales

> Esta traducción se preparó con asistencia automática. Las correcciones de hablantes nativos son bienvenidas por PR; cómo hacerlo está en [CONTRIBUTING.md](CONTRIBUTING.md).

> **Le pides algo a tu IA y te devuelve el entregable terminado:** el PRD, el informe para stakeholders y la decisión difícil, al nivel de un product manager senior.

Instala y pega esto en tu asistente:

```text
Aquí están mis notas sin pulir de seis entrevistas con clientes: [pega tus notas].
Conviértelas en un PRD de una página, un registro de riesgos con responsables
y un informe para dirección que pueda enviar hoy mismo.
```

Tu asistente carga [user-interview-synthesis](skills/user-interview-synthesis/SKILL.md), [prd-template](skills/prd-template/SKILL.md) y [stakeholder-update](skills/stakeholder-update/SKILL.md) y devuelve los tres documentos, no consejos sobre cómo escribirlos.

PM Skills es una biblioteca open source de 1882 Agent Skills: archivos Markdown (SKILL.md) que enseñan a un asistente de IA a hacer una tarea profesional al nivel de alguien senior, desde escribir un PRD hasta descifrar un contrato de alquiler. Cada skill incluye el marco de trabajo, una plantilla de salida, controles de calidad y antipatrones. Licencia MIT; funciona con Claude, ChatGPT, Gemini, Cursor y Codex. (PM significa Professional, no solo product manager.)

## ⚡ Instalación en 30 segundos

```bash
npx pm-claude-skills add          # cualquier herramienta: Cursor, Codex, Windsurf…
# En Claude Code:  /plugin → busca «pm-skills» (directorio oficial de Anthropic)
npx pm-claude-skills setup        # guiado: detecta tus agentes, muestra el plan, hace copia de seguridad
```

Una skill es solo un archivo Markdown que tu IA lee: instalar copia archivos de texto y desinstalar los borra; nada puede romper tu entorno. Instrucciones por herramienta: [docs/installation.md](docs/installation.md)

## 🔄 Mantenlo actualizado

Las skills mejoran cada semana. Da igual cómo lo instalaste: actualizar es un solo paso.

| Instalaste con | Actualiza con |
|---|---|
| `npx pm-claude-skills add` (cualquier herramienta) | Ejecuta el mismo comando otra vez. `npx pm-claude-skills doctor` muestra qué está instalado y qué está desactualizado. |
| El marketplace de Claude Code | Abre `/plugin`, elige el marketplace pm-claude-skills y pulsa Update. |
| El paquete de Python | `pip install -U pm-skills` |
| El servidor MCP | Usa `npx -y -p pm-claude-skills@latest pm-claude-skills-mcp` en tu configuración MCP y cada vez que arranque usará la última versión. |
| Un fork de este repositorio | El workflow `sync-fork.yml` incluido pone tu `main` al día con el upstream cada semana. Ver [docs/fork-sync.md](docs/fork-sync.md). |

¿Dudas? Las **[preguntas frecuentes en español](docs/faq/es.md)** responden las más comunes.

## 🗺 Qué puedes hacer

| Tu tarea esta semana | Bundle | Qué obtienes | Qué aportas |
|---|---|---|---|
| Convertir investigación en decisiones | [pm-discovery](plugins/pm-discovery/) | Guías de entrevista, síntesis con citas y frecuencia | Transcripciones o notas |
| Escribir el PRD y los informes | [pm-essentials](plugins/pm-essentials/) | PRD, actas, informes a stakeholders, análisis competitivo | Un brief y tus objetivos |
| Planificar el trimestre | [pm-planning](plugins/pm-planning/) | OKR, priorización RICE/MoSCoW/Kano, narrativa de roadmap | Backlog y objetivo de empresa |
| Entregar el sprint y el lanzamiento | [pm-delivery](plugins/pm-delivery/) | Planes de sprint, specs técnicas, tests A/B, checklists | Historias, capacidad, fechas |
| Leer los números | [pm-data](plugins/pm-data/) | Marcos de métricas, análisis de cohortes y churn | Tus métricas o un CSV |
| Tomar la decisión difícil | [pm-decisions](plugins/pm-decisions/) | Decisiones estructuradas con probabilidades (ship-or-slip, renew-or-churn) | El estado real de la decisión |
| Leer antes de firmar | [pm-decoders](plugins/pm-decoders/) | Alquileres, facturas y contratos descifrados, con las cuentas | El documento en sí |
| Conseguir el próximo empleo | [pm-jobsearch](plugins/pm-jobsearch/) | Entender la oferta, mensajes de contacto, preparación de entrevistas | La oferta y tu CV |
| Finiquito y declaración anual en México | [pm-latam](plugins/pm-latam/) | Revisión del finiquito o la liquidación, preparación de la declaración anual, y los equivalentes de Brasil (rescisão CLT, IRPF) | El finiquito, recibos de nómina y constancias |

Los 237 bundles con sus comandos de instalación: [docs/catalogue.md](docs/catalogue.md) · todas las skills: [SKILLS.md](SKILLS.md)

## ✅ Confianza y calidad

- Cada cambio pasa por CI: estructura (SkillCheck L3, las 1882 skills), auditoría de seguridad, detección de duplicados, paridad de traducciones y una batería de inyección de prompts.
- 389 de las 1882 skills tienen casos de evaluación; 28 tienen puntuaciones a ciegas publicadas. Lo que no se ha medido aparece como no medido.
- Las skills legales, fiscales y laborales terminan con un descargo claro e indican a qué profesional acudir; no sustituyen a uno.
- Privacidad: todo corre en local. Las skills, la CLI y los exports no envían nada. Detalles: [docs/TELEMETRY.md](docs/TELEMETRY.md) · [SECURITY.md](SECURITY.md) · licencia: [MIT](LICENSE)

## 💛 Patrocina este proyecto

Muestra tu producto a los product managers, ingenieros, fundadores y responsables de operaciones que usan esta biblioteca. Hay seis espacios de patrocinio y cada uno es exclusivo de un patrocinador durante su periodo.

<!-- sponsor-reach:start (written by scripts/sponsor-report.mjs --update-docs) -->
Cifras a 28 de diciembre de 2026:

| Medida | Cifra | Fuente |
|---|---:|---|
| Estrellas en GitHub | 1742 | GitHub |
| Forks | 321 | GitHub |
| Vistas de páginas del repositorio, últimos 14 días | 15.156 | Tráfico de GitHub |
| Visitantes únicos del repositorio, últimos 14 días | 7711 | Tráfico de GitHub |
| Vistas de la portada del repositorio, donde está el banner del README, últimos 14 días | 2061 (1487 únicos) | Tráfico de GitHub |
| Descargas en npm, últimos 7 días | 12.200 | npm |
| Descargas en npm, últimos 30 días | 48.583 | npm |

Principal origen de las visitas en esos 14 días: Google, 5021 vistas.
<!-- sponsor-reach:end -->

| Puedes reservar | Dónde aparece |
|---|---|
| Banner del README | Arriba del [README en inglés](README.md), bajo el título, en versión clara y oscura |
| Banner del README en chino | Arriba de [README.zh-CN.md](README.zh-CN.md), que es también la portada de los espejos en Gitee y GitCode |
| Playground y sitio | Muro de patrocinadores y pie del playground |
| Boletín de versiones | Una línea identificada como patrocinio en cada número |
| Skill de la semana | Línea «con el apoyo de» en la publicación semanal de la skill destacada |
| Skill patrocinada | Una skill identificada como patrocinada, sobre tu propio producto |

**Para reservar o pedir precios:** escribe a [mohit15856@gmail.com](mailto:mohit15856@gmail.com?subject=Sponsoring%20PM%20Skills). Las condiciones, el informe mensual que recibes y las reglas de las skills patrocinadas están en **[SPONSORS.md](SPONSORS.md)** (en inglés). Las personas pueden patrocinar mediante [GitHub Sponsors](https://github.com/sponsors/mohitagw15856).

Patrocinador actual: **[FocuSee](https://focusee.ai/?utm_source=github&utm_medium=display&utm_campaign=pm_claude_skills_2611&utm_content=readme_sponsor_section)**, desde el 25 de noviembre de 2026.

## 🤝 Participa

Añade una skill con un pull request ([el estándar](SKILL-AUTHORING-STANDARD.md), [CONTRIBUTING](CONTRIBUTING.md)), [pide una](https://github.com/mohitagw15856/pm-claude-skills/issues/new?labels=skill-request&title=Skill:%20) y vótala en el [tech tree](https://mohitagw15856.github.io/pm-claude-skills/tech-tree/), o comparte un resultado en [Show and Tell](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=show-and-tell.yml).

Proyecto: https://github.com/mohitagw15856/pm-claude-skills
