"""Browser checks for the two-cycle policy model, including the 2030 Senate boundary."""
import argparse
import csv
import math
from itertools import product
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def check_economy(page):
    q = page.locator
    expect(q("#layers button")).to_have_count(8)
    expect(q("#topics button")).to_have_count(26)
    expect(q("#all-paths tbody tr")).to_have_count(27)
    expect(q("#path-weight")).to_contain_text("5.54%")
    expect(q("#prob02")).to_contain_text("20.8%")
    expect(q("#workforce")).to_contain_text("1.6M")
    for economy, bull in (("boom", "14.5%"), ("slump", "51.8%"), ("jobless", "24.1%")):
        q(f'[data-economy="{economy}"]').click()
        expect(q("#prob02")).to_contain_text(bull)
        with page.expect_download() as download:
            q("#export").click()
        with open(download.value.path(), encoding="utf-8") as stream:
            rows = list(csv.DictReader(stream))
        years = ("2028", "2030", "2032")
        assert len(rows) == len({tuple(row["case_"+y] for y in years) for row in rows}) == 27
        assert math.isclose(sum(float(r["joint_probability"]) for r in rows), 1)
        for row in rows:
            assert math.isclose(float(row["joint_probability"]), math.prod(float(row["conditional_"+y]) for y in years))
            for year in years:
                gap = float(row["gross_m_"+year])*(1-float(row["rehired_pct_"+year])/100)
                assert math.isclose(float(row["still_out_m_"+year]), gap)
                u = (170.505*float(row["baseline_u_"+year]) + 75*gap)/(170.505-.25*gap)
                assert math.isclose(float(row["unemployment_"+year]), u)
    expect(q("#labor-effect")).to_contain_text("49.7% if Republicans win")
    q("#blend").click()
    expect(q("#prob00")).to_have_text("42.5%")
    expect(q("#lost28")).to_be_disabled()
    expect(q("#workforce")).to_contain_text("2.81M")
    with page.expect_download() as download:
        q("#export").click()
    with open(download.value.path(), encoding="utf-8") as stream:
        blended = list(csv.DictReader(stream))
    assert math.isclose(sum(float(row["joint_probability"]) for row in blended), 1)
    for row in blended:
        assert math.isclose(float(row["joint_probability"]), math.prod(float(row["conditional_"+y]) for y in years))
    q("#sensitivity-table summary").click()
    for i in range(4):
        q("#mix"+str(i)).fill("0")
    expect(q("#apply-mix")).to_be_disabled()
    q("#mix1").fill("1")
    q("#apply-mix").click()
    expect(q("#prob02")).to_have_text("14.5%")
    q('[data-economy="jobless"]').click()
    q("#sensitivity-table summary").click()
    q("#response").press("Home")
    expect(q("#prob02")).to_have_text("20.0%")
    q("#response").press("End")
    expect(q("#sensitivity")).to_have_text("2.00×")
    q("#hired32").fill("100")
    q("#hired32").press("Tab")
    expect(q(".worker-number strong").last).to_have_text("0")
    q("#lost28").fill("17")
    q("#lost28").press("Tab")
    expect(q("#lost32")).to_have_value("17")
    q("#tune").click()
    expect(q("#method")).to_be_visible()
    q("#seeking").fill("0")
    for i in (0, 1):
        q(f"#w0{i}").fill("0")
    q("#apply-settings").click()
    page.reload(wait_until="networkidle")
    expect(q("#prob02")).to_have_text("100.0%")
    expect(q("#lost32")).to_have_value("17")
    expect(q("#path-weight")).to_contain_text("0.00%")
    q("#all-paths button").first.click()
    expect(q("#start button").last).to_have_attribute("aria-pressed", "true")
    q("#reset-path").click()
    q("#sensitivity-table summary").click()


