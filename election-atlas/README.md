# U.S. Election Atlas

The [web edition](https://tiki.vc/election-atlas/), [text edition](https://tiki.vc/election-atlas/text.html), [result source register](https://tiki.vc/election-atlas/review.html) and [December 11 PDF](https://tiki.vc/election-atlas/election-atlas-2026-12-11.pdf) retain separate observation dates. The [Scenario Lab](https://tiki.vc/election-atlas/model.html) uses those starting cases and the December 11 congressional baseline. The site runs as static files on Tiki.VC's existing GitHub Pages deployment.

## Data and ownership

Gabriel Huang produced the original five election views. This edition starts with his [November 27 snapshot](https://github.com/ghuang12345/election-atlas/tree/0e785226c6dfcd7a5ab517fe8cf291f12aa80b88). The gzip in `_source/` is a lossless copy of that commit's `atlas-data.json`. Its uncompressed SHA-256 is `ef49e1a1ff6a009e4c2353ff619697b7d8d12ab88c72c68f56d2608ea4cc3710`. State chamber counts are generally November 20 projections. The later release date records when additional evidence was reviewed. The geography credit and original dated PDF are linked in the app.

| Material | Editable authority | What to update |
| --- | --- | --- |
| Race returns and evidence | `evidence/corrections.json` and `evidence/source_inventory.json` | Add the issuing office, document, date, link, exact scope, original value and replacement. Identify write-ins, the denominator and the round. |
| Federal, state and local changes | `coverage.json` | Set the date for the affected layer. Identify the jurisdiction, decision, binding or advisory effect, and sources. Local coverage is selective. |
| Startup decisions and 2028 cases | `insights.js` | Keep the policy ID stable. Update the affected business, authority, implementation date, next decision and citations. For scenarios, reconcile Electoral College, House and Senate arithmetic and update the gains list. |
| Views and exports | `atlas.js`, `style.css`, `index.html`, `tools/export_atlas.py` | The web app reads generated data directly. The exporter renders the text, source register and dated PDF from those same inputs. |

The register distinguishes the status assigned to a displayed tally from what another reader could confirm against an official source. A statewide certification date does not establish that an older vote count matches the canvass. Use the document behind the status before changing a tally. When party or coalition control changes, reconcile the underlying records, map categories, legislative descriptions and related policy assumptions together.

## Scenario Lab

The model is deterministic. Its URLs store electoral and Senate flips against fixed baselines, the Democratic House total and optional comparison, policy, state and defection inputs. Preserve the baselines when extending this release so old links remain meaningful. The pin captures the federal map and House total. Vote assumptions, policy topic, Louisiana results and state stress settings apply across cases.

Update `federal.js` and `insights.js` together for the starting cases. The 40 held Democratic-aligned Senate seats plus 16 defenses give the 56-seat anchor. Update the House baseline and Louisiana selector in `model.html` and `model.js` when the two runoffs resolve. Keep `discussion.js` policy dates and evidence links aligned with the atlas. The independent `state-lab.js` uses the existing state chamber and veto data.

## 2028–2032 policy scenarios

[Policy scenarios](https://tiki.vc/election-atlas/paths.html) uses the same `federal.js` electoral units, government rules and URL encoding as the 2028 map. `paths.js` applies a selectable 2030 census projection, the 2030 and 2032 Senate cohorts, House assumptions and company sensitivities. Retain the 34 regular Class III winners from 2028 and remove the Tennessee special before adding the 21 returning Class II seats in 2030. Replace Class II with the 2032 returns two years later. Check the method text and change vector together when the apportionment illustration changes.

Maintain fiscal policy records in `policy-fiscal.js`, and the remaining records and illustrative company inputs in `policies.js`. The enactment setting is an explicit assumption. Statutory facts, potential amendments and financial illustrations have distinct roles. Share links include edited inputs in the URL. No company inputs are collected in an application database. The dated PDF covers the original atlas and its three 2028 cases.

## Rebuild and verify

From this directory, run the following on David in a task-owned staging copy. The data build uses Python 3.10 or later and its standard library. The browser checks and export use Python Playwright with Chromium. Set `ATLAS_CHROME` to an available Chrome executable when using a system browser. Neither the website nor its readers need Python or Playwright.

```sh
python3 tools/build_atlas_data.py --input _source/atlas-2026-11-27.json.gz --output atlas-data.json
python3 tools/verify_data.py atlas-data.json
python3 tools/export_atlas.py . --edition 2026-12-11
```

Serve the staging directory over loopback. Run the browser check against its URL with a trailing slash. Supply a local copy of axe-core to include automated accessibility checks.

```sh
python3 tools/check_browser.py http://127.0.0.1:8000/ --axe /path/to/axe.min.js
python3 tools/check_model.py http://127.0.0.1:8000/model.html --axe /path/to/axe.min.js
python3 tools/check_paths.py http://127.0.0.1:8000/paths.html --axe /path/to/axe.min.js
```

The browser check exercises all 250 state/view combinations, an Alabama correction, Nebraska's unicameral legislature, keyboard selection, the three electoral maps and narrow-screen reflow. Also inspect the rendered PDF and try a policy/source lookup on a phone-sized viewport. Mark the distinction between these checks and a user study with human readers.

For the next dated release, set its date in the export command and change the inventory date only after a new evidence review, update the PDF link in the app and this file, then commit the sources and regenerated outputs together. The published source is the main branch of chandr3w/tikivc. Confirm the Pages deployment and open a state deep link, a policy permalink, the text edition and the PDF on the public domain. Keep previous dated release PDFs addressable. The original evidence snapshot is retained for future comparisons.
