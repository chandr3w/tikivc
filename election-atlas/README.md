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

The single-cycle map calculates deterministic outcomes. Its URLs store electoral and Senate flips against fixed baselines, the Democratic House total and optional comparison, policy, state and defection inputs. Preserve the baselines when extending this release so old links remain meaningful. The pin captures the federal map and House total. Vote assumptions, policy topic, Louisiana results and state stress settings apply across cases.

Update `federal.js` and `insights.js` together for the starting cases. The 40 held Democratic-aligned Senate seats plus 16 defenses give the 56-seat anchor. Update the House baseline and Louisiana selector in `model.html` and `model.js` when the two runoffs resolve. Keep `discussion.js` policy dates and evidence links aligned with the atlas. The independent `state-lab.js` uses the existing state chamber and veto data.

## 2028–2032 policy scenarios

[Policy scenarios](https://tiki.vc/election-atlas/paths.html) uses the same `federal.js` electoral units, government rules and URL encoding as the 2028 map. `paths.js` applies a selectable 2030 census projection, the 2030 and 2032 Senate cohorts, House assumptions and company sensitivities. Retain the 34 regular Class III winners from 2028 and remove the Tennessee special before adding the 21 returning Class II seats in 2030. Replace Class II with the 2032 returns two years later. Check the method text and change vector together when the apportionment illustration changes.

### Economic scenarios and probabilities

`economy.js` holds four editable economic paths, subjective election weights, the displacement and job-search calculation, and the three conditional outcome distributions. `probabilities.js` presents the mix, comparison tables, 27 joint weights and CSV. Model assumptions and dated references are in the Methods dialog. Each party-performance case describes a preset bundle of outcomes. There are no split-control 2029 presets. Use the 2028 map to test those possibilities separately. Manual changes to a map or seat total remove the joint weight from that custom path. They do not change the 27-preset distribution.

The labor model starts with 170.505 million people in the November 2026 labor force. Count previously employed people once. For each election subtract displaced workers who found jobs, then split the remaining group into job seekers and exits. The midterm uses the midpoint of each pair of inputs. The reference labor market, growth and inflation gaps drive an exponential tilt of the starting weights against the incumbent. The 2028 president sets the direction for both 2030 and 2032. Election weights and coefficients are assumptions, with no fitted regression or poll data. The results describe the selected cases only.

For a blend, sum the four weighted joint probabilities for each path, then derive conditional probabilities from the joint table. Input summaries are weighted averages, with the reemployment share weighted by displacement. An average unemployment rate in a blended CSV can differ from recomputation using the average inputs. Preset blend weights are 45 / 25 / 20 / 10 and can be edited. Zero-weight histories have no conditional interpretation. Their joint weight is zero.

### Pay, underemployment and first jobs

Use [the job quality comparison](https://tiki.vc/election-atlas/paths.html?economy=mix#job-quality) to isolate three factors at a fixed unemployment path. The query parameter `quality` uses bit 1 for wages, 2 for hours and 4 for entry jobs. Set it to 0 to reproduce the employment-only model. Rates in a single economy apply to its worker cohorts. Edits made inside a blend replace each edited rate in every component. Rates for pay and hours shown in a blend weight by rehires. Apply insurance caps and calculate dollar gaps before taking weighted means.

Assume $60,000 of annual pay at 40 hours. Charge the full hourly rate loss first, then value involuntary reductions in hours at the new rate. Add any shortfall for workers who kept their jobs, which starts at zero. New entrants have a separate $45,000 benchmark and zero earnings during the assumed delay. `sensitivity` scales the voter response to these missing earnings relative to unemployment. Setting it to zero preserves the earnings comparison. The model assigns no added unemployment to these cohorts.

`work.js` maps each of the eight combinations of active factors to election results and averages marginal contributions over the six orders of inclusion. Incumbency conditions use complete paths. The company explorer uses the five `technology-*.js` files. Load `technology-infrastructure.js` last to assemble the list. Product sources support the product descriptions only. Keep investment hypotheses, risks, diligence tests, policy IDs and sector coverage together when updating a company.

The CSV includes a second joint path probability without job quality effects and each period’s earnings and proposal amounts. Monetary fields ending in `_bn` before the year use billions of constant 2026 dollars. The three proposal costs are separate illustrations at the same participation rate. They have different payment periods and can cover overlapping workers.

### Policy adoption and startup demand

[Winners and losers](https://tiki.vc/election-atlas/paths.html?economy=mix&policy=ai-retraining#adoption) and [policy probabilities](https://tiki.vc/election-atlas/paths.html?economy=mix#policy-odds) share the same model. In `policy-assumptions.js` each proposal has four judgment-based starting probabilities ordered by D unified, D president with divided control, R president with divided control and R unified. They refer only to the specified action. Keep the window, signature policy terms, route, rationale and source links aligned. The presidential tariff action and independent FOMC decision have separate logic.

`adoption.js` carries the same economy and government history through 2029, 2031 and 2033. It multiplies the odds by coalition, economic, deadline and analyst adjustments as described in the app. The probability of a first decision in period t equals the conditional chance that term times the product of earlier non-adoption chances. Compute separately inside each path before averaging. The conditional chance for a cohort still open uses the remaining mass as its denominator. Zero-weight cases appear as missing. A manually edited path uses original economic weights. The separate assume-enactment calculator leaves estimates unchanged.

`outlook.js` displays the comparison and exports 31 businesses × 3 terms × 14 groups, including nine paired cases, three individual cases, all paths and the selected path. The `case` URL parameter selects a group, `horizon` gives the election year and `scope=by` counts decisions cumulatively. The default counts first decisions within the term. Use `scope=open` to condition on proposals still open at the start of that term. The ranking defaults to legislation. `actions=all` also ranks the presidential and Fed decisions. Both always appear in the policy table and download. The conditional 2028 × 2032 view uses both results as scenario constraints. It can incorporate information from a future election and should be interpreted as a joint scenario.

Each product has one modeled demand channel. Multiply benchmark annual U.S. sales by the share exposed, the chance of a commercial response after adoption, the signed change in exposed sales and the probability of the policy event. This is the expected effect for the first full year of commercial impact. The assumptions describe comparable businesses and must not be attributed to named issuers. The analytical CSV contains fractions for probabilities and expected deltas, percentages for the editable inputs, and normalized dollar impacts. The proposals may be bundled or overlap. Avoid summing the results as if they were independent.

### Policy and design

The eight policy layers use `policies.js` and `policy-work.js` to assemble 26 records with `policy-fiscal.js`, `policy-sector.js`, `policy-growth.js` and `policy-extensions.js`. Preserve each URL ID. Check the responsible authority, applicable dates, deadlines in `policy-assumptions.js`, sources and calculator examples together. Actions are explicit assumptions. An FOMC move, a presidential proclamation and an act of Congress have different decision rules. Legislative control weights never substitute for passage probabilities. The calculator uses the supplied company inputs independently of the electoral weights.

`atas.css` shares the Atas App tokens, logo and three self-hosted fonts with the existing site. The relative `../waterfall/assets/` path must also be available on the staging server. `maps.css` styles the two maps. `paths.css`, `work.css` and `outlook.css` handle the economics view and its print layout.
Share links include edited inputs in the URL. No company inputs are collected in an application database. The dated PDF covers the original atlas and its three 2028 cases.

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

The paths check covers the 27 election combinations, all policy calculators, first enactment and cumulative probabilities, sales effects, company coverage, mixed and single economic weights, CSV totals, shareable inputs and mobile layouts. The browser check exercises all 250 state/view combinations, an Alabama correction, Nebraska's unicameral legislature, keyboard selection, the three electoral maps and narrow-screen reflow. Also inspect the rendered PDF and try a policy/source lookup on a phone-sized viewport. Mark the distinction between these checks and a user study with human readers.

For the next dated release, set its date in the export command and change the inventory date only after a new evidence review, update the PDF link in the app and this file, then commit the sources and regenerated outputs together. The published source is the main branch of chandr3w/tikivc. Confirm the Pages deployment and open a state deep link, a policy permalink, the text edition and the PDF on the public domain. Keep previous dated release PDFs addressable. The original evidence snapshot is retained for future comparisons.