def check_job_quality(page, url):
    q = page.locator
    page.goto(url+"?economy=jobless&policy=first-job", wait_until="networkidle")
    expect(q("#changes-table .computed td").first).to_have_text("63.8%")
    expect(q("#changes-table .computed td").last).to_have_text("30.0%")
    expect(q("#incumbency")).to_contain_text("49.7% → 62.7%")
    expect(q("#gap-note")).to_contain_text("$50.47B")
    with page.expect_download() as download:
        q("#export").click()
    with open(download.value.path(), encoding="utf-8") as stream:
        rows = list(csv.DictReader(stream))
    assert len(rows) == 27
    for col in ("joint_probability", "jobs_only_probability"):
        assert math.isclose(sum(float(r[col]) for r in rows), 1)
    first = rows[0]
    assert math.isclose(float(first["earnings_gap_bn_2028"]), 2.25*60*(.18+.82*.28*.3)+3*.25*45*.5)
    assert math.isclose(float(first["insurance_payment_bn_2032"]), 8.25*(1-.35*.3)*7.5*.25)
    assert math.isclose(float(first["restored_payment_bn_2028"]), 2.25*.28*.78*.25)
    assert math.isclose(float(first["firstJob_payment_bn_2032"]), 1.5)
    for y in ("2028", "2032"):
        assert math.isclose(float(first["earnings_gap_bn_"+y]), sum(float(first[k+"_bn_"+y]) for k in ("lower_pay","fewer_hours","delayed_entry")))
    q("#jobs-only").click()
    expect(q("#prob02")).to_have_text("24.1%")
    expect(q("#changes-table .difference td").first).to_have_text("0.00 pp")
    q("#jobs-only").click()
    q("#use-cut").uncheck()
    expect(q("#cut28")).to_be_disabled()
    expect(q("#changes-table .contribution").first).to_contain_text("0.00 pp")
    q("#use-cut").check()
    q("#cohorts summary").click()
    for name, value in (("retained28","10"),("slower28","5"),("earnings-response","0")):
        q("#"+name).fill(value)
        q("#"+name).press("Tab")
    expect(q("#gap-note")).to_contain_text("$80.47B")
    expect(q("#changes-table .computed td").first).to_have_text("60.2%")
    q("#restore-quality").click()
    q("#allocation").select_option("fixed")
    expect(q("#changes-table .computed td").last).to_have_text("62.2%")
    q("#outcome").select_option("bull")
    expect(q("#changes-table .computed td").first).to_have_text("27.2%")
    expect(q("#changes-table .computed td").last).to_have_text("30.0%")
    q("#blend").click()
    q("#entry32").fill("50")
    q("#entry32").press("Tab")
    q("#takeup").fill("10")
    q("#takeup").press("Tab")
    page.reload(wait_until="networkidle")
    expect(q("#bridges article").last).to_contain_text("1.5M missing")
    expect(q("#bridges article").last).to_contain_text("$750M")
    q("#bridges article").last.locator("button.link").click()
    expect(q("#channel")).to_have_value("entry")
    q("#sector").select_option("ai")
    q("#company-search").fill("Fin AI")
    expect(q("#company-list button:visible")).to_have_count(1)
    expect(q("#investment h3")).to_have_text("Intercom")
    q("#investment button").first.click()
    expect(q("#action")).to_contain_text("$5,000")
    q("#company-jump button").first.click()
    expect(q("#investment h3")).to_have_text("Handshake")
    q("#clear-companies").click()
    expect(q("#company-list button:visible")).to_have_count(31)
    for i in range(31):
        q("#company-list button").nth(i).click()
        assert q("#investment a").get_attribute("href").startswith("https://")
        assert q("#investment h4").count()==3
        assert q(".company-terms p").count()==2
        assert "undefined" not in q(".company-terms").text_content()
    q('[data-company="argyle"]').click()
    q(".company-terms summary").click()
    expect(q(".company-terms")).to_contain_text("Democratic trifecta")
    q("#start button").first.click()
    q(".company-terms summary").click()
    expect(q(".company-terms")).to_contain_text("Republican trifecta")
    assert page.evaluate("""() => {
      const all=allTechnologies;
      return new Set(all.map(c=>c.company)).size===31 && Object.keys(policyLayers).every(k=>all.filter(c=>c.layer===k).length>=2) &&
        [...workTechnologies,...industryTechnologies].length===16 &&
        policyPaths.every(p=>all.some(c=>c.policy===p.id) && policyJudgments[p.id]) &&
        all.every(c=>salesAssumptions[companyKey(c)].length===3) &&
        all.every(c=>policyPaths.some(p=>p.id===c.policy) && c.risk && c.test && c.transmission && c.evidence);
    }""")
    # Every subset uses the same unemployment path. No overlap between
    # lost hours and lower hourly pay. Blends sum complete histories.
    assert page.evaluate("""() => {
      const near=(a,b)=>Math.abs(a-b)<1e-9;
      const run=s=>atlasEconomy.evaluate(new URLSearchParams(s));
      for (const economy of ['boom','jobless','transition','slump','mix']) {
        const d=run('economy='+economy);
        for (const sub of d.comparisons) {
          if (!near(sub.paths.reduce((s,r)=>s+r.prob,0),1)) return false;
          if (sub.periods.some((p,i)=>!near(p.unemployment,d.periods[i].unemployment))) return false;
        }
        const zero=run('economy='+economy+'&response=0');
        if(zero.comparisons.some(r=>!near(r.totals[0][2],.2))) return false;
      }
      const saturated=run('cut28=100&part28=100&entry28=0').periods[0];
      if (!near(saturated.earningsGap,saturated.working*60) || !near(saturated.insurance,saturated.working*10)) return false;
      const mix=run('economy=mix&entry32=50');
      return mix.paths.every(r=>near(r.prob,mix.alternatives.reduce((s,a,i)=>s+mix.shares[i]*a.paths.find(t=>t.path.join()==r.path.join()).prob,0)));
    }""")


