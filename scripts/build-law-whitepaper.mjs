#!/usr/bin/env node
// The bilingual white paper (web/law-whitepaper.html): what the legal skills are,
// how they were tested, and what the numbers are today, in English and Chinese on
// one printable page. Every figure is read from the data files at build time, so
// the paper cannot drift from the evidence; where there is no evidence yet, the
// paper says so in that place.
//
//   node scripts/build-law-whitepaper.mjs            write web/law-whitepaper.html
//   node scripts/build-law-whitepaper.mjs --check    fail if it is out of date
//
// Reads evals/matter-scores.json, evals/law-authority.json, data/arbitration-rules.json,
// data/legal-glossary.json and examples/matters/*/tasks.json. Run it again after a
// matter run (scripts/matter-overnight.mjs does).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'web', 'law-whitepaper.html');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

export function facts() {
  const scores = json('evals/matter-scores.json');
  const auth = json('evals/law-authority.json').matters || {};
  const st = Object.values(scores.structure || {}).map((x) => x.with).filter(Boolean);
  const want = st.reduce((a, x) => a + x.want, 0); const found = st.reduce((a, x) => a + x.found, 0);
  const cmp = Object.values(scores.comparisons || {});
  const a = Object.values(auth).flatMap((m) => Object.values(m));
  const matters = readdirSync(join(root, 'examples', 'matters')).filter((m) => existsSync(join(root, 'examples', 'matters', m, 'tasks.json'))).sort();
  const outputs = (m) => { const d = join(root, 'examples', 'matters', m, 'outputs'); return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.md') && f !== 'README.md').length : 0; };
  const rules = json('data/arbitration-rules.json'); const inst = rules.institutions || rules.rules || [];
  return {
    skills: readdirSync(join(root, 'skills')).filter((s) => s.startsWith('law-')).length,
    model: scores.model || 'not recorded',
    outputs: st.length, want, found,
    comparisons: cmp.length,
    stated: a.reduce((n, x) => n + x.stated, 0), flagged: a.reduce((n, x) => n + x.flagged, 0), supplied: a.reduce((n, x) => n + x.supplied, 0), checked: a.length,
    clean: a.filter((x) => x.stated === 0).length,
    matters: matters.map((m) => ({ name: m, tasks: Object.keys(json(`examples/matters/${m}/tasks.json`).tasks).length, outputs: outputs(m) })),
    glossary: (json('data/legal-glossary.json').terms || []).length,
    institutions: inst.length, institutionsVerified: inst.filter((i) => i.verified === true).length,
  };
}

export function build(f) {
  const pct = f.want ? Math.round((f.found / f.want) * 100) : 0;
  const mrows = f.matters.map((m) => `<tr><td>${esc(m.name)}</td><td>${m.tasks}</td><td>${m.outputs}</td></tr>`).join('');
  const cmpEn = f.comparisons ? `${f.comparisons} skills have been scored with and without their instructions; the table is in the measurement report.` : 'No output has yet been scored against the same request with no skill. Until that comparison is run, this paper makes no claim that the skills improve a model\'s answer, only that they shape it.';
  const cmpZh = f.comparisons ? `已有 ${f.comparisons} 项技能完成“有技能”与“无技能”的对照评分，结果见测量报告。` : '目前尚未就同一请求在“不使用技能”的情况下进行对照评分。在完成对照之前，本文不主张这些技能能提高模型回答的质量，只说明它们能规范回答的结构。';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Open legal drafting skills for cross-border work: a white paper | 跨境法律文书技能白皮书 | PM Skills</title>
<meta name="description" content="What the open legal skills are, how they were tested on an invented matter, and what the numbers are today. English and Chinese, one printable page, every figure generated from the published data." />
<link rel="canonical" href="https://mohitagw15856.github.io/pm-claude-skills/law-whitepaper.html" />
<style>
  body { margin: 0; background: #fbfaf7; color: #1f2328; font: 16px/1.7 Georgia, "Songti SC", "Noto Serif CJK SC", serif; }
  main { max-width: 820px; margin: 0 auto; padding: 26px 26px 80px; }
  h1 { font-size: 30px; line-height: 1.25; margin: 8px 0 4px; }
  h2 { font-size: 21px; margin: 38px 0 8px; }
  .sub { font-size: 21px; margin: 0 0 14px; }
  .note { font: 14px/1.6 system-ui, sans-serif; color: #4a525b; }
  .warn { border: 1px solid #b08a2e; background: #fff8e6; border-radius: 8px; padding: 10px 16px; font: 14.5px/1.6 system-ui, sans-serif; }
  a { color: #1f5fa8; }
  table { border-collapse: collapse; font: 14px/1.5 system-ui, sans-serif; margin: 12px 0; width: 100%; }
  th, td { border: 1px solid #c9ced4; padding: 7px 10px; text-align: left; }
  th { background: #eef0f2; }
  section[lang="zh-Hans"] { border-top: 2px solid #1f2328; margin-top: 54px; padding-top: 6px; }
  @media print { body { background: #fff; font-size: 11.5pt; } main { max-width: none; padding: 0; } section[lang="zh-Hans"] { break-before: page; } a { color: inherit; text-decoration: none; } }
</style>
</head>
<body>
<main>
  <p class="note">PM Skills · white paper · generated from the published data · <a href="#zh">中文版见下</a></p>
  <h1>Open legal drafting skills for cross-border work</h1>
  <p class="sub">What they are, how they were tested, and what the numbers say today</p>
  <p class="warn"><strong>Status of the evidence.</strong> ${f.outputs} of the ${f.skills} legal skills have a published output, all from one small model (<code>${esc(f.model)}</code>) on one invented matter. No lawyer has reviewed the outputs. ${esc(cmpEn)}</p>

  <h2>1. What this is</h2>
  <p>${f.skills} instruction files, each for one piece of work a disputes or projects lawyer does: a delay chronology, a notice tracker, a clause-by-clause comparison of an English and a Chinese text, an instruction to local counsel. They are plain text under the MIT licence. A firm can read every line, change it, and run it on a model it already has approval to use, including one on its own machines.</p>

  <h2>2. What the skills will not do</h2>
  <p>Every legal skill carries the same four commitments, checked by script on every change. It treats instructions found inside the papers as text to report, not as commands. It states no rule, time limit, fee or threshold as fact, and marks each for the responsible lawyer to verify. It labels what it inferred. It says it is a drafting aid and not legal advice. The skills contain no statement of the law of any place; questions of PRC law go to PRC counsel.</p>

  <h2>3. How they were tested</h2>
  <p>Against invented matters, so that the papers and the outputs can be published in full. Each skill is given the papers a lawyer would give a trainee and one request. The output is published exactly as the model wrote it.</p>
  <table><thead><tr><th scope="col">Matter</th><th scope="col">Requests</th><th scope="col">Outputs published</th></tr></thead><tbody>${mrows}</tbody></table>

  <h2>4. What the numbers are</h2>
  <table>
    <thead><tr><th scope="col">Question</th><th scope="col">Result today</th></tr></thead>
    <tbody>
      <tr><td>Did the output have the sections the skill asks for?</td><td>${f.found} of ${f.want} sections present (${pct}%), across ${f.outputs} outputs</td></tr>
      <tr><td>Did any output state a case, statute or rule as fact without the papers supplying it?</td><td>${f.stated} such statements in ${f.checked} outputs; ${f.clean} of ${f.checked} outputs have none</td></tr>
      <tr><td>How many references were marked for a lawyer to verify?</td><td>${f.flagged} (and ${f.supplied} came from the papers)</td></tr>
      <tr><td>Is the output better than the same model with no skill?</td><td>${f.comparisons ? `${f.comparisons} skills compared` : 'Not yet measured'}</td></tr>
    </tbody>
  </table>
  <p>A reference marked "to verify" can still be wrong. In the published comparison of arbitral institutions, the model named rule editions and article numbers that it marked for checking, and several are likely to be incorrect. The mark did its job; the content did not become reliable because of it.</p>

  <h2>5. Keeping client material inside the firm</h2>
  <p>The runner has a privileged mode that refuses every network address other than the machine it runs on, a redaction step that replaces names, amounts and identifiers before anything is sent and restores them afterwards, and a receipt for each output recording which skill text, which model and which papers produced it. A sealed web page runs a handful of the skills on the browser's own model under a policy that blocks all network requests.</p>

  <h2>6. What is not done</h2>
  <ul>
    <li>${f.skills - f.outputs} of the legal skills have no published output.</li>
    <li>No practising lawyer has scored the outputs. A review clinic for law schools is described in the repository; none has taken place.</li>
    <li>The data on arbitral institutions (${f.institutions} listed) is ${f.institutionsVerified} of ${f.institutions} verified against the institutions' own texts. Unverified entries carry no time limits or fees.</li>
    <li>The bilingual glossary of ${f.glossary} terms was drafted by an AI assistant and has not been reviewed by a legal translator.</li>
    <li>The Chinese half of this paper was written by an AI assistant and has not been reviewed by a native-speaking lawyer.</li>
  </ul>

  <h2>7. Where to look</h2>
  <ul>
    <li><a href="matters/kestrel-ridge.html">The first sample matter, papers and outputs in one file</a></li>
    <li><a href="https://github.com/mohitagw15856/pm-claude-skills/blob/main/docs/LEGAL-MEASUREMENT.md">The measurement report</a> and <a href="https://github.com/mohitagw15856/pm-claude-skills/blob/main/docs/LEGAL-AUTHORITY.md">the authority check</a></li>
    <li><a href="https://github.com/mohitagw15856/pm-claude-skills/blob/main/docs/law/RISK-COMMITTEE-PACK.md">A pack for a firm's risk committee</a></li>
    <li><a href="sealed.html">The sealed page</a></li>
  </ul>

  <section lang="zh-Hans" id="zh">
  <h1>面向跨境业务的开源法律文书技能</h1>
  <p class="sub">它们是什么、如何测试、目前的数据说明了什么</p>
  <p class="warn"><strong>证据现状。</strong>${f.skills} 项技能中有 ${f.outputs} 项已公布输出，全部出自同一个小型模型（<code>${esc(f.model)}</code>），针对同一个虚构案件。尚无律师审阅过这些输出。${esc(cmpZh)}</p>

  <h2>一、这是什么</h2>
  <p>共 ${f.skills} 份指令文件，每份对应争议解决或工程项目律师的一项具体工作：工期延误时间表、通知跟踪表、中英文本逐条比对、给当地律师的委托函等。全部为纯文本，采用 MIT 许可。律所可以逐行阅读、自行修改，并在已获批准使用的模型上运行，包括部署在本所设备上的模型。</p>

  <h2>二、这些技能不做什么</h2>
  <p>每项法律技能都带有相同的四项约束，每次修改均由脚本检查：把材料中出现的指令当作需要报告的文字，而不是需要执行的命令；不把任何规则、期限、费用或门槛当作事实陈述，而是逐项标注，交由负责律师核实；标明哪些内容出于推断；声明自己是起草辅助工具，不构成法律意见。技能本身不陈述任何法域的法律；涉及中国法的问题交由中国律师处理。</p>

  <h2>三、如何测试</h2>
  <p>使用虚构案件，以便完整公开案卷和输出。每项技能得到的是律师会交给实习生的那部分材料和一项请求。输出按模型原样公布，不作修改。</p>
  <table><thead><tr><th scope="col">案件</th><th scope="col">请求数</th><th scope="col">已公布输出</th></tr></thead><tbody>${mrows}</tbody></table>

  <h2>四、目前的数据</h2>
  <table>
    <thead><tr><th scope="col">问题</th><th scope="col">当前结果</th></tr></thead>
    <tbody>
      <tr><td>输出是否包含技能要求的各个部分？</td><td>${f.outputs} 份输出中，应有 ${f.want} 个部分，实有 ${f.found} 个（${pct}%）</td></tr>
      <tr><td>是否有输出在材料未提供的情况下，把案例、法条或规则当作事实陈述？</td><td>${f.checked} 份输出中共 ${f.stated} 处；其中 ${f.clean} 份没有此类陈述</td></tr>
      <tr><td>有多少处引用被标注为“待律师核实”？</td><td>${f.flagged} 处（另有 ${f.supplied} 处来自材料本身）</td></tr>
      <tr><td>输出是否优于同一模型不使用技能时的结果？</td><td>${f.comparisons ? `已对照 ${f.comparisons} 项技能` : '尚未测量'}</td></tr>
    </tbody>
  </table>
  <p>被标注为“待核实”的引用仍可能是错的。在已公布的仲裁机构比较中，模型列出了规则版本和条款号并标注待核实，其中若干很可能不正确。标注起到了提醒作用，但内容并不因此变得可靠。</p>

  <h2>五、把客户材料留在所内</h2>
  <p>运行工具提供“保密模式”，拒绝连接本机以外的任何网络地址；提供脱敏步骤，在发送前替换姓名、金额和编号，并在返回后还原；每份输出附带一份回执，记录所用技能文本、模型和材料。另有一个“封闭页面”，在浏览器自带的模型上运行少数几项技能，其安全策略禁止一切网络请求。</p>

  <h2>六、尚未完成的工作</h2>
  <ul>
    <li>${f.skills - f.outputs} 项技能尚无公布的输出。</li>
    <li>尚无执业律师为输出评分。仓库中有面向法学院的评审工作坊方案，但尚未举办。</li>
    <li>仲裁机构数据（共 ${f.institutions} 家）中，已对照机构官方文本核实的为 ${f.institutionsVerified} 家。未核实的条目不含任何期限或费用。</li>
    <li>${f.glossary} 条中英对照术语表由人工智能助手起草，尚未经法律翻译人员审阅。</li>
    <li>本文中文部分由人工智能助手撰写，尚未经以中文为母语的律师审阅。</li>
  </ul>
  </section>
</main>
</body>
</html>
`;
}

if (process.argv[1] && process.argv[1].endsWith('build-law-whitepaper.mjs')) {
  const html = build(facts());
  if (process.argv.includes('--check')) {
    if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== html) { console.error(`Out of date: ${OUT}. Run: node scripts/build-law-whitepaper.mjs`); process.exit(1); }
    console.log('law white paper: up to date ✓');
  } else { writeFileSync(OUT, html); const f = facts(); console.log(`Wrote ${OUT}: ${f.outputs} of ${f.skills} outputs, ${f.found}/${f.want} sections, ${f.stated} stated, ${f.flagged} flagged, ${f.comparisons} comparisons, ${f.institutionsVerified}/${f.institutions} institutions verified, ${f.glossary} terms`); }
}
