"""Exercise the atlas through its normal browser controls, including every state/view combination."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(url, chrome=None, axe=None, screenshots=None):
    with sync_playwright() as pw:
        options={"args":["--disable-dev-shm-usage","--renderer-process-limit=1"]}
        if chrome: options["executable_path"]=chrome
        with pw.chromium.launch(**options) as browser:
            page=browser.new_page(viewport={"width":1420,"height":960},device_scale_factor=1)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
            page.goto(url,wait_until='networkidle')
            page.wait_for_selector('#inspector-title')
            tested=page.evaluate("""() => {
                const picker=document.querySelector('#state-picker');
                const states=Array.from(picker.options).filter(option=>option.value);
                const views=Array.from(document.querySelectorAll('[data-view]'));
                let count=0;
                for(const view of views){
                    view.click();
                    for(const option of states){
                        picker.value=option.value;
                        picker.dispatchEvent(new Event('change',{bubbles:true}));
                        const content=document.querySelector('#inspector-content');
                        if(content.querySelector('h3, h4, h2')?.textContent !== option.text ||
                           content.textContent.includes('[object Object]') ||
                           content.textContent.length < option.text.length+15) throw Error(option.value+' '+view.dataset.view);
                        count++;
                    }
                }
                return count;
            }""")
            assert tested==250,tested
            page.goto(url+'?state=AL&view=us_senate',wait_until='networkidle')
            card=page.locator('#inspector-content')
            for value in ('918,207','759,018','159,189'):
                assert value in card.text_content(), value
            page.goto(url+'?view=house&state=NE',wait_until='networkidle')
            assert 'unicameral' in card.inner_text().lower()
            page.goto(url,wait_until='networkidle')
            assert page.locator('#inspector-title').inner_text()=='National overview'
            for case,total in [('bear',241),('bull',319),('base',276)]:
                page.locator(f'[data-scenario="{case}"]').click()
                assert str(total) in page.locator('#scenario-map-caption').inner_text()
                assert 'scenario='+case in page.url
            page.locator('[data-mode="list"]').click()
            page.locator('#state-search').fill('alabama')
            assert page.locator('[data-list-state]:visible').count()==1
            page.locator('[data-list-state="AL"]').press('Enter')
            assert page.locator('#state-picker').input_value()=='AL'
            if axe:
                page.add_script_tag(path=str(axe))
            for width in [1420,390,320]:
                page.set_viewport_size({'width':width,'height':880})
                page.goto(url,wait_until='networkidle')
                page.wait_for_selector('#inspector-title')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}px'
                if screenshots:
                    page.screenshot(path=str(screenshots/f'atlas-{width}.png'))
                if axe:
                    page.add_script_tag(path=str(axe))
                    result=page.evaluate("""async () => (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])""")
                    assert not result,(width,result)
            assert not errors,errors[:6]
            print(f'{tested} state/view combinations, Alabama vote counts, Nebraska, three scenario maps, keyboard list selection and 320/390/1420px reflow passed.')
            if axe: print('axe WCAG A/AA scan passed at three viewport sizes.')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('url');p.add_argument('--chrome',default=os.environ.get('ATLAS_CHROME'))
    p.add_argument('--axe',type=Path);p.add_argument('--screenshots',type=Path)
    args=p.parse_args()
    check(args.url,args.chrome,args.axe,args.screenshots)