def check_adoption(page, url):
    q = page.locator
    page.goto(url+"?economy=mix&policy=ai-retraining#adoption", wait_until="networkidle")
    assert page.evaluate("() => {const ids=[...document.querySelectorAll('[id]')].map(n=>n.id);return new Set(ids).size===ids.length}")
    expect(q("#adoption-table tbody tr")).to_have_count(26)
    expect(q("#pair-grid button")).to_have_count(9)
    expect(q("#impact-cases tbody td")).to_have_count(8)
    expect(q("#upside button").first).to_contain_text("Transfr")
    expect(q("#downside button").first).to_contain_text("Argyle")
    expect(q("#adoption-table tr").filter(has_text="AI hiring").locator("td").nth(1)).to_have_text("32.0%")
    with page.expect_download() as download:
        q("#export-impact").click()
    with open(download.value.path(), encoding="utf-8") as stream:
        rows = list(csv.DictReader(stream))
    assert len(rows) == 31*14*3
    assert len({r["policy"] for r in rows}) == 26
    assert len({r["company"] for r in rows}) == 31
    for row in rows:
        earlier, fresh, total = [float(row[k]) for k in ("adopted_earlier","first_in_term","adopted_by_end")]
        assert 0 <= earlier <= 1 and 0 <= fresh <= 1 and 0 <= total <= 1
        assert math.isclose(earlier+fresh,total,abs_tol=1e-10)
        if row["if_still_open"]:
            assert math.isclose(fresh,(1-earlier)*float(row["if_still_open"]),abs_tol=1e-10)
        else:
            assert fresh==0
        effect=fresh * math.prod(float(row[k])/100 for k in ("exposed_pct","transmission_pct","exposed_change_pct"))
        assert math.isclose(effect,float(row["expected_sales_delta_fraction"]),abs_tol=1e-10)
        assert abs(effect*10000000-float(row["expected_sales_delta_usd"]))<.51
    for name in {r["company"] for r in rows}:
        full=[r for r in rows if r["company"]==name and r["democratic_case"]=="All paths"]
        for prior, nxt in zip(full,full[1:]):
            assert math.isclose(float(prior["adopted_by_end"]),float(nxt["adopted_earlier"]),abs_tol=1e-10)
    q("#leaders summary").click()
    expect(q("#leader-cases tbody tr")).to_have_count(6)
    expect(q("#leader-cases tbody tr").nth(4)).to_contain_text("Transfr")
    q("#include-actions").check()
    expect(q("#leader-cases tbody tr").nth(4)).to_contain_text("Circle")
    q("#leader-cases tbody tr").last.locator("td button").first.click()
    expect(q("#horizon")).to_have_value("2032")
    expect(q("#forecast-case")).to_have_value("bull")
    expect(q("#impact-title")).to_contain_text("Cityblock")
    q("#scope").select_option("open")
    expect(q("#rank-count")).to_contain_text("6 unavailable")
    expect(q("#adoption-table .muted-cell")).to_have_count(24)
    q("#scope").select_option("by")
    expect(q("#adoption-table .muted-cell")).to_have_count(0)
    q('[data-pair="bear.bull"]').click()
    expect(q("#forecast-case")).to_have_value("bear.bull")
    q("#forecast-case").select_option("path")
    q("[data-proposal=medicaid]").click()
    expect(q("#decision-name")).to_have_text("Medicaid eligibility")
    q("#odds-factor").fill("0")
    q("#odds-factor").press("Tab")
    expect(q("#decision-stats")).to_contain_text("0.0% by term end")
    q("#restore-odds").click()
    q("#decision-firms button").filter(has_text="Argyle").click()
    expect(q("#impact-total")).to_contain_text("−")
    q("#move").fill("30")
    q("#move").press("Tab")
    page.reload(wait_until="networkidle")
    expect(q("#impact-total")).to_contain_text("+")
    expect(q("#forecast-case")).to_have_value("path")
    expect(q("#horizon")).to_have_value("2032")
    q("#restore-impact").click()
    expect(q("#impact-total")).to_contain_text("−")
    q("#impact-profile").click()
    expect(q("#investment h3")).to_have_text("Argyle")
    q("#investment button.link").click()
    expect(q("#impact-title")).to_contain_text("Argyle")
    q("#more-firms").click()
    expect(q("#rankings button, #inactive-firms button")).to_have_count(31)
    page.goto(url+"?economy=transition&w00=0&w01=0&w02=1", wait_until="networkidle")
    expect(q("#pair-grid button:disabled")).to_have_count(6)
    q("#forecast-case").select_option("bear")
    expect(q("#rank-count")).to_contain_text("29 unavailable")
    assert page.evaluate("""() => {
      const p=id=>policyPaths.find(p=>p.id===id);
      const x=atlasEconomy.evaluate(new URLSearchParams()).periods[0];
      const d=atlasFederal.government(280,54,235),r=atlasFederal.government(250,46,200);
      const test=(id,t,i=0,f=100)=>atlasAdoption.chance(p(id),t,x,i,f);
      return test('fed-rates',d)===test('fed-rates',r)
          && test('steel-tariffs',d)===test('steel-tariffs',atlasFederal.government(280,40,180))
          && test('steel-tariffs',d,2)===0 && test('chip-credit',r,2)===0
          && test('ai',d,0,0)===0 && Math.abs(test('ai',d,0,200)-.64/1.32)<1e-10
          && test('ai',atlasFederal.government(269,53,220))===null;
    }""")


