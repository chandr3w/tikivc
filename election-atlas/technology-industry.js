'use strict';

// Company product facts were checked against the linked primary pages on December 11, 2026.
// Policy effects below are investor scenarios, not company forecasts or claims about actual layoffs.
window.industryTechnologies = [
  {
    layer: 'energy',
    channel: 'pay',
    policy: 'wage-insurance',
    tech: 'Smart electrical panels and home energy management',
    company: 'SPAN',
    product: 'SPAN Panel and SPAN Energy Intelligence',
    url: 'https://www.span.io/energy-intelligence',
    evidence: 'SPAN Energy Intelligence monitors household electricity use, controls circuits, and manages solar, batteries, and EV chargers through the SPAN Home App.',
    transmission: 'Lower rehire pay could delay a panel upgrade. A wage payment could help homeowners keep a scheduled installation and protect an installer’s order book.',
    risk: 'Rent and debt payments may absorb the benefit.',
    test: 'Compare quote-to-install conversion for affected households before and after the first benefit payment.'
  },
  {
    layer: 'energy',
    channel: 'entry',
    policy: 'grid',
    tech: 'Multi-day iron-air grid storage',
    company: 'Form Energy',
    product: '100-hour iron-air battery system',
    url: 'https://formenergy.com/technology/battery-technology/',
    evidence: 'Form Energy says its first commercial iron-air battery system can store and discharge electricity for up to 100 hours.',
    transmission: 'Weak hiring could slow new household formation and power demand. If a substation grant relieves peak congestion, a utility could postpone a storage purchase at that site.',
    risk: 'Rising data center demand could overwhelm the extra transmission capacity. A grant pays for the grid upgrade only.',
    test: 'Follow utility integrated resource plans, storage requests for proposals, and Form project awards with contracted megawatt-hours.'
  },
  {
    layer: 'health',
    channel: 'pay',
    policy: 'medicaid',
    tech: 'Coordinated care for Medicaid members',
    company: 'Cityblock Health',
    product: 'In-home, virtual, and coordinated care for Medicaid members',
    url: 'https://www.cityblock.com/coverage',
    evidence: 'Cityblock partners with Medicaid health plans and provides members with care teams, in-home care, virtual services, and care coordination.',
    transmission: 'Lower pay may bring some families within state income limits. Removing a work test could keep more adults enrolled, giving Medicaid plans a reason to expand care contracts.',
    risk: 'Eligibility does not ensure enrollment or favorable plan rates, and state budget pressure could offset any increase in covered members.',
    test: 'Monitor Cityblock plan partnerships, covered member counts, and state Medicaid enrollment and capitation updates.'
  },
  {
    layer: 'health',
    channel: 'hours',
    policy: 'medicaid',
    tech: 'Payroll verification for public benefits',
    company: 'Argyle',
    product: 'Government Benefits Eligibility Verification',
    url: 'https://www.argyle.com/industries/government-benefits',
    evidence: 'Argyle offers consent-based income and employment verification for government benefits, including Medicaid.',
    transmission: 'Variable hours can make it harder to document qualifying work each month. Removing the Medicaid activity test could reduce demand for checks tied solely to hours worked.',
    risk: 'States would still need to verify income. More enrollment could increase the number of those checks. Some applicants already qualify through other routes.',
    test: 'Separate checks required only for work activity from income verifications per 1,000 renewals. Check how state contracts price each one.'
  },
  {
    layer: 'industry',
    channel: 'pay',
    policy: 'automation',
    tech: 'Robotic inspection and AI manufacturing operations software',
    company: 'Gecko Robotics',
    product: 'Cantilever operating platform and robotic inspection',
    url: 'https://www.geckorobotics.com/advanced-manufacturing',
    evidence: 'Gecko says Cantilever combines AI and robotics to digitize production workflows, inspection records, and quality assurance in advanced manufacturing.',
    transmission: 'Lower wages can lengthen the payback period for automated inspections. If full expensing requires retraining, a vendor that bundles operator training with qualifying robots could close deals faster.',
    risk: 'Some buyers may keep manual inspections or purchase a service that falls outside the equipment rule.',
    test: 'Measure disclosed customer deployments, repeat contracts, inspection time saved, and manufacturing backlog conversion.'
  },
  {
    layer: 'industry',
    channel: 'entry',
    policy: 'chip-credit',
    tech: 'Semiconductor fabrication and process-control equipment',
    company: 'Applied Materials',
    product: 'Semiconductor Systems, including deposition, etch, metrology, and inspection',
    url: 'https://www.appliedmaterials.com/us/en/semiconductor.html',
    evidence: 'Applied Materials sells equipment used to fabricate chips, including systems for materials deposition, removal, modification, metrology, inspection, and advanced packaging.',
    transmission: 'A thinner pipeline of junior fab technicians could delay tool installation. Reopening the investment credit could protect equipment budgets and bring forward orders for deposition and inspection systems.',
    risk: 'The proposed window closes in 2031. Watch 2032 deliveries from qualifying starts. Shifting a fab between countries may leave total orders flat.',
    test: 'Compare U.S. fab commitments and customer capital spending with Applied Materials semiconductor systems orders and backlog.'
  },
  {
    layer: 'macro',
    channel: 'hours',
    policy: 'hours-credit',
    tech: 'Bank-linked advances against earned pay',
    company: 'EarnIn',
    product: 'Cash Out',
    url: 'https://www.earnin.com/products/cashout',
    evidence: 'EarnIn Cash Out lets eligible workers access a portion of earned pay before payday through a linked bank account.',
    transmission: 'Shorter schedules reduce wages available for early access. If retailers restore shifts, higher pay could lift the amount workers can draw while reducing their need to draw it.',
    risk: 'Some employers could claim a credit for shifts they would have restored anyway.',
    test: 'Track active users, cash-outs per user, average advance size, and repeat usage among hourly workers with variable schedules.'
  },
  {
    layer: 'macro',
    channel: 'entry',
    policy: 'first-job',
    tech: 'Student debt benefits software',
    company: 'Summer',
    product: 'Employer Student Loan Contribution',
    url: 'https://www.meetsummer.com/employers',
    evidence: 'Summer lets employers contribute toward employees’ student loans.',
    transmission: 'A hiring freeze delays recent graduates’ access to workplace debt benefits. A first-job credit could add eligible users at employers that already offer contributions.',
    risk: 'New hires may have no student debt or face a benefits waiting period. The credit has no loan repayment requirement.',
    test: 'Track six-month enrollments per 100 recent graduates hired and monthly employer contributions per borrower.'
  }
];
