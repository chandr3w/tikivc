window.ATLAS_INSIGHTS = {
  policies: [
    {
      id: 'ga-large-load', title: 'Georgia Power large-load contracts', state: 'GA', sector: 'Power and data centers',
      status: 'PSC rule approved January 2025 and pricing changes approved in April 2025. By August 2026, staff had reviewed a 3,200 MW contract; the PSC reported customers secured for all 9,985 MW of planned generation.',
      authority: 'Georgia Public Service Commission, including Docket 44280 and Georgia Power service rules.',
      applies: 'New Georgia Power customers in the 100 MW large-load category. Covered contracts are submitted for review by PSC staff. Terms can include minimum bills, longer commitments and protections against stranded investment.',
      exposure: 'Compute and colocation operators face fixed power charges during ramp-up and potential termination exposure. A software startup buying hosted compute may face these costs indirectly through its provider.',
      next: 'The PSC says new data-center contracts must be provided at least 30 days before execution. Track contract filings and capacity proceedings; for a site, compare contracted demand, ramp schedule, credit support and delivery date.',
      sources: [
        { label: 'PSC Docket 44280 rule approval order (PDF)', url: 'https://services.psc.ga.gov/api/v1/External/Public/Get/Document/DownloadFile/221165/102362' },
        { label: 'PSC September 2026 data center fact sheet', url: 'https://psc.ga.gov/site/downloads/datacenterfactsheet_202609.pdf' },
        { label: 'PSC annual report, large-load rule', url: 'https://psc.ga.gov/site/downloads/annual_reports/2025_GAPSC_Annual_Report.pdf' }
      ]
    },
    {
      id: 'co-admt', title: 'Colorado automated decision-making law', state: 'CO', sector: 'Hiring, lending and other consequential AI',
      status: 'SB26-189 signed May 14, 2026; statutory requirements start January 1, 2027. The Attorney General adopted implementation rules on November 19; the Secretary of State docket lists publication December 25, 2026, and an effective date of January 14, 2027.',
      authority: 'Colorado General Assembly and Department of Law. The Attorney General enforces through the Colorado Consumer Protection Act.',
      applies: 'Developers and deployers of automated systems that process personal data and materially influence decisions about access to jobs, loans, housing, health care, education, insurance or public benefits.',
      exposure: 'A hiring or underwriting vendor needs customer documentation and records. Its customer needs notices, adverse-outcome disclosures within 30 days and a process for requests to correct data or seek human reconsideration.',
      next: 'Prepare for the statute’s January 1, 2027 start and the rules’ January 14 effective date. Allocate developer and deployer obligations and confirm the adopted requirements for adverse-outcome notices and human review.',
      sources: [
        { label: 'Enacted SB26-189', url: 'https://leg.colorado.gov/bills/sb26-189' },
        { label: 'Colorado Attorney General rulemaking', url: 'https://coag.gov/ai/' },
        { label: 'Colorado Secretary of State rulemaking docket 2026-00360', url: 'https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360' }
      ]
    },
    {
      id: 'oh-grove-city', title: 'Grove City Issue 28 development votes', state: 'OH', sector: 'Land use and data centers',
      status: 'Approved November 3, 2026, with 54.64% yes in the certified county canvass.',
      authority: 'Grove City charter, amended by local voters. The Franklin County Board of Elections certified the result on November 20.',
      applies: 'Projects on 50 or more contiguous acres, above 20 MW of peak electricity demand or above 500,000 gallons of daily water use. Certain expansions also trigger a vote.',
      exposure: 'Covered data center and other development projects face a citywide approval vote alongside the applicable city review process. The election calendar can affect site options, construction timing and early capital commitments.',
      next: 'Confirm project thresholds and city procedures before assuming a permit or site option can close on schedule. As of the city’s November 4 notice, its Law Director was reviewing constitutional implications and implementation details were pending. Council separately approved a one-year data center moratorium in June 2026.',
      sources: [
        { label: 'Grove City Issue 28 charter amendment and thresholds', url: 'https://www.grovecityohio.gov/750/Issue-28-Community-Consent-Amendment-Inf' },
        { label: 'Grove City post-election implementation notice', url: 'https://grovecityohio.gov/m/newsflash/Home/Detail/323' },
        { label: 'Franklin County official results, page 14', url: 'https://www.vote.franklincountyohio.gov/getmedia/ffc90b30-02a8-47b3-99de-e020a0ff1220/Franklin-Only-Official-Group-Detail#page=14' },
        { label: 'Franklin County certification notice', url: 'https://vote.franklincountyohio.gov/getmedia/01de755b-27b5-4e50-a8ba-a0172e854058/2026-11-20-General-Election-Official-Results' }
      ]
    },
    {
      id: 'oh-ohio-one', title: 'New Albany’s Ohio One semiconductor site', state: 'OH', sector: 'Semiconductors and industrial infrastructure',
      status: 'Intel reported on December 3, 2026, that trusses were going up at the first Ohio fab. Its published timeline targets first-module operations in 2030–31.',
      authority: 'City of New Albany and Ohio Department of Transportation for public infrastructure. Intel controls fab construction and operating milestones.',
      applies: 'The Ohio One campus in Licking County, near New Albany’s International Business Park. The city tracks surrounding improvements, including the Beech Road and US 62 intersection project.',
      exposure: 'Equipment, facilities and construction suppliers may win work before production. Fab-dependent customers should plan around Intel’s stated 2030–31 operating window for the first module and validate customer purchase commitments.',
      next: 'Check city and ODOT road milestones, then verify Intel’s module schedule and procurement before underwriting local supplier revenue.',
      sources: [
        { label: 'City of New Albany project and infrastructure tracker', url: 'https://siliconheartland.newalbanyohio.org/' },
        { label: 'Intel Ohio One construction timeline', url: 'https://www.intel.com/content/www/us/en/newsroom/news/corporate/ohio-one-construction-timeline-update.html' },
        { label: 'Intel December 3, 2026 construction update', url: 'https://www.intel.com/content/www/us/en/newsroom/opinion/inventing-next-semiconductors-america.html' }
      ]
    },
    {
      id: 'ca-admt', title: 'California privacy rules for automated decisions', state: 'CA', sector: 'Privacy and automated decisions',
      status: 'Final regulations effective January 1, 2026. ADMT requirements begin January 1, 2027.',
      authority: 'California Privacy Protection Agency under the California Consumer Privacy Act. The Office of Administrative Law approved the rules in September 2025.',
      applies: 'Businesses subject to the CCPA that use automated decisionmaking technology for significant decisions. Separate risk assessment and cybersecurity audit requirements apply to qualifying businesses.',
      exposure: 'Covered teams may need pre-use notices and workflows for access and opt-out rights, subject to the regulations’ exceptions. Vendors should confirm which data and functionality customers need to meet those duties.',
      next: 'Map high-risk processing against the risk assessment rules now. Review the January 2027 ADMT compliance date, the separate audit schedule and the updated $28,488,750 CCPA revenue threshold effective January 1, 2027.',
      sources: [
        { label: 'CPPA final regulation and rulemaking file', url: 'https://cppa.ca.gov/regulations/ccpa_updates.html' },
        { label: 'CPPA compliance FAQ', url: 'https://cppa.ca.gov/faq' },
        { label: 'CPPA updated monetary thresholds, effective January 1, 2027', url: 'https://cppa.ca.gov/regulations/cpi_adjustment.html' }
      ]
    },
    {
      id: 'ny-raise', title: 'New York RAISE Act for frontier models', state: 'NY', sector: 'Frontier AI and assurance',
      status: 'Chapter amendments signed March 27, 2026. Law takes effect January 1, 2027.',
      authority: 'A DFS office implements the Act and receives reports; the Attorney General’s ASSET unit leads enforcement by the Office of the Attorney General.',
      applies: 'Large frontier developers that meet the statute’s compute and developer thresholds. Covered companies publish safety information and report qualifying incidents.',
      exposure: 'Direct exposure falls on covered model labs. Application companies may see changes to upstream incident notices and contracts. Evaluation, audit and incident-response vendors may see procurement demand.',
      next: 'Watch DFS filing instructions and Attorney General enforcement guidance. The ASSET unit was announced November 17, 2026. Evaluate coverage using the enacted chapter amendments and identify who owns escalation and reporting.',
      sources: [
        { label: 'Enacted New York chapter amendments', url: 'https://www.nysenate.gov/legislation/bills/2025/S8828' },
        { label: 'New York Attorney General enforcement announcement', url: 'https://ag.ny.gov/press-release/2026/attorney-general-james-announces-creation-ai-safety-standards-enforcement-and' }
      ]
    },
    {
      id: 'tx-traiga', title: 'Texas AI governance and regulatory sandbox', state: 'TX', sector: 'AI development and public-sector sales',
      status: 'HB 149 has been in force since January 1, 2026. SB 1964 established a separate public-sector AI sandbox effective September 1, 2025.',
      authority: 'The Texas Attorney General enforces HB 149. The Department of Information Resources administers both HB 149’s regulatory sandbox for AI testing and SB 1964’s separate public-sector sandbox for government entities.',
      applies: 'Covered developers and deployers with a Texas nexus. The law prohibits specified conduct, including intentional unlawful discrimination. Certain governmental and health care uses have separate disclosure duties.',
      exposure: 'Public-sector and healthtech teams should check customer-facing notices and contract obligations. For the public-sector sandbox, DIR currently lists vendor participation requirements, including an active DIR cooperative contract and an application.',
      next: 'For a government pilot, check DIR’s current public-sector sandbox eligibility and application steps. For testing under HB 149, check that statute’s separate eligibility and conditions. Track Attorney General enforcement and product obligations.',
      sources: [
        { label: 'Enrolled Texas HB 149', url: 'https://capitol.texas.gov/tlodocs/89R/billtext/html/HB00149F.HTM' },
        { label: 'Texas Legislature bill history', url: 'https://capitol.texas.gov/billlookup/History.aspx?Bill=HB149&LegSess=89R' },
        { label: 'Enrolled Texas SB 1964', url: 'https://capitol.texas.gov/tlodocs/89R/billtext/html/SB01964F.HTM' },
        { label: 'DIR Public Sector AI Sandbox Program', url: 'https://dir.texas.gov/ai-and-innovation/public-sector-ai-sandbox-program' }
      ]
    }
  ],
  scenarios: [
    {
      id: 'base', title: 'Base case · Narrow Democratic trifecta', gains: 'MI PA WI NV',
      assumptions: 'Democrats win the three Great Lakes battlegrounds and Nevada. The 2026 baseline is 260 Democratic House wins plus up to two Louisiana seats, and 56 Democratic-aligned senators including two independents.',
      arithmetic: 'Electors 276 D / 262 R (226 + MI 15 + PA 19 + WI 10 + NV 6). House 235 D / 200 R (down 25–27 from 2026). Senate 54 D-aligned / 46 R (56 − 2, with losses in GA and OH).',
      timing: 'The Congress elected in 2026 begins January 3, 2027 under a Republican president. This branch starts with the November 2028 election and a new Congress and president in January 2029.',
      implications: 'A narrow trifecta opens a route for eligible fiscal measures through reconciliation. Ordinary legislation still faces Senate procedure. Colorado’s automated decision rules shape 2027 sales and Georgia’s PSC continues to determine utility contract terms. New Albany’s local infrastructure and Intel’s fab milestones govern supplier timing.',
      sources: [
        { label: 'National Archives electoral allocation', url: 'https://www.archives.gov/electoral-college/allocation' },
        { label: 'National Archives 2024 results', url: 'https://www.archives.gov/electoral-college/2024' },
        { label: 'AP results via NPR', url: 'https://apps.npr.org/2026-election-results/' },
        { label: 'AP 2026 Senate baseline', url: 'https://apnews.com/article/3fe6eeb38c7dd8b77c84733f898163ef' }
      ]
    },
    {
      id: 'bear', title: 'Bear case · Republican trifecta returns', gains: 'MI',
      assumptions: 'Republicans regain House districts that Democrats won in 2026. Democrats carry Michigan but lose six Senate seats. The incoming Republican vice president gives the party an edge in a tied Senate.',
      arithmetic: 'Electors 241 D / 297 R (226 + MI 15). House 214 D / 221 R (down 46–48 from 2026). Senate 50 D-aligned / 50 R (56 − 6, with losses in AZ, GA, NH, NV, OH and PA). The Republican vice president breaks ties.',
      timing: 'The federal shift would start in January 2029. Existing state rules and local approvals continue to govern 2027–28 operations.',
      implications: 'Republican control could shift federal AI agency priorities and proposed spending. Any federal change to state authority would depend on its text and legal effect. A compute project still needs Georgia Power contract review or its own local permits. Ohio suppliers should model delayed federal awards separately from already scheduled site and road work.',
      sources: [
        { label: 'National Archives electoral allocation', url: 'https://www.archives.gov/electoral-college/allocation' },
        { label: 'U.S. Senate Class III seats', url: 'https://www.senate.gov/senators/Class_III.htm' },
        { label: 'AP results via NPR', url: 'https://apps.npr.org/2026-election-results/' },
        { label: 'AP 2026 Senate baseline', url: 'https://apnews.com/article/3fe6eeb38c7dd8b77c84733f898163ef' }
      ]
    },
    {
      id: 'bull', title: 'Bull case · Broad Democratic coalition', gains: 'MI PA WI NV AZ GA NC',
      assumptions: 'Democrats add Arizona, Georgia and North Carolina to their base electoral map, hold their Senate seats and gain three. Both Louisiana runoffs affect the size of the gain in the House.',
      arithmetic: 'Electors 319 D / 219 R (276 + AZ 11 + GA 16 + NC 16). House 265 D / 170 R (up 3–5 from 2026). Senate 59 D-aligned / 41 R (56 + 3, with gains in IA, NC and WI).',
      timing: 'A unified administration and Congress would enter office in January 2029. Programs would still move through appropriations, regulatory and procurement calendars.',
      implications: 'A wider coalition creates more room for industrial R&D, grid investment and national AI standards. A 59-seat Senate caucus would still need an additional vote for cloture on most legislation if the current rules remain. Georgia’s PSC contract reviews and local approvals such as Grove City’s new project votes still shape delivery.',
      sources: [
        { label: 'National Archives electoral allocation', url: 'https://www.archives.gov/electoral-college/allocation' },
        { label: 'U.S. Senate Class III seats', url: 'https://www.senate.gov/senators/Class_III.htm' },
        { label: 'AP results via NPR', url: 'https://apps.npr.org/2026-election-results/' },
        { label: 'AP 2026 Senate baseline', url: 'https://apnews.com/article/3fe6eeb38c7dd8b77c84733f898163ef' }
      ]
    }
  ]
};
