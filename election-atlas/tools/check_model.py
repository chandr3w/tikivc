"""Check the election scenario lab through its browser controls."""
import argparse
import os
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


PRESETS = {"bear": (241, 50, 214), "base": (276, 54, 235), "bull": (319, 59, 265)}


def expect_totals(page, electors, senate, house):
    for section, dem, total in (
        ("electors", electors, 538),
        ("senators", senate, 100),
        ("representatives", house, 435),
    ):
        expect(page.locator(f"#{section} .count b")).to_have_text(
            [f"{dem} D", f"{total - dem} R"]
        )


def expect_params(page, **expected):
    params = parse_qs(urlsplit(page.url).query)
    for key, value in expected.items():
        assert params.get(key) == (None if value is None else [value]), (key, params)


def set_number(page, selector, value):
    field = page.locator(selector)
    field.fill(str(value))
    field.press("Tab")


def check_federal(page, browser_context):
    expect(page.locator("#lab-map .area")).to_have_count(50)
    page.locator("#lab-map .area").filter(has_text="Nevada").click()
    expect_totals(page, 270, 54, 235)
    page.locator("#reset").click()
    page.locator('[data-topic="power"]').click()
    expect(page.locator("#analysis")).to_contain_text("Grove City")
    page.locator('[data-topic="funding"]').click()
    expect(page.locator("#analysis")).to_contain_text("funded contract")
    page.locator('[data-topic="ai"]').click()
    set_number(page, "#senate-no", 2)
    set_number(page, "#house-no", 18)
    expect(page.locator("#votes .current td")).to_have_text(["1", "0", "8"])
    page.reload(wait_until="networkidle")
    expect(page.locator("#votes .current td")).to_have_text(["1", "0", "8"])
    page.locator("#reset").click()
    page.locator('[data-case="bull"]').click()
    expect(page.locator("#votes .current td")).to_have_text(["0", "0", "1"])
    page.locator('[data-layer="sen"]').click()
    page.locator("#lab-map .area").filter(has_text="Alaska").click()
    expect_totals(page, 319, 60, 265)
    expect(page.locator("#votes .current td")).to_have_text(["0", "0", "0"])
    page.locator('[data-layer="ev"]').click()
    for case, totals in PRESETS.items():
        button = page.locator(f'[data-case="{case}"]')
        button.press("Enter")
        expect(button).to_have_attribute("aria-pressed", "true")
        expect_totals(page, *totals)
        expect_params(page, scenario=case, model=None)

    page.locator("#pin").click()
    expect(page.locator("#versus")).to_contain_text("Bull")
    page.locator('[data-case="base"]').click()
    set_number(page, "#house", 218)
    expect_totals(page, 276, 54, 218)
    expect(page.locator("#hinge")).to_contain_text("1 House seat")
    expect(page.locator("#deltas")).to_contain_text("-47 representatives")
    expect(page.locator("#house-note")).to_contain_text("-44 to -42")
    page.locator("#runoffs summary").press("Enter")
    page.locator("#la").select_option("1")
    expect(page.locator("#house-note")).to_contain_text("-43 Democratic seats")
    expect(page.locator("#representatives")).to_contain_text("Democratic control")
    set_number(page, "#house", 217)
    expect(page.locator("#representatives")).to_contain_text("Republican control")
    expect(page.locator("#deltas")).to_contain_text("-48 representatives")
    set_number(page, "#house", 436)
    expect(page.locator("#house")).to_have_value("217")

    page.locator('[data-unit="NV"]').press("Space")
    expect_totals(page, 270, 54, 217)
    page.locator("#more summary").press("Enter")
    district = page.locator('[data-unit="ME1"]')
    statewide = page.locator('[data-unit="ME"]')
    adjacent = page.locator('[data-unit="ME2"]')
    unaffected = [choice.get_attribute("aria-label") for choice in (statewide, adjacent)]
    district.press("Enter")
    expect_totals(page, 269, 54, 217)
    assert unaffected == [choice.get_attribute("aria-label") for choice in (statewide, adjacent)]
    expect(page.locator("#result")).to_contain_text("Contingent election")
    expect(page.locator("#hinge")).to_contain_text("One electoral vote breaks the tie")
    page.locator('[data-layer="sen"]').click()
    expect(page.locator("[data-unit]")).to_have_count(35)
    for code in ("AZ", "NV", "NH", "PA"):
        page.locator(f'[data-unit="{code}"]').press("Enter")
    expect_totals(page, 269, 50, 217)
    expect(page.locator("#senators")).to_contain_text("Vice presidency unresolved")
    expect(page.locator("#votes .current td")).to_have_text(["1", "0 with D VP, 1 otherwise", "10"])
    expect(page.locator("#analysis")).to_be_visible()

    shared_url = page.url
    browser_context.grant_permissions(["clipboard-read", "clipboard-write"])
    if page.evaluate("window.isSecureContext"):
        page.locator("#copy").click()
        expect(page.locator("#feedback")).to_contain_text("Scenario link copied")
        assert page.evaluate("navigator.clipboard.readText()") == shared_url
    shared = browser_context.new_page()
    shared.goto(shared_url, wait_until="networkidle")
    expect_totals(shared, 269, 50, 217)
    expect(shared.locator("#versus")).to_contain_text("Bull")
    expect(shared.locator('[data-layer="sen"]')).to_have_attribute("aria-pressed", "true")
    expect(shared.locator("#la")).to_have_value("1")
    shared.reload(wait_until="networkidle")
    expect_totals(shared, 269, 50, 217)
    shared.locator("#swap").click()
    expect_totals(shared, *PRESETS["bull"])
    expect(shared.locator("#versus")).to_contain_text("Base + edits")
    shared.go_back()
    expect_totals(shared, 269, 50, 217)
    shared.go_forward()
    expect_totals(shared, *PRESETS["bull"])
    shared.locator("#unpin").click()
    expect(shared.locator("#compare")).to_be_hidden()
    expect_params(shared, pin=None)
    shared.close()

    page.locator("#reset").click()
    expect_totals(page, *PRESETS["base"])
    expect(page.locator("#la")).to_have_value("x")
    expect_params(page, scenario="base", model=None, la=None)
    expect(page.locator("#versus")).to_contain_text("Bull")
    page.locator('[data-case="bear"]').click()
    expect_totals(page, *PRESETS["bear"])
    expect(page.locator("#senators")).to_contain_text("R vice president breaks ties")


