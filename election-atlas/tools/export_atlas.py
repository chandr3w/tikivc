"""Generate the no-script edition and dated PDF from the data used by the web app."""
import argparse
import html
import json
import os
import re
import xml.etree.ElementTree as ET
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE_URL = "https://tiki.vc/election-atlas/"
UPSTREAM = "https://github.com/ghuang12345/election-atlas/tree/0e785226c6dfcd7a5ab517fe8cf291f12aa80b88"
STYLE = """
*{box-sizing:border-box}html{scroll-padding-top:1rem}body{font:1.05rem/1.54 system-ui,sans-serif;color:#142f2b;background:#fff;margin:0}
main{max-width:52rem;margin:auto;padding:2rem 1.4rem}p{margin:.55rem 0}h1,h2,h3{line-height:1.15;text-wrap:balance}
h1{font:normal clamp(2.4rem,6vw,4.3rem)/1.05 Georgia,serif;margin:1.4rem 0 .65rem}h2{font:normal 2.15rem Georgia,serif;border-top:2px solid #57746b;padding-top:.7rem;margin-top:2.4rem}h3{font-size:1.3rem;margin:1.3rem 0 .6rem}
a{color:#005a59;text-underline-offset:.17em}a:focus-visible{outline:3px solid #ad4b00;outline-offset:2px}
.meta,small{color:#425f57}.index{display:flex;flex-wrap:wrap;gap:.25rem .85rem}.index a{display:inline-block;padding:.25rem 0}.sources{font-size:.92em}
table{width:100%;border-collapse:collapse;margin:.75rem 0}th,td{text-align:left;vertical-align:top;padding:.38rem .45rem;border-bottom:1px solid #c8d6d0}th{background:#e8f0ed}
@media print{main{max-width:none;padding:0}body{font:9.7pt/1.36 Arial,sans-serif}h1{font:30pt Georgia,serif}h2{font:22pt Georgia,serif;margin:.15in 0 .12in}h3{font-size:13pt;margin:.22in 0 .06in}p{margin:.04in 0 .06in}.sheet{break-before:page}.sheet:first-child{break-before:auto}article,tr{break-inside:avoid}a{color:#005a59}.map{display:block;margin:.16in auto;max-width:5.4in;width:100%;height:2.8in}.sources{font-size:8pt}td,th{padding:.045in .05in}.index{display:none}}
"""
def e(value):
    return html.escape(str(value), quote=True)

def a(label, url):
    return f'<a href="{e(url)}">{e(label)}</a>'

def links(items):
    items = sorted(items, key=lambda r: not bool(r.get("evidence_id")))
    valid = [(r.get("label") or r.get("title") or "Source", r.get("url", "")) for r in items]
    return '<p class="sources">' + ' · '.join(a(label,url) for label,url in valid if url.startswith(('https://','http://'))) + '</p>'

def fields(record, names):
    return ''.join(f'<p><b>{e(label)}.</b> {e(record[key])}</p>' for key,label in names if record.get(key))

def policy(record):
    return f'<article id="{e(record["id"])}"><h3>{e(record["title"])}</h3><p class="meta">{e(record["state"])} · {e(record["sector"])}</p>' + fields(record,[("status","Status"),("authority","Authority"),("applies","Who is covered"),("exposure","Business exposure"),("next","Next decision")]) + links(record["sources"]) + '</article>'

def scenario(record):
    return f'<article id="case-{e(record["id"])}"><h3>{e(record["title"])}</h3>' + fields(record,[("assumptions","Assumptions"),("arithmetic","Hypothetical count"),("timing","Timing"),("implications","Operating implications")]) + links(record["sources"]) + '</article>'

def race_info(race):
    w, r = race.get("winner") or {}, race.get("runner_up") or {}
    votes = lambda c: f' ({c["votes"]:,} votes)' if isinstance(c.get("votes"), int) else ''
    full = f'{e(w.get("name","Pending"))}{votes(w)}'
    if r.get("name"):
        full += f' and {e(r["name"])}{votes(r)}'
    if isinstance(race.get("margin_votes"), int):
        full += f'. Margin {race["margin_votes"]:,} votes'
    return f'<p>{full}. {e(race.get("display_basis") or race.get("status") or "")}</p>'+links(race.get("sources",[]))

