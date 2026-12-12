'use strict';

// Legislative proposals are hypothetical. Baselines reflect law in force on December 11, 2026.
window.sectorPolicies = [
  {
    id:'carried-interest', name:'Carried interest holding period', sector:'Venture and private equity funds, fund managers and limited partners', layer:'venture',
    baseline:'IRC §1061 generally treats carried interest gain on assets held three years or less as short-term capital gain. It excludes qualifying capital interests and other specified interests.',
    action:'For dispositions after December 31, 2028, amend §1061 to replace the three-year period with five years for applicable partnership interests.',
    d:'A Democratic majority could extend the holding period as a revenue raiser while preserving the capital-interest exception.',
    r:'A Republican majority could retain the three-year rule or narrow §1061 to preserve fund formation incentives.',
    split:'A divided government could leave the holding period intact and direct Treasury to clarify partnership tier and transfer reporting.',
    watch:'Check the effective date, treatment of assets held through partnerships, capital-interest exception and any transition for existing funds.',
    impact:'A venture fund manager may face ordinary rates on carry gains from exits between years three and five, reducing after-tax GP proceeds and potentially changing hold decisions.',
    later:'Model exits by asset holding period and carry allocation. A later repeal would not necessarily restore tax treatment for gains already realized.',
    sources:[['26 U.S.C. §1061','https://uscode.house.gov/us/usc/t26/s1061/']],
    example:['Applicable carry gain on 3 to 5 year assets ($)',12000000,'Share reclassified under proposal (%)',60,100,'additional gain treated as short-term',1,'Illustration only. Estimate carry gain attributable to assets held more than three and no more than five years. This is gain recharacterized, not incremental tax.'],
    calc:'percent', route:'statute'
  },
  {
    id:'ai-retraining', name:'AI displacement retraining', sector:'AI-enabled employers, workforce training providers and dislocated workers', layer:'ai',
    baseline:'WIOA §134 funds training for eligible adults and dislocated workers after assessment. Eligibility depends on existing statutory criteria and local labor market needs.',
    action:'Amend WIOA §134 to presume training eligibility when employers document that AI replaced a worker’s role. Appropriate $1 billion for state training accounts over the two fiscal years after enactment.',
    d:'A Democratic majority could target grants to displaced workers with wage replacement and placement reporting requirements.',
    r:'A Republican majority could direct funding to short credentials and employer-matched training tied to verified vacancies.',
    split:'A divided government could fund a capped two-year pilot through existing local workforce boards and require placement and earnings reports.',
    watch:'Track the statutory definition of AI displacement, state allocation formula, eligible providers, tuition caps and reported job placement outcomes.',
    impact:'A workforce training company could gain reimbursed enrollments, while employers may face documentation duties to certify AI-related layoffs.',
    later:'Separate enrollments already eligible under WIOA from learners newly eligible under the pilot. Track funding obligations and placement rates before sizing renewals.',
    sources:[['29 U.S.C. §3174','https://uscode.house.gov/us/usc/t29/s3174/']],
    example:['Newly eligible trainees enrolled per year',800,'Average training reimbursement per trainee ($)',4500,20000,'annual reimbursement opportunity',1,'Assume provider approval and local board referrals. Estimate only enrollments that would not occur under current WIOA eligibility.'],
    calc:'multiply', route:'spending'
  },
  {
    id:'nuclear-review-clock', name:'Advanced reactor licensing clock', sector:'Advanced reactor developers, nuclear suppliers and project financiers', layer:'energy',
    baseline:'The NRC Part 53 technology-inclusive licensing framework took effect April 29, 2026. It offers an alternative licensing pathway for commercial nuclear plants.',
    action:'Amend the Nuclear Energy Innovation and Modernization Act to require an NRC decision on a complete Part 53 construction permit application within 24 months, with tolling for applicant-requested pauses and public explanation of delays.',
    d:'A Democratic majority could pair a review clock with reporting on safety findings, community input and staffing needs.',
    r:'A Republican majority could prioritize a firm review deadline and additional NRC licensing staff for advanced reactors.',
    split:'A divided government could require quarterly status reports and a schedule agreed by the applicant and NRC after docketing.',
    watch:'Review what starts the clock, exclusions for environmental review and hearings, NRC staffing appropriations and whether applications are deemed complete.',
    impact:'An advanced reactor startup with long-lead equipment and site costs could reduce carrying costs if the clock shortens review. A deadline does not guarantee approval or construction.',
    later:'Compare docketing dates, applicant pauses, hearing schedules and decision dates. Do not assume a statutory clock removes financing or interconnection delays.',
    sources:[['NRC Part 53 final rule and effective date','https://www.nrc.gov/facilities-safety/new-reactors/advanced-reactors/modernizing-how-we-regulate/rulemaking/part-53-risk-informed-technology-inclusive-regulatory-framework-for-advanced-reactors']],
    example:['Monthly pre-revenue carrying cost ($)',1800000,'Review months avoided under proposal',8,36,'potential carrying cost avoided',1,'Illustrative only. The proposal does not guarantee an eight-month reduction. Exclude construction, financing and licensing costs that continue after a decision.'],
    calc:'multiply', route:'statute'
  },
  {
    id:'medicare-telehealth', name:'Medicare telehealth extension', sector:'Virtual care providers, clinics and telehealth platforms', layer:'health',
    baseline:'Medicare beneficiaries may generally receive telehealth from any US location through December 31, 2027. From January 1, 2028, geographic and originating site limits generally return with exceptions including behavioral health.',
    action:'Amend the Social Security Act to extend the current Medicare telehealth location and practitioner flexibilities through December 31, 2030.',
    d:'A Democratic majority could extend home-based access and require CMS to report on outcomes, access and program integrity.',
    r:'A Republican majority could extend selected services while requiring in-person follow-up for high-risk care.',
    split:'A divided government could extend the flexibilities for two years with claims reporting and a limited service list review.',
    watch:'Check the enacted end date, eligible practitioners, audio-only rules, service list and CMS billing instructions for virtual platforms.',
    impact:'A virtual care provider with Medicare patients at home could retain reimbursable visits after 2027. Revenue remains subject to coverage, coding and payment rules.',
    later:'Track claims by service and patient location before renewing capacity. If Congress lets the extension expire, quantify affected visits rather than total Medicare revenue.',
    sources:[['CMS Medicare telehealth FAQ updated October 2026','https://www.cms.gov/files/document/telehealth-faq-updated-10-09-2026.pdf']],
    example:['Medicare home telehealth visits per year',18000,'Net contribution per visit ($)',24,1000,'annual contribution exposed after 2027',1,'Assume visits remain covered and paid under current temporary flexibilities. Excludes new patient growth, denials and clinician capacity constraints.'],
    calc:'multiply', route:'statute'
  },
  {
    id:'fed-master-account-clock', name:'Federal Reserve master account decisions', sector:'State-chartered banks, fintech banks and payment providers', layer:'finance',
    baseline:'Federal Reserve Banks review legally eligible requests under risk-based Account Access Guidelines. Federal law maintains a master account request database but does not set a general decision deadline.',
    action:'Amend 12 U.S.C. §248c to require a decision within 180 days after a complete request by a legally eligible institution, with clock pauses for missing information and written reasons for denial.',
    d:'A Democratic majority could pair deadlines with enhanced risk controls and public reporting on denied or withdrawn requests.',
    r:'A Republican majority could prioritize a firm decision clock and consistent treatment across Reserve Bank districts.',
    split:'A divided government could require Reserve Banks to publish milestones and explain any review exceeding 180 days.',
    watch:'Check the definition of a complete request, eligible institution status, appeal rights and whether the clock binds Reserve Banks or the Board.',
    impact:'A fintech bank relying on a sponsor bank could reduce settlement costs if approved for its own account sooner. The change would not guarantee eligibility or approval.',
    later:'Track request status, sponsor bank fees and approval conditions. Do not model direct Federal Reserve access before a written approval.',
    sources:[['12 U.S.C. §248c','https://uscode.house.gov/us/usc/t12/s248c/'],['Federal Reserve access guidelines FAQ','https://www.federalreserve.gov/paymentsystems/master-account-and-services-database-faq.htm']],
    example:['Annual sponsor bank settlement fees ($)',2400000,'Share avoided by earlier approval (%)',50,100,'annual fees potentially avoided',1,'Illustration only. Apply only to costs shifted to an approved master account. Do not assume all sponsor bank services or fees disappear.'],
    calc:'percent', route:'statute'
  }
];