def check_states(page):
    state = page.locator("#state-lab-state")
    result = page.locator(".state-lab-result")
    upper = page.locator("#state-lab-upper")
    lower = page.locator("#state-lab-lower")
    governor = page.locator("#state-lab-governor")
    expect(state.locator("option")).to_have_count(50)

    state.select_option("AK")
    expect(result).to_contain_text("bipartisan governing coalitions")
    expect(result).to_contain_text("Joint override 40 of 60")
    assert "Override 20 of" not in result.inner_text()
    set_number(page, "#state-lab-upper", 2)
    set_number(page, "#state-lab-lower", -1)
    governor.select_option("R")
    expect(result).to_contain_text("Republican governor")
    expect(result).to_contain_text("10 D")
    expect(result).to_contain_text("16 D")
    expect_params(page, local="AK", upper="2", lower="-1", gov="R", scenario="bear", layer="sen")
    page.reload(wait_until="networkidle")
    expect(upper).to_have_value("2")
    expect(lower).to_have_value("-1")
    expect(governor).to_have_value("R")
    expect(result).to_contain_text("Joint override 40 of 60")

    state.select_option("NE")
    expect(lower).to_be_hidden()
    expect(lower).to_be_disabled()
    expect(result).to_contain_text("nonpartisan unicameral legislature")
    expect(result).to_contain_text("Override 30 of 49")
    expect(result).to_contain_text("30 seats meet the threshold")
    set_number(page, "#state-lab-upper", 500)
    expect(upper).to_have_value("30")
    expect(result).to_contain_text("48 D")
    set_number(page, "#state-lab-upper", -500)
    expect(upper).to_have_value("-18")
    expect(result).to_contain_text("0 D")
    expect_params(page, local="NE", upper="-18", lower=None, gov=None, scenario="bear")
    page.locator("#state-lab-reset").press("Enter")
    expect(upper).to_have_value("0")
    expect_params(page, local="NE", upper=None, scenario="bear")

    state.select_option("VT")
    expect(lower).to_be_visible()
    expect(result).to_contain_text("Progressive")
    expect(result).to_contain_text("Independent")
    expect(result).to_contain_text("20 of 30")
    expect(result).to_contain_text("100 of 150")
    expect(result).to_contain_text("Democratic seats could supply")
    set_number(page, "#state-lab-upper", -1)
    expect(result).to_contain_text("1 more needed")
    expect(result).to_contain_text("Democratic seats alone would fall short")
    expect(result).to_contain_text("threshold can change with attendance")
    expect(result.get_by_role("link", name="Open Vermont in the election atlas")).to_have_attribute(
        "href", "./?view=government&state=VT#atlas"
    )


def check(url, chrome=None, axe=None, screenshots=None):
    if screenshots:
        screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        options = {"args": ["--disable-dev-shm-usage", "--renderer-process-limit=1"]}
        if chrome:
            options["executable_path"] = chrome
        with pw.chromium.launch(**options) as browser:
            context = browser.new_context(viewport={"width": 1420, "height": 960})
            page = context.new_page()
            errors = []
            context.on("weberror", lambda error: errors.append(str(error.error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.goto(url, wait_until="networkidle")
            expect(page.locator("#electors .count")).to_be_visible()
            check_federal(page, context)
            check_states(page)

            for width in (1420, 390, 320):
                page.set_viewport_size({"width": width, "height": 880})
                page.reload(wait_until="networkidle")
                expect(page.locator("#state-lab-state")).to_have_value("VT")
                expect(page.locator("#state-lab-upper")).to_have_value("-1")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                if screenshots:
                    page.screenshot(path=str(screenshots / f"model-{width}.png"))
                if axe:
                    page.add_script_tag(path=str(axe))
                    violations = page.evaluate("""async () => {
                      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
                      const result = await axe.run(document, {runOnly: {type: 'tag', values: tags}});
                      return result.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
                    }""")
                    assert not violations, (width, violations)
            assert not errors, errors
    print("Federal presets, 269/50 ties, independent electors, comparison and shared links, House changes, 50 state options, Alaska/Nebraska/Vermont override math and 320/390/1420px reflow passed.")
    if axe:
        print("axe WCAG A/AA scan passed at three viewport sizes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--chrome", default=os.environ.get("ATLAS_CHROME"))
    parser.add_argument("--axe", type=Path)
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    check(args.url, args.chrome, args.axe, args.screenshots)
