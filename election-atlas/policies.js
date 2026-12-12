'use strict';

// All legislative changes and party responses below are hypotheses.
window.policyPaths = [
  {
    id:'ai', name:'AI hiring and lending', sector:'Hiring software, credit scoring and decision support',
    baseline:'Colorado SB26-189 requires covered developers to supply documentation from January 1, 2027. Covered deployers have separate duties, including disclosures after adverse outcomes.',
    action:'Create a federal notice and human review standard for automated hiring and credit decisions. Preserve stricter state protections.',
    d:'Congress could adopt a national minimum with a private remedy. Companies would still need state-specific workflows.',
    r:'Congress could instead replace overlapping state notice duties with one federal standard and limit enforcement to agencies.',
    split:'A narrower documentation standard could win support if it leaves state enforcement intact. Budget for separate state workflows while talks continue.',
    watch:'Read the preemption clause, private right of action and effective dates. Check whether courts have stayed any provision.',
    impact:'Estimate the cost of a common appeals workflow plus Colorado-specific notices. Do not eliminate local support costs without explicit preemption.',
    later:'Test whether a later majority could displace stricter state rules. Repealing a federal minimum would leave independent state duties in place.',
    sources:[['Colorado SB26-189','https://leg.colorado.gov/bills/sb26-189'],['Colorado implementation','https://coag.gov/ai/'],['Federal AI order','https://www.whitehouse.gov/wp-content/uploads/2025/12/eo-14365.pdf']]
  },
  ...window.fiscalPolicies,
  {
    id:'medicaid', name:'Medicaid eligibility', sector:'Care delivery, managed care and eligibility software',
    baseline:'Starting generally by January 2027, certain adults must meet the federal community engagement condition. Routes include 80 hours of qualifying activity per month, earnings or qualifying education. Exemptions apply.',
    action:'Amend the federal Medicaid statute to remove the mandatory community engagement condition and fund state eligibility system changes.',
    d:'A majority could repeal the condition or widen exemptions, trading federal coverage spending against administrative savings.',
    r:'A majority could retain the condition and appropriate funds for state verification systems with more frequent data checks.',
    split:'Congress could fund better data matching or narrower hardship relief while preserving the underlying condition.',
    watch:'Check CMS guidance, state notices, county termination rates and signed amendments to Medicaid technology contracts.',
    impact:'A clinic should stress-test paid member months. A verification vendor should separate recurring eligibility work from revenue tied only to the activity check.',
    later:'States need time to reprogram systems. Test how quickly paid enrollment recovers and whether future procurement renewals still include activity verification.',
    sources:[['CMS implementation and exemptions','https://www.cms.gov/newsroom/fact-sheets/medicaid-community-engagement-requirement-certain-individuals-interim-final-rule-comment-period-cms'],['Public Law 119-21 §71119','https://www.govinfo.gov/content/pkg/PLAW-119publ21/html/PLAW-119publ21.htm']]
  },
  {
    id:'stablecoins', name:'Stablecoin distribution', sector:'Exchanges, wallets and cross-border payments',
    baseline:'From July 18, 2028, the GENIUS Act generally restricts US offers and sales by digital asset service providers to payment stablecoins from permitted issuers, subject to exceptions.',
    action:'Amend 12 USC §5902 to give qualifying distributors a 90-day transition for orderly redemptions if an issuer loses eligibility.',
    d:'Congress could condition temporary protection on customer notices and segregated redemption funds.',
    r:'Congress could allow a broader transition for distributors that complete issuer checks and stop new listings.',
    split:'A bipartisan consumer exit provision may be easier to negotiate than an expansion of issuer eligibility.',
    watch:'Track final implementing rules, issuer permissions, foreign issuer determinations and the exact distinction between redemptions and new sales.',
    impact:'Map each listed token to a permitted issuer or an applicable exception. Price migration and redemption support before the 2028 election.',
    later:'Test whether a transition helped users exit without enabling new sales. A later tightening could shorten future wind-down periods.',
    sources:[['12 USC §5902','https://uscode.house.gov/us/usc/t12/s5902/'],['Foreign issuer rules','https://uscode.house.gov/us/usc/t12/s5916/']]
  },
  {
    id:'grid', name:'Grid and data centers', sector:'Compute infrastructure, power equipment and interconnection software',
    baseline:'DOE administers the $10.5 billion GRIP grid program. Separately, Georgia Power large-load contract review and local project votes in Grove City, Ohio can affect capacity and site timing.',
    action:'Appropriate a new $2 billion round for transmission upgrades that increase capacity at existing substations, with independent verification of delivered capacity.',
    d:'Congress could condition new grants on measured capacity, emissions reporting and protection for residential ratepayers.',
    r:'Congress could prioritize reliability upgrades and faster approvals, with larger cost shares for private loads.',
    split:'Funding for existing rights of way may be easier to agree on than national changes to siting authority. A continuing resolution could delay new awards.',
    watch:'Require a signed utility agreement, an actual grant award and any site approvals. In Grove City, track implementation of Issue 28 and its threshold above 20 MW.',
    impact:'Run a delay case for rent, reserved equipment and minimum power bills before racks generate revenue. Keep unawarded subsidies out of committed financing.',
    later:'Distinguish unobligated grant funds from executed awards. A later appropriations cut could hit a proposed expansion before it affects a contracted upgrade.',
    sources:[['DOE GRIP program','https://www.energy.gov/oe/grid-resilience-and-innovation-partnerships-grip'],['Georgia PSC terms','./#ga-large-load'],['Grove City vote and review','./#oh-grove-city']]
  }
];

