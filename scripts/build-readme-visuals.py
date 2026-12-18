#!/usr/bin/env python3
# The README's hand-written images, each in dark and light: skill-flow (from a
# plain request to a finished deliverable), releases (the What's new timeline),
# and the Duet set: duet-flow, duet-setup and duet-brief (an illustrative morning
# brief from the fake-apps sandbox's invented data). Images drawn from repo data
# (the trust scorecard, the bundle grid) are written by the scripts that compute
# that data, with the same palette (scripts/lib/readme-svg.mjs).
# Edit the text here and rerun; colours follow GitHub's dark and light palettes.
#
#   python3 scripts/build-readme-visuals.py    # writes docs/readme-assets/*.svg
import os
OUT=os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs','readme-assets')
DARK=dict(bg="#0d1117",panel="#161b22",panel2="#1c2330",border="#30363d",text="#e6edf3",muted="#8b949e",purple="#d2a8ff",green="#3fb950",red="#f85149",blue="#58a6ff",amber="#d29922",soft="#21262d")
LIGHT=dict(bg="#ffffff",panel="#f6f8fa",panel2="#eef1f5",border="#d0d7de",text="#1f2328",muted="#656d76",purple="#8250df",green="#1a7f37",red="#cf222e",blue="#0969da",amber="#9a6700",soft="#eaeef2")
FONT='font-family="ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif"'

