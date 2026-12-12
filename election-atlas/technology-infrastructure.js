'use strict';

// The source links document products. Each change in demand is a scenario.
window.infrastructureTechnologies = [
  {
    layer:'energy',channel:'policy',policy:'clean-power-timing',
    company:'Pivot Energy',tech:'Distributed solar development',product:'Solar project development',
    url:'https://www.pivotenergy.net/developers',
    evidence:'Pivot Energy works with developers on distributed solar and storage projects.',
    transmission:'An extension through 2030 could keep delayed projects financeable. A developer could earn fees on projects that otherwise fail to close.',
    risk:'Projects already eligible under earlier start dates see little benefit. Interconnection delays can exhaust the extension.',
    test:'Separate late projects that meet every other credit test. Track megawatts financed and fees collected before the deadline.'
  },
  {
    layer:'energy',channel:'policy',policy:'nuclear-review-clock',
    company:'Atomic Canyon',tech:'Nuclear licensing software',product:'Neutron',
    url:'https://www.atomic-canyon.com/product/',
    evidence:'Neutron searches plant documents, regulatory guides and licensing correspondence.',
    transmission:'A deadline for a complete Part 53 filing could persuade developers to buy document search tools to resolve gaps before submission.',
    risk:'The clock applies to the regulator. Applicants may use consultants, use another licensing route or buy no new software.',
    test:'Track paid seats per applicant and conversion from a document pilot to a multiyear contract.'
  },
  {
    layer:'industry',channel:'policy',policy:'steel-tariffs',
    company:'Nucor',tech:'Electric arc furnace sheet steel',product:'Sheet steel',
    url:'https://nucor.com/products/sheet/',
    evidence:'Nucor produces flat-rolled sheet steel in North America for industrial and consumer applications.',
    transmission:'If competing grades qualify for lower tariffs, imported sheet could undercut domestic offers. A domestic producer could lose orders or accept lower prices.',
    risk:'Relief may cover only scarce grades. Local logistics and customer qualification rules can limit substitution.',
    test:'Compare landed prices for qualifying grades with domestic contract renewals and realized revenue per ton.'
  },
  {
    layer:'macro',channel:'policy',policy:'federal-borrowing',
    company:'GoodLeap',tech:'Home improvement financing',product:'Home improvement loans',
    url:'https://www.goodleap.com/businesses/home-improvement',
    evidence:'GoodLeap offers financing for home improvements through participating businesses.',
    transmission:'If additional Treasury borrowing pushes up long yields and lenders pass it through, fewer households may accept financing. Origination fees could fall.',
    risk:'Long yields may stay flat. Households could use the rebate to cover a down payment.',
    test:'Compare contractor quote acceptance at different annual percentage rates and fees earned per financed job.'
  },
  {
    layer:'macro',channel:'policy',policy:'fed-rates',
    company:'Circle',tech:'Stablecoin reserve income',product:'USDC reserve economics',
    url:'https://www.circle.com/pressroom/circle-reports-second-quarter-2026-results',
    evidence:'Circle identifies average USDC in circulation and the return on reserves as drivers of reserve income.',
    transmission:'Higher short rates could raise gross reserve income as assets reprice. The example assumes a 50 basis point rise from a 4% yield and constant balances.',
    risk:'Distribution partners may capture much of the benefit. Falling circulation or a slower reset would offset it.',
    test:'Track reserve yield, average balances and income retained after distribution costs.'
  }
];

window.allTechnologies = [
  ...window.workTechnologies,...window.industryTechnologies,...window.serviceTechnologies,
  ...window.capitalTechnologies,...window.infrastructureTechnologies
];
window.companyKey = c=>c.company.toLowerCase().replaceAll(' ','-');