const followThrough = {
  'domestic-rd':'Compare refunds already claimed with future eligibility. The relevant records are prior taxable income and the loss year. A company with no prior income tax paid may get no cash.',
  'clean-power-timing':'The example extension ends in 2030. A 2031 or 2033 Congress would need retroactive relief or a fresh deadline. A 2032 election cannot finance a 2029 closing in advance.',
  qsbs:'Track each stock lot by acquisition date. Shares acquired in 2029 could reach three years in 2032 and five in 2034. Test grandfathering before revising expected proceeds.'
};
for (const p of window.fiscalPolicies) p.later = followThrough[p.id];

// Illustrative company inputs. These are neither statutory amounts nor forecasts.
const examples = {
  ai:['Covered decisions per year',100000,'Share requesting review (%)',2,100,'hours of review per year',0.25,'Assume 15 minutes per review. Exclude requests already handled by the existing workflow.'],
  'domestic-rd':['Loss usable against prior income ($)',500000,'Assumed effective rate (%)',21,100,'potential cash recovery',1,'Cap the loss input at qualifying prior income. Assume enough prior tax paid, no refund cap and no other offsets.'],
  'clean-power-timing':['Project capital cost ($)',40000000,'Assumed credit share (%)',20,100,'potential financing gap',1,'Consider a qualifying 2029 solar project. This illustrative investment credit share assumes all cost qualifies. Exclude transfers, fees and construction risk.'],
  qsbs:['Qualifying gain ($)',18000000,'Assumed new dollar cap ($)',10000000,1000000000,'additional gain exposed',1,'Hold the old cap at its $15 million statutory base. Assume full five-year eligibility, low basis, no earlier exclusions and no inflation adjustment. This measures gain, not tax owed.'],
  medicaid:['Members at risk',10000,'Share retaining coverage (%)',8,100,'monthly revenue preserved',60,'Assume $60 of monthly revenue per retained member. Use only incremental retention tied to the policy.'],
  stablecoins:['Balances to migrate ($)',50000000,'Migration cost (basis points)',15,10000,'migration costs at stake',1,'Apply the cost to affected balances. A longer redemption window may spread these costs over time without removing them.'],
  grid:['Monthly carrying cost ($)',250000,'Delay (months)',6,120,'cash tied up by delay',1,'Count fixed costs before energization. A grant alone does not establish how many months the project saves.']
};
for (const p of window.policyPaths) p.example = examples[p.id];

window.policyLayers = {
  venture:'Venture economics', ai:'AI and automation', energy:'Energy abundance',
  labor:'Immigration and labor', health:'Healthcare', finance:'Financial regulation',
  industry:'Industrial policy', macro:'Macroeconomics'
};
const classifications = {
  ai:['ai','statute','hours'], 'domestic-rd':['venture','budget','percent'],
  qsbs:['venture','budget','cap'], 'clean-power-timing':['energy','budget','percent'],
  medicaid:['health','budget','percent'], stablecoins:['finance','statute','bps'],
  grid:['energy','spending','multiply']
};
for (const p of window.policyPaths) [p.layer,p.route,p.calc] = classifications[p.id];
window.policyPaths.push(...window.sectorPolicies,...window.growthPolicies,...window.extraPolicies);