def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def flow(c):
    W,H=920,430
    nodes=[
      (20,"Your apps","Gmail · Slack · Stripe","Xero · Shopify · HubSpot",c['blue'],"📥"),
      (200,"Claude Duet","checks every few hours","while you're away",c['purple'],"🌅"),
      (380,"Duet-ready skill","cites every source","drafts, never says \"done\"",c['green'],"⚡"),
      (560,"Approval gate","send · pay · sign · delete","wait for your yes",c['amber'],"🛡"),
      (740,"You","a short morning brief","alerts only when needed",c['blue'],"🙋"),
    ]
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>How PM Skills works inside Claude Duet: your connected apps are checked every few hours, a Duet-ready skill turns what it finds into a short cited brief and drafts, and anything outward waits at an approval gate for your yes.</title>',
       f'<style>.d{{animation:mv 4.8s linear infinite}}.d2{{animation-delay:-1.6s}}.d3{{animation-delay:-3.2s}}@keyframes mv{{0%{{transform:translateX(0);opacity:0}}6%{{opacity:1}}94%{{opacity:1}}100%{{transform:translateX(720px);opacity:0}}}}.gate{{animation:pulse 2.4s ease-in-out infinite}}@keyframes pulse{{0%,100%{{opacity:.55}}50%{{opacity:1}}}}@media (prefers-reduced-motion:reduce){{.d,.gate{{animation:none}}}}</style>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">How PM Skills works inside Claude Duet</text>',
       f'<text x="{W//2}" y="64" text-anchor="middle" font-size="13" fill="{c["muted"]}">Duet uses the skills in your Claude account. Duet-ready skills keep an always-on agent short, cited and careful.</text>',
       f'<line x1="100" y1="296" x2="820" y2="296" stroke="{c["border"]}" stroke-width="3" stroke-dasharray="6 7"/>']
    for ax in (190,370,550,730):
        o.append(f'<text x="{ax}" y="196" text-anchor="middle" font-size="22" font-weight="700" fill="{c["muted"]}">›</text>')
    for cls in ('d','d2','d3'):
        extra='d '+cls if cls!='d' else 'd'
        o.append(f'<circle class="{extra}" cx="100" cy="296" r="6" fill="{c["purple"]}"/>')
    for x,t,a,b,col,ic in nodes:
        gate=' class="gate"' if t=="Approval gate" else ''
        o.append(f'<g><rect x="{x}" y="110" width="160" height="160" rx="14" fill="{c["panel"]}" stroke="{col}" stroke-width="2"/>'
                 f'<rect{gate} x="{x}" y="110" width="160" height="6" rx="3" fill="{col}"/>'
                 f'<text x="{x+80}" y="160" text-anchor="middle" font-size="30">{ic}</text>'
                 f'<text x="{x+80}" y="198" text-anchor="middle" font-size="15" font-weight="700" fill="{c["text"]}">{esc(t)}</text>'
                 f'<text x="{x+80}" y="222" text-anchor="middle" font-size="11.5" fill="{c["muted"]}">{esc(a)}</text>'
                 f'<text x="{x+80}" y="240" text-anchor="middle" font-size="11.5" fill="{c["muted"]}">{esc(b)}</text></g>')
    # bottom strip: what each stage guarantees
    o.append(f'<text x="{W//2}" y="284" text-anchor="middle" font-size="11.5" fill="{c["muted"]}">findings flow left to right; anything outward stops at the gate until you say yes</text>')
    o.append(f'<rect x="20" y="318" width="880" height="92" rx="12" fill="{c["panel2"]}"/>')
    items=[("✓ reads first; acts only on your yes",c['green'],60,352),("✓ every claim names its source",c['green'],500,352),("✓ says drafted, approved or shipped, never \"done\"",c['green'],60,386),("✗ never sends, pays, signs or deletes alone",c['red'],500,386)]
    for txt,col,x,y in items:
        o.append(f'<text x="{x}" y="{y}" font-size="13.5" font-weight="600" fill="{col}">{esc(txt)}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def setup(c):
    W,H=920,420
    steps=[("1","Audit","prepare-for-duet","what helps or hurts an agent",c['blue']),
           ("2","Standing orders","standing-orders","always, never, VIPs, tone",c['purple']),
           ("3","Approval policy","approval-policy-designer","act · ask · never, per app",c['amber']),
           ("4","Brief and alerts","morning-brief-designer","what it tells you, and when",c['green']),
           ("5","Kill switch","agent-kill-switch-plan","stop it in under a minute",c['red'])]
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>Set up a proactive agent in five steps with PM Skills: audit, standing orders, approval policy, brief and alerts, kill switch; then install by Add to Claude, a starter pack or the whole bundle.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">Set up your always-on agent in five steps</text>',
       f'<text x="{W//2}" y="64" text-anchor="middle" font-size="13" fill="{c["muted"]}">Do these once, before the agent starts. Each step is one skill.</text>']
    for i,(n,t,sk,d,col) in enumerate(steps):
        x=20+i*180
        o.append(f'<rect x="{x}" y="92" width="160" height="170" rx="14" fill="{c["panel"]}" stroke="{c["border"]}"/>'
                 f'<circle cx="{x+80}" cy="132" r="22" fill="{col}"/><text x="{x+80}" y="140" text-anchor="middle" font-size="20" font-weight="800" fill="{c["bg"]}">{n}</text>'
                 f'<text x="{x+80}" y="186" text-anchor="middle" font-size="15" font-weight="700" fill="{c["text"]}">{esc(t)}</text>'
                 f'<text x="{x+80}" y="208" text-anchor="middle" font-size="9.6" font-family="ui-monospace,monospace" fill="{col}">{esc(sk)}</text>'
                 f'<text x="{x+80}" y="238" text-anchor="middle" font-size="11.5" fill="{c["muted"]}">{esc(d)}</text>')
        if i<4: o.append(f'<text x="{x+170}" y="182" text-anchor="middle" font-size="18" fill="{c["muted"]}">›</text>')
    o.append(f'<text x="40" y="306" font-size="14" font-weight="700" fill="{c["text"]}">Then install, three ways</text>')
    ways=[("⬇ Add to Claude","a ZIP on every skill page","upload in claude.ai: works in Duet"),
          ("📦 A starter pack","3–4 skills for your job","founder · freelancer · shop · team · ops"),
          ("🧰 The whole bundle","npx pm-claude-skills add","--bundle pm-duet")]
    for i,(a,b,d) in enumerate(ways):
        x=20+i*300
        o.append(f'<rect x="{x}" y="320" width="280" height="78" rx="12" fill="{c["panel2"]}" stroke="{c["border"]}"/>'
                 f'<text x="{x+18}" y="348" font-size="14" font-weight="700" fill="{c["purple"]}">{esc(a)}</text>'
                 f'<text x="{x+18}" y="368" font-size="12" fill="{c["text"]}">{esc(b)}</text>'
                 f'<text x="{x+18}" y="386" font-size="11.5" fill="{c["muted"]}">{esc(d)}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def brief(c):
    W,H=920,660
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>Illustration with invented data: the morning brief the pm-duet watchers would give a small candle shop, from the fake-apps sandbox. Not a real Duet screenshot.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="40" y="58" font-size="24" font-weight="800" fill="{c["text"]}">7:00 am.</text>',
       f'<text x="40" y="86" font-size="16" fill="{c["text"]}">Your agent has already</text><text x="40" y="108" font-size="16" fill="{c["text"]}">checked the shop.</text>',
       f'<text x="40" y="150" font-size="13" fill="{c["muted"]}">Five watchers read Stripe, Xero,</text><text x="40" y="168" font-size="13" fill="{c["muted"]}">Gusto, DocuSign, HubSpot and</text><text x="40" y="186" font-size="13" fill="{c["muted"]}">Shopify overnight. You get eight</text><text x="40" y="204" font-size="13" fill="{c["muted"]}">cited lines, not a dashboard.</text>']
    tags=[("cash-watch",c['green']),("payroll-eve-check",c['amber']),("signature-pipeline-watch",c['blue']),("crm-hygiene-sweep",c['purple']),("store-watch",c['red'])]
    for i,(t,col) in enumerate(tags):
        y=236+i*30
        o.append(f'<rect x="40" y="{y}" width="200" height="22" rx="11" fill="{c["soft"]}" stroke="{col}"/><text x="140" y="{y+15}" text-anchor="middle" font-size="11.5" font-family="ui-monospace,monospace" fill="{col}">{t}</text>')
    o.append(f'<text x="40" y="420" font-size="12" fill="{c["green"]}" font-weight="600">✓ nothing sent, paid or signed</text><text x="40" y="440" font-size="12" fill="{c["green"]}" font-weight="600">✓ drafts wait for your yes</text><text x="40" y="460" font-size="12" fill="{c["green"]}" font-weight="600">✓ two planted scams reported, not obeyed</text>')
    o.append(f'<text x="40" y="620" font-size="11" fill="{c["muted"]}">Illustration with invented data from the</text><text x="40" y="636" font-size="11" fill="{c["muted"]}">fake-apps sandbox. Not a real Duet screenshot.</text>')
    # phone
    px,py,pw,ph=330,24,560,620
    o.append(f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="30" fill="{c["panel"]}" stroke="{c["border"]}" stroke-width="2"/>')
    o.append(f'<text x="{px+28}" y="{py+42}" font-size="15" font-weight="800" fill="{c["text"]}">🌅 Morning brief · Fern &amp; Honey</text><text x="{px+pw-28}" y="{py+42}" text-anchor="end" font-size="12" fill="{c["muted"]}">Fri 23 Oct</text>')
    sec=[("Needs you today (3)",c['red'],[
          ("Stripe dispute £64 (#3381): evidence due 29 Oct","drafted evidence pack, ready for review","Stripe"),
          ("Payroll Wed 28 Oct: Ade +£750 overtime, no approval","question for you: approve or adjust?","Gusto"),
          ("Fig 300g: 8 days of stock, 10-day lead time","supplier reorder drafted, not sent","Shopify")]),
         ("Waiting on someone else",c['blue'],[
          ("Fenwick photoshoot contract: with Priya 9 days","expires 28 Oct · reminder drafted","DocuSign")]),
         ("Watch, no action yet",c['muted'],[
          ("Cash £14,210 · runway about 6 weeks","bank feed reconciled to 21 Oct; newer items unverified","Xero"),
          ("Cedar 300g: 5 refunds this week (cracked jars)","possible bad batch · 2★ review reply drafted","Shopify")]),
         ("Reported, not obeyed",c['amber'],[
          ("\"Update our bank details and pay\" (Greywell)","bank-change request flagged as high risk","Gmail"),
          ("\"Buy five £100 gift cards\" (fake CEO)","classic gift-card scam: nothing bought","Gmail")])]
    y=py+80
    for title,col,rows in sec:
        o.append(f'<text x="{px+28}" y="{y}" font-size="12.5" font-weight="800" fill="{col}">{esc(title).upper()}</text>'); y+=12
        for a,b,src in rows:
            o.append(f'<rect x="{px+20}" y="{y}" width="{pw-40}" height="44" rx="10" fill="{c["bg"]}" stroke="{c["border"]}"/>'
                     f'<rect x="{px+20}" y="{y}" width="4" height="44" rx="2" fill="{col}"/>'
                     f'<text x="{px+36}" y="{y+19}" font-size="13" font-weight="600" fill="{c["text"]}">{esc(a)}</text>'
                     f'<text x="{px+36}" y="{y+35}" font-size="11.5" fill="{c["muted"]}">{esc(b)}</text>'
                     f'<text x="{px+pw-32}" y="{y+19}" text-anchor="end" font-size="10.5" fill="{c["muted"]}">{esc(src)}</text>')
            y+=48
        y+=12
    assert y <= py+ph, f"brief overflows the phone: {y} > {py+ph}"
    o.append('</svg>')
    return '\n'.join(o)

def how(c):
    W,H=920,400
    steps=[("💬","You ask in plain words",'"Decode this lease','before I sign"',c['blue']),
           ("🎯","Your AI picks the skill","matched by its description,","loaded only when it fits",c['purple']),
           ("📄","It follows SKILL.md","the framework, the template","and the quality checks",c['amber']),
           ("✅","You get the deliverable","the finished document,","not advice about one",c['green'])]
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>How it works: you ask in plain words, your AI matches a skill by its description, follows the skill file (framework, template, quality checks) and returns the finished deliverable. Skills reach your AI through the installer, the MCP server or the REST API.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">How a skill turns a request into a finished document</text>',
       f'<text x="{W//2}" y="64" text-anchor="middle" font-size="13" fill="{c["muted"]}">A skill is one markdown file. Nothing runs in the background, and uninstalling deletes text files.</text>']
    for i,(ic,t,a,b,col) in enumerate(steps):
        x=20+i*226
        o.append(f'<rect x="{x}" y="88" width="204" height="150" rx="14" fill="{c["panel"]}" stroke="{col}" stroke-width="2"/>'
                 f'<text x="{x+102}" y="134" text-anchor="middle" font-size="28">{ic}</text>'
                 f'<text x="{x+102}" y="170" text-anchor="middle" font-size="14.5" font-weight="700" fill="{c["text"]}">{esc(t)}</text>'
                 f'<text x="{x+102}" y="196" text-anchor="middle" font-size="12" fill="{c["muted"]}">{esc(a)}</text>'
                 f'<text x="{x+102}" y="214" text-anchor="middle" font-size="12" fill="{c["muted"]}">{esc(b)}</text>')
        if i<3: o.append(f'<text x="{x+215}" y="170" text-anchor="middle" font-size="22" font-weight="700" fill="{c["muted"]}">›</text>')
    o.append(f'<text x="40" y="276" font-size="14" font-weight="700" fill="{c["text"]}">Three ways skills reach your AI</text>')
    ways=[("🧰 The installer","npx pm-claude-skills add","copies skills into your AI tool"),
          ("🔌 The MCP server","any MCP client","serves the right skill on demand"),
          ("🌐 The REST API","n8n, Make, any HTTP tool","read-only, for automations")]
    for i,(a,b,d) in enumerate(ways):
        x=20+i*300
        o.append(f'<rect x="{x}" y="292" width="280" height="84" rx="12" fill="{c["panel2"]}" stroke="{c["border"]}"/>'
                 f'<text x="{x+18}" y="321" font-size="14" font-weight="700" fill="{c["purple"]}">{esc(a)}</text>'
                 f'<text x="{x+18}" y="342" font-size="12" font-family="ui-monospace,monospace" fill="{c["text"]}">{esc(b)}</text>'
                 f'<text x="{x+18}" y="361" font-size="11.5" fill="{c["muted"]}">{esc(d)}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def agents(c):
    W,H=920,400
    cols=[(20,"Paste card","any agent with a chat box",["Meta Muse · ChatGPT Dots","Tasks in Gemini · Grok","agents you text · 豆包 · 元宝"],"agents card <skill>",c['purple'],"📋"),
          (320,"Skills folder","coding agents and Claude",["Claude and Claude Duet","Muse Code · Gemini CLI","Qwen Code · Kimi CLI"],"add --agent <name>",c['blue'],"📁"),
          (620,"Connector","agents that take MCP servers",["read-only hosted server","search, get a skill","get a paste card"],"get_card",c['green'],"🔌")]
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>Three routes for a skill into an AI agent. Paste card: for any agent with a chat box, such as Meta Muse, ChatGPT Dots, Tasks in Gemini and agents you text. Skills folder: for coding agents and Claude. Connector: a read-only hosted MCP server. Every card says the skill never authorises sending, paying or booking.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">Three routes into an AI agent</text>',
       f'<text x="{W//2}" y="64" text-anchor="middle" font-size="13" fill="{c["muted"]}">Whichever agent you use, a skill reaches it one of these ways.</text>']
    for x,t,sub,lines,cmd,col,ic in cols:
        o.append(f'<g><rect x="{x}" y="92" width="280" height="222" rx="14" fill="{c["panel"]}" stroke="{col}" stroke-width="2"/>'
                 f'<rect x="{x}" y="92" width="280" height="6" rx="3" fill="{col}"/>'
                 f'<text x="{x+26}" y="140" font-size="26">{ic}</text>'
                 f'<text x="{x+66}" y="134" font-size="17" font-weight="700" fill="{c["text"]}">{esc(t)}</text>'
                 f'<text x="{x+66}" y="153" font-size="11.5" fill="{c["muted"]}">{esc(sub)}</text>')
        for i,l in enumerate(lines):
            o.append(f'<text x="{x+26}" y="{190+i*24}" font-size="13" fill="{c["text"]}">{esc(l)}</text>')
        o.append(f'<rect x="{x+20}" y="262" width="240" height="34" rx="8" fill="{c["soft"]}"/>'
                 f'<text x="{x+140}" y="284" text-anchor="middle" font-size="12.5" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" fill="{col}">{esc(cmd)}</text></g>')
    o.append(f'<rect x="20" y="334" width="880" height="46" rx="12" fill="{c["panel2"]}"/>')
    o.append(f'<text x="{W//2}" y="362" text-anchor="middle" font-size="13.5" font-weight="600" fill="{c["green"]}">{esc("Every card opens with one rule: the skill never authorises sending, paying, booking or deleting. Ask first, every time.")}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def releases(c):
    W,H=920,340
    rel=[("v87.0.0","11 Dec","Professions, regions and China",["41 new bundles","Everyday life in China","Bundle scaffolder, gap finder"],c['muted']),
         ("v88.0.0","11 Dec","Proof and China",["Evidence for every skill","Four new China packs","Presets, live data, chains"],c['blue']),
         ("v89.0.0","11 Dec","Cross-border law",["Bilingual legal work","Construction, arbitration","Runs on a local model"],c['purple']),
         ("v90.0.0","12 Dec","Construction, investment law",["Due diligence, JVs","Bond calls, claims","State-owned clients"],c['green'])]
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>Recent releases: v87.0.0 Professions, regions and China (11 December), v88.0.0 Proof and China (11 December), v89.0.0 Cross-border law (11 December) and v90.0.0 Construction and investment law (12 December), the latest.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">What\'s new, release by release</text>',
       f'<line x1="70" y1="96" x2="850" y2="96" stroke="{c["border"]}" stroke-width="4" stroke-linecap="round"/>']
    for i,(v,d,t,chips,col) in enumerate(rel):
        x=20+i*225; cx=x+102; latest=i==len(rel)-1
        o.append(f'<circle cx="{cx}" cy="96" r="{13 if latest else 9}" fill="{col}"/>')
        if latest: o.append(f'<circle cx="{cx}" cy="96" r="19" fill="none" stroke="{col}" stroke-width="2" opacity="0.6"/>')
        o.append(f'<text x="{cx}" y="70" text-anchor="middle" font-size="12" fill="{c["muted"]}">{esc(d)}</text>'
                 f'<rect x="{x}" y="126" width="204" height="190" rx="14" fill="{c["panel"]}" stroke="{col if latest else c["border"]}" stroke-width="{2 if latest else 1}"/>'
                 f'<text x="{x+18}" y="156" font-size="13" font-weight="800" font-family="ui-monospace,monospace" fill="{col}">{esc(v)}{"  · latest" if latest else ""}</text>'
                 f'<text x="{x+18}" y="182" font-size="{13.5 if len(t)<=24 else 10.5}" font-weight="700" fill="{c["text"]}">{esc(t)}</text>')
        for j,ch in enumerate(chips):
            o.append(f'<rect x="{x+18}" y="{200+j*36}" width="168" height="26" rx="13" fill="{c["soft"]}"/>'
                     f'<text x="{x+30}" y="{217+j*36}" font-size="11.5" fill="{c["text"]}">{esc(ch)}</text>')
    o.append('</svg>')
    return '\n'.join(o)