def check_studio(page, url):
    q = page.locator
    page.goto(url+"?economy=mix&policy=ai-retraining", wait_until="networkidle")
    expect(q("#odds button")).to_have_count(9)
    expect(q("#odds path.chosen")).to_have_count(2)
    expect(q("#studio-economy")).to_have_value("mix")
    q("#studio-economy").select_option("slump")
    expect(q("[data-economy=slump]")).to_have_attribute("aria-pressed", "true")
    q("#shock-case").select_option("bear")
    assert q("#prob00").inner_text() in q("#shock-plot .shock-row").first.inner_text()
    q("#studio-economy").select_option("mix")
    page.evaluate("document.querySelector('#odds animateMotion').addEventListener('beginEvent',()=>window.traced=true,{once:true})")
    q("#prob02").press("Enter")
    page.wait_for_function("window.traced===true")
    expect(q("#start button").last).to_have_attribute("aria-pressed", "true")
    page.go_back()
    expect(q("#prob01")).to_have_attribute("aria-pressed", "true")
    page.go_forward()
    expect(q("#prob02")).to_have_attribute("aria-pressed", "true")
    q("#likeliest").click()
    expect(q("#route-result")).to_contain_text("Rank 1 of 27")
    expect(q("#all-paths button").first).to_have_attribute("aria-pressed", "true")
    page.evaluate("""() => {
        const random=Math.random;
        try { Math.random=()=>.99999999; document.querySelector('#draw-path').click() }
        finally { Math.random=random }
    }""")
    expect(q("#all-paths button").last).to_have_attribute("aria-pressed", "true")
    examples=q("#route-firms .row span").all_text_contents()
    q("#route-firms button").first.click()
    expect(q("#sales-impact")).to_be_focused()
    expect(q("#impact-title")).to_contain_text(examples[0])
    q("#rank-path").click()
    expect(q("#adoption")).to_be_focused()
    expect(q("#forecast-case")).to_have_value("path")
    expect(q("#horizon")).to_have_value("2032")
    assert examples==[q("#"+region+" button span").first.evaluate("e=>e.firstChild.textContent") for region in ("upside","downside")]
    q("#pin-results").click()
    expect(q("#comparison-note")).to_contain_text("Pinned")
    q("#quick-cases button").nth(1).click()
    expect(q("#forecast-case")).to_have_value("bear.bull")
    assert any("pp" in text and "≈" not in text for text in q("#rankings .delta").all_text_contents())
    q("#pin-results").click()
    expect(q("#rankings .delta")).to_have_count(0)
    q("#proposal-filter").fill("Transfr")
    expect(q("#adoption-table tbody tr:visible")).to_have_count(1)
    q("#proposal-filter").fill("missing-proposal")
    expect(q("#proposal-total")).to_have_text("No matching proposals")
    q("#clear-proposal").click()
    expect(q("#adoption-table tbody tr:visible")).to_have_count(26)
    for option in ("swing","likelihood"):
        q("#proposal-order").select_option(option)
        values=q("#adoption-table tbody tr").evaluate_all("""rows=>rows.map(r=>{
          const v=i=>parseFloat(r.cells[i].style.getPropertyValue('--chance'));
          return document.getElementById('proposal-order').value==='swing'?Math.abs(v(6)-v(4)):v(7);
        })""")
        assert all(a+1e-7>=b for a,b in zip(values,values[1:]))
    q("#reset-path").click()
    expect(q("#proposal-order")).to_have_value("source")
    with page.expect_download() as download:
        page.evaluate("""() => {
            const response=document.getElementById("response");
            for (const v of [15,35,155]) {
              response.value=v;
              response.dispatchEvent(new Event("input"));
            }
            document.getElementById("export").click();
        }""")
    with open(download.value.path(), encoding="utf-8") as stream:
        assert {row["response_pct"] for row in csv.DictReader(stream)}=={"155"}
    page.wait_for_function("Array.from(document.querySelectorAll('#odds circle')).every(c=>getComputedStyle(c).visibility==='hidden')")
    page.emulate_media(reduced_motion="reduce")
    page.set_viewport_size({"width": 390, "height": 844})
    q("#menu-button").press("Enter")
    page.keyboard.press("Tab")
    expect(q("#navigation a").first).to_be_focused()
    page.keyboard.press("Escape")
    expect(q("#menu-button")).to_be_focused()
    expect(q("#navigation")).to_be_hidden()
    page.evaluate("window.traced=false;document.querySelector('#odds animateMotion').addEventListener('beginEvent',()=>window.traced=true,{once:true})")
    q("#prob00").click()
    assert page.evaluate("document.getAnimations().length===0 && !window.traced")
    expect(q("#forecast-settings")).to_be_hidden()
    q("#toggle-forecast").click()
    expect(q("#forecast-settings")).to_be_visible()
    page.set_viewport_size({"width": 1280, "height": 820})
    page.emulate_media(reduced_motion="no-preference")
    page.evaluate("document.documentElement.style.fontSize='200%'")
    assert page.evaluate("""() => document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('#odds button,#shock,.controls,.work-impact,#layers')].every(e=>e.scrollWidth<=e.clientWidth+1)""")


