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
    expect(q("#topics button")).to_have_count(23)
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
            page.goto(url, wait_until="networkidle")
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
                "labor": {"h1b":"$108,000","worker-classification":"$750,000","automation":"$1,200,000"},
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
            for width in (320, 390, 820, 1420):
                page.set_viewport_size({"width": width, "height": 850})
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
    print("27 paths, 56 electoral units, nine matrix cells, Tennessee rollover, ties, 23 policy calculations, probability normalization, CSV export, shared inputs and four widths passed.")
    if axe:
        print("Automated WCAG A/AA checks passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    check(args.url, args.axe)
