"""Browser checks for the two-cycle policy model, including the 2030 Senate boundary."""
import argparse
from itertools import product
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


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
            for topic, value in (("ai","500"), ("qsbs","$5,000,000"), ("domestic-rd","$105,000"),
                                 ("stablecoins","$75,000"), ("medicaid","$48,000"),
                                 ("grid","$1,500,000"), ("clean-power-timing","$8,000,000")):
                q(f'[data-policy="{topic}"]').click()
                expect(q("#amount")).to_have_text(value)
                assert q("#sources a").count() >= 2
                q("#enact").select_option("2029")
                expect(q("#stages article").first).to_contain_text("Assumed enacted")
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
    print("27 paths, 56 electoral units, nine matrix cells, Tennessee rollover, ties, seven policies, shared inputs and four widths passed.")
    if axe:
        print("Automated WCAG A/AA checks passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    check(args.url, args.axe)