def state_text(state, coverage):
    code = state["state"]
    bits=[f'<section id="{e(code)}"><h2>{e(state["name"])}</h2><p>{e(state["lead"])}</p><p>{e(state["interpretation"])}</p>',
          f'<h3>Governor</h3><p>{e(state["governor"]["name"])} · {e(state["governor"]["party_label"])}</p>']
    if state.get("governor_election") and state["governor_election"].get("winner"):
        bits.append(race_info(state["governor_election"]))
    for chamber in state["chambers"]:
        counts = ' · '.join(f'{e(k)} {e(v)}' for k,v in chamber["counts"].items())
        bits.append(f'<h3>{e(chamber["label"])}</h3><p>{e(chamber["controller"])} · {counts}</p><p>{e(chamber["override_line"])}. {e(chamber["margin_line"])}</p>')
    bits.append(f'<p>{e(state["assumption_short"])}</p>'+links([dict(title="Government control",url=state["data_url"]),dict(title="Override rule",url=state["rule_url"])]))
    races=state["us_senate_record"]["races"]
    bits.append('<h3>U.S. Senate</h3>')
    for race in races:
        bits.append(f'<p><b>{e(race["label"])}</b> · {e(race["outcome"])}</p>'+race_info(race))
    if not races:
        bits.append('<p>No 2026 U.S. Senate contest in this state.</p>')
    for layer in coverage["layers"]:
        if code in layer["states"]:
            bits.append(f'<h3>{e(layer["title"])}</h3><p class="meta">Snapshot {e(layer["as_of"])}</p><p>{e(layer["states"][code])}</p>'+links(layer["sources"]))
    bits.append('<p>'+a("Return to index","#contents")+'</p></section>')
    return ''.join(bits)

def document(title, body):
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><link rel="icon" type="image/svg+xml" href="atlas-icon.svg"><style>{STYLE}</style></head><body><main>{body}</main></body></html>'

def group_map(states, src, scenario_gains=None):
    colors = {"D":"#648caf","R":"#ba7664"}
    lookup={s["state"].lower():colors.get(s["views"]["government"]["party"],"#acb7b4") for s in states}
    title="Projected state government"
    if scenario_gains is not None:
        title="Presidential scenario gains from the 2024 result"
        lookup={code:("#26756d" if code.upper() in scenario_gains else "#d3dad6") for code in lookup}
    parts=[f'<svg class="map" viewBox="0 0 959 593" role="img" aria-label="{title}"><title>{title}</title>']
    for path in ET.parse(src).iter('{http://www.w3.org/2000/svg}path'):
        code=path.get("class")
        if code in lookup:
            parts.append(f'<path d="{e(path.get("d"))}" fill="{lookup[code]}" stroke="white" stroke-width="1.6"/>')
    return ''.join(parts)+'</svg>'

def sheet(title, content):
    return '<section class="sheet"><h2>'+e(title)+'</h2>'+content+'</section>'

def result_pages(title, contests):
    pages=[]
    for start in range(0,len(contests),12):
        rows=[]
        for state,race in contests[start:start+12]:
            sources=sorted(race.get("sources") or [],key=lambda x:not bool(x.get("evidence_id")))
            label=state["state"] + (" · special" if race.get("kind")=="special" else "")
            record=a(label,sources[0]["url"]) if sources else e(label)
            cells=[]
            for key in ("winner","runner_up"):
                person=race.get(key) or {}
                votes=person.get("votes")
                cells.append(e(person.get("name","Pending"))+('<br>'+f'{votes:,}' if isinstance(votes,int) else ''))
            margin=race.get('margin_votes')
            rows.append(f'<tr><th scope="row">{record}</th><td>{cells[0]}</td><td>{cells[1]}</td><td>{format(margin,",") if isinstance(margin,int) else "—"}</td><td>{e(race["status"])}</td></tr>')
        pages.append(sheet(title,'<table><thead><tr><th>State</th><th>Winner and votes</th><th>Runner-up and votes</th><th>Margin</th><th>Status</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table><p>Margins compare the top two candidates in the displayed count or round. State labels link to sources. The '+a("result source register",BASE_URL+"review.html")+' explains which returns have undergone additional review.</p>'))
    return ''.join(pages)

def review_register(root, states, edition):
    inventory = json.loads((root/'evidence/source_inventory.json').read_text())['sources_by_id']
    corrections = json.loads((root/'evidence/corrections.json').read_text())['corrections']
    intro = a('Open the interactive atlas','./') + '<h1>Result source register</h1>'
    intro += f'<p>Research edition {e(edition)}. Each entry shows the status of the displayed tally and its supporting links. An election-office results portal or calendar can establish that a count is pending. Certification requires evidence for the relevant result.</p>'
    intro += '<p>' + a('Reviewed source inventory','evidence/source_inventory.json') + ' · ' + a('Correction history','evidence/corrections.json') + ' · ' + a('Pinned original release',UPSTREAM) + '</p>'
    queue, reviewed = [], []
    for s in states:
        races = [('U.S. Senate · '+r['kind'],r) for r in s['us_senate_record']['races']]
        if s.get('governor_election'):
            races.append(('Governor',s['governor_election']))
        for office, race in races:
            sources = race.get('sources') or []
            evidence = [inventory[x['evidence_id']] for x in sources if x.get('evidence_id') in inventory]
            record = f'<article><h3>{e(s["name"])} · {e(office)}</h3><p>Displayed status: <b>{e(race["status"])}</b>. {e(race.get("display_basis",""))}</p>'
            record += ''.join(f'<p>{e(x.get("status_observation",""))}</p>' for x in evidence)
            record += links(sources) + '</article>'
            (reviewed if evidence else queue).append(record)
    intro += '<nav aria-label="Review index"><p>'+a(f'Original citations · {len(queue)} records','#upstream')+' · '+a(f'Additional source review · {len(reviewed)} records','#additional')+'</p></nav>'
    intro += '<h2 id="upstream">Records with original citations</h2><p>These records retain the evidence and status in Gabe Huang’s source release. They are the next queue for a second reader to reconcile.</p>'+''.join(queue)
    intro += '<h2 id="additional">Records with additional source review</h2><p>The dated correction file records before-and-after values for '+str(len(corrections))+' reviewed entries. Each record below includes its available evidence.</p>'+''.join(reviewed)
    (root/'review.html').write_text(document("Election result source register",intro))

