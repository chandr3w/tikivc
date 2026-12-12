'use strict';

// Product facts were checked against the linked primary company pages on December 11, 2026.
// Policy effects are conditional investment scenarios, not company forecasts.
window.serviceTechnologies = [
  {
    layer: 'venture', channel: 'policy', policy: 'domestic-rd',
    tech: 'R&D expense identification and tax credit preparation',
    company: 'Thomson Reuters', product: 'ONESOURCE with Neo.Tax R&D Credit Manager',
    url: 'https://tax.thomsonreuters.com/en/corporation-solutions/c/neotax',
    evidence: 'Neo.Tax identifies and substantiates qualified research expenses from company systems and prepares R&D tax credit filings through its ONESOURCE integration.',
    transmission: 'The proposal lets firms below $25 million in receipts carry back qualifying domestic R&D losses for two years. More firms may need project and payroll records to substantiate the R&D share of a loss, creating potential demand for Neo.Tax workflows.',
    risk: 'Neo.Tax focuses on tax credits and expense substantiation, while the carryback applies only to qualifying losses and returns with prior tax paid.',
    test: 'Track new Neo.Tax customers using loss-year support, carryback claim volume, and paid adoption among firms below the receipts threshold.'
  },
  {
    layer: 'venture', channel: 'policy', policy: 'corporate-tax',
    tech: 'Outsourced corporate accounting, tax preparation, and CFO planning',
    company: 'Pilot', product: 'Pilot Tax and CFO Services',
    url: 'https://pilot.com/tax',
    evidence: 'Pilot combines federal and state corporate tax filing with bookkeeping and access to dedicated tax preparers for startup customers.',
    transmission: 'Raising the C-corporation rate from 21% to 25% reduces after-tax cash for profitable clients. Some may cut Pilot bookkeeping or CFO engagements to offset the tax bill, putting pressure on service revenue.',
    risk: 'Clients may instead pay for tax planning to protect cash, while unprofitable startups and firms with usable losses face little immediate rate exposure.',
    test: 'Compare retention and expansion of Pilot tax and CFO plans among profitable C-corp customers with unprofitable startup accounts.'
  },
  {
    layer: 'labor', channel: 'policy', policy: 'h1b',
    tech: 'Corporate immigration case management and workforce planning',
    company: 'Envoy Global', product: 'Envoy Global Platform',
    url: 'https://www.envoyglobal.com/why-envoy-global/technology/',
    evidence: 'Envoy Global’s platform tracks sponsored-worker cases, upcoming H-1B cap filings, work authorization dates, and immigration program costs.',
    transmission: 'Raising the advanced-degree H-1B exemption from 20,000 to 30,000 for FY 2030 through FY 2032 could add eligible cases. Employers and immigration counsel may need more case tracking and filing capacity, supporting Envoy’s paid program services.',
    risk: 'The added slots are limited to qualifying U.S. advanced-degree holders, and selection does not guarantee an approved petition or a new Envoy contract.',
    test: 'Track new H-1B cap cases per customer, paid immigration-service volume, and platform renewals for employers with advanced-degree hires.'
  },
  {
    layer: 'health', channel: 'policy', policy: 'medicare-telehealth',
    tech: 'Enterprise virtual care platform integrated with health systems',
    company: 'Amwell', product: 'The Amwell Platform',
    url: 'https://business.amwell.com/the-amwell-platform',
    evidence: 'The Amwell Platform connects health-system clinical workflows and electronic health records with scheduled and on-demand virtual visits.',
    transmission: 'Extending Medicare home-location and practitioner flexibilities through 2030 preserves a reimbursable channel after 2027. Health systems and plans may retain virtual-care contracts and platform capacity that would otherwise face a coverage gap.',
    risk: 'The extension does not guarantee payment for every service, and providers may still limit virtual visits based on coding, clinician supply, or patient demand.',
    test: 'Track platform subscription renewals, Medicare-enabled customer sites, and client-reported home telehealth visits after the 2027 baseline.'
  },
  {
    layer: 'health', channel: 'policy', policy: 'drug-prices',
    tech: 'Oncology biologic drug development and commercialization',
    company: 'Bristol Myers Squibb', product: 'OPDIVO',
    url: 'https://www.bms.com/patient-and-caregivers/our-medicines.html',
    evidence: 'Bristol Myers Squibb markets OPDIVO, a nivolumab oncology medicine approved for multiple cancer indications.',
    transmission: 'Increasing annual Medicare negotiation selections from 20 to 30 could expose more products to negotiated prices. For a future drug that enters the extra ten slots, lower Medicare prices could reduce product revenue. OPDIVO illustrates the business model. Its selection in those slots is not assumed.',
    risk: 'Selection is not assured, timing is separate from the selection year, and commercial sales or treatment volume could offset part of a Medicare price decline.',
    test: 'Compare the expanded list with baseline eligibility and rank. Track Medicare net sales and realized prices by payer.'
  }
];
