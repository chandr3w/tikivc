'use strict';

window.extraPolicies = [
  {
    id:'corporate-tax', layer:'venture', name:'Corporate income tax', sector:'Profitable US C corporations', route:'budget',
    baseline:'Section 11 generally taxes corporate income at 21%. A startup accumulating losses may have no current federal income tax liability.',
    action:'Raise the regular corporate rate to 25% for tax years beginning after enactment.',
    d:'A higher rate could fund an R&D incentive. The two provisions need separate effective dates in the cash model.',
    r:'Congress could preserve the 21% rate and negotiate deductions for domestic investment.',
    split:'A smaller increase or a narrower change in the tax base may be easier to finance politically.',
    impact:'Recalculate cash taxes on taxable income after usable losses. A payroll-heavy company with negative taxable income has little immediate exposure.',
    watch:'Check rate schedules, loss utilization, effective dates and the treatment of fiscal years spanning the change.',
    later:'A rate cut changes future cash taxes. Closed years generally stay closed unless new legislation provides relief.',
    sources:[['26 USC §11','https://uscode.house.gov/us/usc/t26/s11/']],
    example:['Annual taxable income ($)',5000000,'Rate increase (percentage points)',4,79,'additional annual federal tax',1,'Hold taxable income constant. Exclude credits, state tax and alternative minimum tax interactions.'],
    calc:'percent'
  },
  {
    id:'training-rights', layer:'ai', name:'Training data and copyright', sector:'Model developers and data licensors', route:'statute',
    baseline:'Section 107 requires a fact-specific fair use analysis. Permission to access a work and permission to reproduce it for training can differ.',
    action:'Require a rights register and a paid license for covered uses of protected commercial archives in new training runs, with a narrow research exception.',
    d:'Congress could require collective licensing with audit rights for participating publishers.',
    r:'Congress could favor voluntary licensing with a safe harbor for developers meeting disclosure conditions.',
    split:'A source disclosure rule could proceed without settling the compensation question.',
    impact:'Review the data behind each planned training run. Deduplicate works and remove existing licenses before estimating cost.',
    watch:'Track the definition of covered works, treatment of existing datasets, reporting granularity and case-specific court rulings.',
    later:'A repeal might remove reporting costs. Contractual minimum payments can survive for the term of the license.',
    sources:[['17 USC §107','https://uscode.house.gov/us/usc/t17/s107/'],['Copyright Office AI reports','https://www.copyright.gov/ai/']],
    example:['Newly licensed works',1000000,'Assumed fee per work ($)',0.25,10000,'incremental licensing cost',1,'Assume one fee for each unique work. Exclude compliance staff, royalties on usage and existing contracts.'],
    calc:'multiply'
  },
  {
    id:'automation', layer:'labor', name:'Robotics and capital spending', sector:'Manufacturers and warehouse operators', route:'budget',
    baseline:'Section 168(k) generally allows 100% first-year depreciation for qualifying equipment acquired and placed in service after January 19, 2025.',
    action:'Limit bonus depreciation to 60% for specified automation equipment unless the employer offers retraining to affected workers.',
    d:'Congress could make the deduction conditional on documented training expenses per affected employee.',
    r:'Congress could retain accelerated deductions and fund training separately through state programs.',
    split:'A narrower reporting requirement could attract support without changing the deduction.',
    impact:'Compare the cost of worker training against the present value of faster depreciation. Include the equipment’s labor savings in a separate operating case.',
    watch:'Check which machines qualify, whether the customer or lessor claims the deduction and which expenditures satisfy the training rule.',
    later:'Future depreciation can recover deferred basis. Track each machine’s placed-in-service date.',
    sources:[['IRS Form 4562 instructions','https://www.irs.gov/instructions/i4562'],['26 USC §168','https://uscode.house.gov/us/usc/t26/s168/']],
    example:['Eligible equipment cost ($)',3000000,'Bonus deduction lost (points)',40,100,'basis left for ordinary depreciation',1,'This measures a timing change before ordinary depreciation. Cash tax depends on the recovery schedule, usable income and tax rate.'],
    calc:'percent'
  },
  {
    id:'drug-prices', layer:'health', name:'Medicare drug negotiation', sector:'Biopharma and specialty drug distributors', route:'budget',
    baseline:'CMS plans to select up to 20 additional Part B or Part D drugs for negotiated prices in 2029 and each subsequent year. Selection and price applicability occur in separate years.',
    action:'Expand annual selections to 30 drugs starting with the first full selection cycle after enactment.',
    d:'Congress could expand the eligible pool to increase Medicare savings.',
    r:'Congress could retain the current limit and add exceptions for specific drug classes.',
    split:'A smaller increase could accompany an exemption for drugs serving a narrow population.',
    impact:'Separate the affected Medicare units from commercial sales. Reconcile the negotiated price to realized net price after rebates.',
    watch:'Check the CMS list, eligibility exceptions, covered formulations and first applicable year.',
    later:'Model each selected drug separately. A later change in selection limits need not undo agreed prices.',
    sources:[['CMS 2029 negotiation rule','https://www.cms.gov/files/document/negotiation-program-final-rule-fact-sheet.pdf']],
    example:['Affected Medicare net sales ($)',12000000,'Incremental net price decline (%)',15,100,'annual sales at risk if selected',1,'Assume unchanged volumes and no offset from commercial pricing. Selection is a separate condition.'],
    calc:'percent'
  },
  {
    id:'token-markets', layer:'finance', name:'SEC and CFTC jurisdiction', sector:'Token issuers, trading venues and custodians', route:'statute',
    baseline:'The SEC’s March 2026 interpretation and accompanying CFTC guidance address crypto assets and transactions. Tokenizing a security does not by itself remove securities obligations.',
    action:'Establish a joint SEC and CFTC product review for mixed venues, with a common filing for eligible digital commodities and a separate process for tokenized securities.',
    d:'Congress could require independent custody and transaction reporting before admitting a product.',
    r:'Congress could set deadlines for joint review and allow reliance on prior classifications.',
    split:'Congress could authorize a small pilot restricted to venues that already hold registrations.',
    impact:'Estimate legal spend avoided on repeat filings. Retain ongoing surveillance costs and separate security-specific reviews.',
    watch:'Look for final jurisdictional definitions, registration deadlines and relief for existing venues.',
    later:'A statutory division of authority persists across administrations. Application processing times can change sooner.',
    sources:[['SEC interpretation and CFTC guidance','https://www.sec.gov/rules-regulations/2026/03/s7-2026-09'],['Tokenized securities statement','https://www.sec.gov/newsroom/speeches-statements/corp-fin-statement-tokenized-securities-012826-statement-tokenized-securities']],
    example:['Duplicative filings avoided',8,'Legal cost per filing ($)',35000,5000000,'outside counsel spend avoided',1,'Assume counsel confirms eligibility and no second filing is necessary. Deduct transition costs separately.'],
    calc:'multiply'
  }
];