def check(url, axe):
    with sync_playwright() as pw:
        opts = {"args": ["--disable-dev-shm-usage", "--renderer-process-limit=1"]}
        if os.environ.get("ATLAS_CHROME"):
            opts["executable_path"] = os.environ["ATLAS_CHROME"]
        with pw.chromium.launch(**opts) as browser:
            page = browser.new_page()
            page.set_default_timeout(7000)
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            check_studio(page, url)
            check_adoption(page, url)
            check_job_quality(page, url)
            page.goto(url+"?quality=0", wait_until="networkidle")
            q = page.locator
            check_economy(page)
            expect(q("#score32")).to_contain_text("264 D · 274 R")
            expect(q("#score32")).to_contain_text("R vice president")
            expect(q("#matrix button")).to_have_count(9)
            q("#allocation").select_option("fixed")
            expect(q("#score32")).to_contain_text("Democratic trifecta")
            expect(q("#score32")).to_contain_text("D vice president")
            q("#allocation").select_option("projected")
            for a, b, c in product(range(3), repeat=3):
                for group, idx in zip(("start", "mid", "end"), (a, b, c)):
                    q(f"#{group} button").nth(idx).click()
                retained = (10, 14, 19)[a]
                seats = (15, 17, 21)[b]
                expect(q("#score30 .seat b").nth(1)).to_contain_text(f"{retained + 21 + seats} D")
                expect(q("#score32 .seat b").first).to_contain_text(f"{(231,264,310)[c]} D")
                expect(q("#score32 .seat b").nth(1)).to_contain_text(f"{retained + seats + (17,19,25)[c]} D")
                expect(q("#score32 .seat b").last).to_contain_text(f"{(208,222,248)[c]} D")
            q("#matrix button").nth(4).click()
            expect(q("#score32")).to_contain_text("54 D · 46 R")
            q("#reset-path").click()
            q("#edit32").click()
            expect(q("#unit option")).to_have_count(56)
            q("#unit").select_option("AZ")
            q("#flip").press("Enter")
            expect(q("#score32")).to_contain_text("276 D · 262 R")
            q("#repeat").click()
            expect(q("#score32")).to_contain_text("264 D · 274 R")
            q("#unit").select_option("WV")
            q("#flip").click()
            q("#unit").select_option("NE1")
            q("#flip").click()
            expect(q("#score32")).to_contain_text("Contingent election")
            expect(q("#stages article").last).to_contain_text("delegation")
            for field, value in (("s32", "50"), ("h32", "217"), ("s30", "0")):
                q("#"+field).fill(value)
                q("#"+field).press("Tab")
            expect(q("#s32")).to_have_value("33")
            expect(q("#score32")).to_contain_text("47 D · 53 R")
            expect(q("#score32")).to_contain_text("217 D · 218 R")
            expect(q("#path-weight")).to_contain_text("unweighted")
            for layer, items in {
                "venture": {"qsbs":"$5,000,000","domestic-rd":"$105,000","carried-interest":"$7,200,000","corporate-tax":"$200,000"},
                "ai": {"ai":"500","ai-retraining":"$3,600,000","training-rights":"$250,000"},
                "labor": {"h1b":"$108,000","worker-classification":"$750,000","automation":"$1,200,000","wage-insurance":"$600,000","hours-credit":"$62,400","first-job":"$400,000"},
                "health": {"medicaid":"$48,000","medicare-telehealth":"$432,000","drug-prices":"$1,800,000"},
                "finance": {"stablecoins":"$75,000","fed-master-account-clock":"$1,200,000","token-markets":"$280,000"},
                "industry": {"chip-credit":"$28,000,000","steel-tariffs":"$500,000"},
                "macro": {"fed-rates":"$20,000","federal-borrowing":"$75,000"},
                "energy": {"grid":"$1,500,000","nuclear-review-clock":"$14,400,000","clean-power-timing":"$8,000,000"}
            }.items():
                q(f'[data-layer="{layer}"]').click()
                expect(q("#topics button:visible")).to_have_count(len(items))
                for topic, value in items.items():
                    q(f'[data-policy="{topic}"]').click()
                    expect(q("#amount")).to_have_text(value)
                    assert q("#sources a").count() >= 1
                    q("#enact").select_option("2029")
                    label = {"fed-rates":"Assumed rate move","steel-tariffs":"Assumed action"}.get(topic, "Assumed enacted")
                    expect(q("#stages article").first).to_contain_text(label)
            expect(q("#stages article").last).to_contain_text("Window closed")
            q("#y").fill("10")
            q("#y").press("Tab")
            page.reload(wait_until="networkidle")
            expect(q("#amount")).to_have_text("$4,000,000")
            expect(q("#score32")).to_contain_text("Contingent election")
            expect(q("#enact")).to_have_value("2029")
            page.goto(url+"?model=base~MI.NV.PA.WI~GA.OH.TN~235&policy=qsbs", wait_until="networkidle")
            expect(q("#score28")).to_contain_text("55 D · 45 R")
            expect(q("#score30")).to_contain_text("52 D · 48 R")
            expect(q("#score32")).to_contain_text("50 D · 50 R")
            q("#edit").click()
            q('[data-unit="NV"]').click()
            q("#paths").click()
            expect(q("#score28")).to_contain_text("270 D · 268 R")
            expect(q("#amount")).to_have_text("$5,000,000")
            q("#adjust summary").click()
            q("#sensitivity-table summary").click()
            q("#cohorts summary").click()
            q(".company-terms summary").click()
            q("#forecast-method summary").click()
            q("#leaders summary").click()
            for width in (320, 390, 820, 1420):
                page.set_viewport_size({"width": width, "height": 850})
                # Resize after scrolling can leave a different row halfway behind the
                # sticky header. Check actual tab stops there, then scan from the top.
                q("#delay").focus()
                q("#delay").evaluate("e=>e.scrollIntoView({block:'start'})")
                for ident in ("starts", "hours"):
                    page.keyboard.press("Shift+Tab")
                    expect(q("#"+ident)).to_be_focused()
                    page.wait_for_function("""() => {
                      const rect=document.activeElement.getBoundingClientRect();
                      return rect.top>=document.querySelector('header').getBoundingClientRect().bottom &&
                        rect.bottom<=innerHeight && rect.height>=44 && rect.width>=44;
                    }""")
                page.evaluate("document.activeElement.blur();window.scrollTo(0,0)")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                if axe:
                    page.add_script_tag(path=str(axe))
                    failures = page.evaluate("""async () => {
                      const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
                      const scan = await axe.run(document,{runOnly:{type:'tag',values:tags}});
                      return scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
                    }""")
                    assert not failures, (width, failures)
            assert not errors, errors
    print("Interactive routes, ranking comparisons, proposal filters, reduced motion, 27 paths, 56 electoral units, nine matrix cells, Tennessee rollover, ties, 26 policy calculations, eight labor combinations, 31 companies, conditional adoption and sales scenarios, probability normalization, CSV export, shared inputs and four widths passed.")
    if axe:
        print("Automated WCAG A/AA checks passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    check(args.url, args.axe)