def export(root, edition, chrome):
    data=json.loads((root/'atlas-data.json').read_text())
    coverage=json.loads((root/'coverage.json').read_text())
    states=sorted(data["states"],key=lambda s:s["name"])
    review_register(root,states,data["evidence_inventory"]["as_of"])
    with sync_playwright() as pw:
        args={"args":["--disable-dev-shm-usage","--renderer-process-limit=1"]}
        if chrome: args["executable_path"]=chrome
        with pw.chromium.launch(**args) as browser:
            page=browser.new_page()
            page.add_script_tag(path=str(root/'insights.js'))
            insights=page.evaluate('window.ATLAS_INSIGHTS')
            policies, cases=insights['policies'],insights['scenarios']
            intro=f'<p class="meta">U.S. ELECTION ATLAS · {e(edition)}</p>'
            index='<nav id="contents" aria-label="State index"><h2>State index</h2><div class="index">'+''.join(a(s["name"],'#'+s['state']) for s in states)+'</div></nav>'
            overview='<p>November projections describe incoming state control. Local coverage is selective. The 2028 cases are hypothetical. Test them in the '+a('Scenario Lab',BASE_URL+'model.html')+'.</p>'
            text=intro+'<h1>Election atlas in text</h1><p>'+a('Open the interactive map','./')+' · '+a('Policy cards','#policies')+' · '+a('2028 scenarios','#scenarios')+' · '+a('Result source register','review.html')+'</p>'+overview+index
            text+='<section id="policies"><h2>Startup policy</h2>'+''.join(map(policy,policies))+'</section><section id="scenarios"><h2>2028 scenarios</h2>'+''.join(map(scenario,cases))+'</section>'
            text+=''.join(state_text(s,coverage) for s in states)
            (root/'text.html').write_text(document("Election atlas in text",text))
            summary='<section class="sheet">'+intro+'<h1>U.S. Election Atlas</h1><p>State control, startup policy and three Democratic scenarios through 2028.</p>'+group_map(states,root/'geography.svg')+'<p>Blue indicates a Democratic trifecta. Terracotta indicates a Republican trifecta. Gray includes divided, coalition and nonpartisan government.</p>'+overview+'<p>Open the '+a('interactive map',BASE_URL)+' or the '+a('full text edition',BASE_URL+'text.html')+' for individual state totals, officials and source evidence. The browser and PDF use the same reviewed data.</p><p>Original atlas research by Gabriel Huang. '+a('November 27 source release',UPSTREAM)+'.</p></section>'
            for start in range(0,len(policies),2):
                summary+=sheet("Startup policy",''.join(map(policy,policies[start:start+2])))
            for case in cases:
                gains=case["gains"].split()
                placement=group_map(states,root/'geography.svg',gains)+'<p>Teal states switch to Democratic presidential electors from the 2024 allocation. Other electors retain their 2024 allocation in this case.</p>'
                summary+=sheet("2028 scenario",placement+scenario(case))
            for start in range(0,len(states),13):
                group=states[start:start+13]
                rows=''.join('<tr><th scope="row">'+e(s['name'])+'</th><td>'+e(s['lead'])+'</td></tr>' for s in group)
                summary+=sheet("Incoming state control",'<table><thead><tr><th>State</th><th>2026 outcome</th></tr></thead><tbody>'+rows+'</tbody></table><p>'+a('State sources and chamber counts',BASE_URL+'text.html#contents')+'</p>')
            senate=[(s,r) for s in states for r in s['us_senate_record']['races']]
            summary+=result_pages("U.S. Senate results",senate)
            summary+=result_pages("Governor results",[(s,s["governor_election"]) for s in states if s.get("governor_election")])
            page.set_content(document("U.S. Election Atlas",summary))
            page.pdf(path=str(root/f'election-atlas-{edition}.pdf'),format="Letter",print_background=True,
                     tagged=True,outline=True,display_header_footer=True,header_template="<span></span>",
                     footer_template='<div style="width:100%;padding:0 .55in;color:#41564e;font:9px Arial">U.S. Election Atlas · '+e(edition)+'<span style="float:right"><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
                     margin={"top":"0.52in","bottom":"0.58in","left":"0.58in","right":"0.58in"})
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory",type=Path)
    parser.add_argument("--edition",required=True)
    parser.add_argument("--chrome",default=os.environ.get("ATLAS_CHROME"))
    args=parser.parse_args()
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',args.edition):
        parser.error("Use YYYY-MM-DD for the edition")
    export(args.directory.resolve(),args.edition,args.chrome)
