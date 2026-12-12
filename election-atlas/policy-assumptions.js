'use strict';

// Two-year probabilities (%) for the proposal in policy.action, conditional
// on the issue still being open. D unified, D divided, R divided, R unified.
// The final two fields give an economic adjustment and the investment rationale.
window.policyJudgments = {
  'qsbs':[24,6,3,2,'','A lower exclusion cap raises revenue. Startup opposition and the surviving basis alternative limit the appeal of this specific cut.'],
  'domestic-rd':[29,19,20,32,'','A small-firm cutoff can attract both parties. Firms need prior taxable income, narrowing the coalition for a loss carryback.'],
  'carried-interest':[27,7,4,4,'','A longer holding period could finance another priority. Fund opposition and the need for a legislative vehicle weigh against it.'],
  'corporate-tax':[38,5,2,1,'','A rate increase can help finance spending in a Democratic budget. A Republican veto or control of either chamber makes 25% difficult.'],
  'ai':[32,15,10,9,'','A right to review could draw consumer support. Keeping stricter state laws makes a uniform federal compromise harder.'],
  'ai-retraining':[48,32,28,34,'displacement','Local workforce boards offer an existing route for grants. A majority still has to fund the full $1 billion and agree on proof of displacement.'],
  'training-rights':[22,12,10,14,'','Publishers could win disclosure rules more easily than mandatory licensing. Only a bill with paid licensing qualifies here.'],
  'grid':[46,34,33,40,'','Grid constraints affect both parties’ districts. A targeted substation program is easier to negotiate than a wholesale permitting overhaul.'],
  'nuclear-review-clock':[29,24,27,42,'','A review deadline can attract both parties. Staffing, agency discretion and safety review constrain the 24-month commitment.'],
  'clean-power-timing':[43,17,11,7,'','Developers can point to projects delayed by interconnection. The deadline leaves a single Congress to act and tax costs compete with other priorities.'],
  'h1b':[20,11,9,13,'hiring','Employer support helps a narrow exemption. Weak hiring makes extra graduate visas harder to defend.'],
  'worker-classification':[29,6,3,2,'hours','A presumption of employment has labor support. Platform opposition and a statutory vote make a divided deal difficult.'],
  'automation':[25,8,5,4,'displacement','Making full expensing conditional raises the political cost of automation. Manufacturers could win a much narrower reporting rule.'],
  'wage-insurance':[29,13,9,10,'pay','A short benefit period contains cost. Documenting the cause of job loss and building a new payroll benefit make national adoption harder.'],
  'hours-credit':[19,10,9,12,'hours','Employer support for a payroll credit competes with the difficulty of proving that hours would otherwise have stayed low.'],
  'first-job':[39,26,24,31,'entry','A temporary employer incentive can attract both parties. Mentoring, net hiring and six-month retention narrow the eligible pool.'],
  'medicaid':[49,8,3,1,'hours','Repeal could fit a Democratic health budget. A divided government is more likely to change exemptions, which would miss this test.'],
  'medicare-telehealth':[57,45,43,51,'','Providers have a broad interest in preserving remote visits. The model requires restoring the specified coverage through 2030 after the existing gap.'],
  'drug-prices':[42,14,9,12,'','Additional selections could finance other health spending. Industry resistance and implementation lead times weigh on the proposed expansion to 30.'],
  'stablecoins':[21,18,21,30,'','An orderly wind-down may protect holders, but extending distribution privileges after disqualification raises enforcement concerns.'],
  'token-markets':[24,21,26,39,'','A common filing could reduce duplicate work. Agency jurisdiction and treatment of tokenized securities complicate agreement.'],
  'fed-master-account-clock':[19,16,19,30,'','A decision deadline leaves eligibility intact, but central bank independence and risk review limit momentum.'],
  'chip-credit':[38,29,28,36,'','Domestic investment appeals across parties. The cost and short reopening window limit the chance of restoring the full 35% credit.'],
  'steel-tariffs':[32,32,16,16,'','The president can negotiate targeted input relief directly. Domestic mills and trade bargaining priorities constrain the concession.'],
  'federal-borrowing':[19,10,10,16,'downturn','A downturn increases pressure for a rebate. The proposal requires the full amount without offsets, excluding smaller negotiated deals.'],
  'fed-rates':[20,20,20,20,'inflation','A higher inflation path raises the chance of a 50 basis point increase. Labor market slack reduces it. There is no party adjustment.']
};

window.policyDeadlines = {
  'clean-power-timing':2030,'medicare-telehealth':2030,'chip-credit':2031,
  'steel-tariffs':2031,'federal-borrowing':2032,h1b:2032
};

// Illustrative comparable businesses. Share of annual US revenue exposed,
// chance of commercial transmission given adoption, then % change in exposed sales.
// Benchmarks are analyst inputs, never issuer guidance or actual segment mix.
window.salesAssumptions = {
  'handshake':[40,60,12], 'transfr':[50,55,24], 'intercom':[35,45,-9], 'bria':[45,55,20],
  'legion-technologies':[40,55,12], 'instawork':[35,60,12], 'payactiv':[35,55,-15], 'zest-ai':[50,70,15],
  'span':[20,30,6], 'form-energy':[30,30,-12], 'cityblock-health':[55,65,10], 'argyle':[30,70,-35],
  'gecko-robotics':[35,50,12], 'applied-materials':[30,65,15], 'earnin':[40,45,-10], 'summer':[25,40,10],
  'thomson-reuters':[20,50,12], 'pilot':[25,35,-8], 'envoy-global':[35,65,14],
  'amwell':[40,70,14], 'bristol-myers-squibb':[30,20,-25],
  'fireblocks':[15,35,12], 'eventus':[30,55,18], 'finzly':[25,45,18],
  'carta':[15,40,-8], 'botminds':[20,45,10],
  'pivot-energy':[45,65,24], 'atomic-canyon':[40,55,18], 'nucor':[25,65,-12],
  'goodleap':[45,35,-10], 'circle':[70,80,12.5]
};