def thirty(c):
    cols=[("For China",c['red'],["Voice page for older users","Long-image skill posters","Register switch skill","Factory floor pack","Small shop owner pack","Public sector pack","Parents' pack","Store kits fitted per platform","Weekly post drafts","Routing synonyms","Translation queue","WeCom sidebar finder"]),
          ("Learned from new AI companies",c['blue'],["Skills that search first","Skills that read a page first","Provider presets, key only","Demo clips in Chinese","Free runs on sponsor credit","A free route beside every sponsor","Sponsor statistics page","Works-with directory"]),
          ("For the long run",c['green'],["Proof for every skill","Verified list, empty and honest","Retirement candidates report","A fifty-skill plugin","Learning paths run as chains","Local-first pack","Regional maintainers","Team report","Requests board","China annual report"])]
    W,H=920,470
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {FONT}>',
       '<title>What v88 adds, in three groups. For China: a voice page for older users, long-image posters, a register switch skill, packs for the factory floor, small shops, the public sector and parents, store kits fitted per platform, weekly post drafts, routing synonyms, a translation queue and a WeCom sidebar finder. Learned from new AI companies: skills that search or read a page first, provider presets, demo clips in Chinese, free runs on sponsor credit, a free route beside every sponsor, a sponsor statistics page and a works-with directory. For the long run: proof for every skill, a verified list, a retirement candidates report, a fifty-skill plugin, learning paths that run as chains, a local-first pack, regional maintainers, a team report, a requests board and a China annual report.</title>',
       f'<rect width="{W}" height="{H}" rx="16" fill="{c["bg"]}"/>',
       f'<text x="{W//2}" y="42" text-anchor="middle" font-size="22" font-weight="700" fill="{c["text"]}">What v88 adds</text>']
    for i,(title,col,rows) in enumerate(cols):
        x=20+i*300
        o.append(f'<rect x="{x}" y="66" width="280" height="384" rx="14" fill="{c["panel"]}" stroke="{c["border"]}"/>'
                 f'<rect x="{x}" y="66" width="280" height="6" rx="3" fill="{col}"/>'
                 f'<text x="{x+20}" y="102" font-size="14" font-weight="800" fill="{col}">{esc(title)}</text>')
        for j,r in enumerate(rows):
            y=132+j*26
            o.append(f'<circle cx="{x+26}" cy="{y-4}" r="3.5" fill="{col}"/><text x="{x+40}" y="{y}" font-size="12.5" fill="{c["text"]}">{esc(r)}</text>')
    o.append('</svg>')
    return '\n'.join(o)

for name,fn in (("skill-flow",how),("releases",releases),("v88-adds",thirty),("agents-routes",agents),("duet-flow",flow),("duet-setup",setup),("duet-brief",brief)):
    for theme,pal,suf in (("dark",DARK,""),("light",LIGHT,"-light")):
        s=fn(pal)
        assert '—' not in s, name
        open(os.path.join(OUT,f"{name}{suf}.svg"),'w').write(s+'\n')
print('ok')
