'use strict';

// Product sources support the evidence. The policy effects are investment hypotheses.
window.capitalTechnologies = [
  {
    layer: 'finance', channel: 'policy', policy: 'stablecoins',
    tech: 'Digital asset transfer controls', company: 'Fireblocks', product: 'Policy Engine',
    url: 'https://www.fireblocks.com/platforms/governance-and-policies',
    evidence: 'Fireblocks lets operators restrict transfers by wallet, asset, destination, and time window.',
    transmission: 'A 90-day redemption window after an issuer loses eligibility could prompt distributors to buy controls that restrict affected wallets to redemption transfers.',
    risk: 'Distributors may be able to configure those rules under existing contracts.',
    test: 'Track paid deployments tied to redemption-only controls after issuer disqualifications.',
  },
  {
    layer: 'finance', channel: 'policy', policy: 'token-markets',
    tech: 'Digital asset trade surveillance', company: 'Eventus', product: 'Validus',
    url: 'https://www.eventus.com/validus-overview/',
    evidence: 'Validus monitors trading for potential abuse across asset classes including digital assets.',
    transmission: 'A common SEC and CFTC filing could lower the cost of listing eligible digital commodities. Venues that add listings could buy more surveillance coverage.',
    risk: 'Existing subscriptions may already cover new listings.',
    test: 'Count paid Validus expansions tied to listings cleared through the common filing.',
  },
  {
    layer: 'finance', channel: 'policy', policy: 'fed-master-account-clock',
    tech: 'Bank wire processing', company: 'Finzly', product: 'Fedwire Solution',
    url: 'https://finzly.com/fedwire/',
    evidence: 'Finzly offers Fedwire processing with a certified connection to the Federal Reserve.',
    transmission: 'A 180-day decision clock for complete master account requests could bring forward Fedwire software purchases by newly approved banks that move off sponsor settlement.',
    risk: 'Banks may retain sponsors if direct settlement costs more.',
    test: 'Track Finzly contracts with new master account holders and days from approval to first live wire.',
  },
  {
    layer: 'venture', channel: 'policy', policy: 'qsbs',
    tech: 'Equity tax documentation', company: 'Carta', product: 'QSBS Attestation',
    url: 'https://carta.com/equity-management/qsbs/',
    evidence: 'Carta reviews share eligibility for the tax exclusion and issues shareholder attestation letters.',
    transmission: 'A $10 million base limit for newly acquired stock could weaken demand for paid attestations when founders’ low-basis shares generate gains above the new limit.',
    risk: 'Issuers may still pay to document substantial exclusions for shareholders.',
    test: 'Compare paid adoption at issuers with founder gains projected above and below the limit.',
  },
  {
    layer: 'venture', channel: 'policy', policy: 'carried-interest',
    tech: 'Partnership tax reporting', company: 'Botminds', product: 'K-1 Preparation',
    url: 'https://www.botminds.ai/solutions/k-1-preparation',
    evidence: 'Botminds prepares partner tax statements and checks them against the fund return.',
    transmission: 'A five-year carry threshold could lead funds exiting investments in year four or five to buy automated checks on reporting for newly reclassified gains.',
    risk: 'Existing tax preparers may update the cutoff within current fees.',
    test: 'Measure paid pilot conversion and review time per carry holder at funds with newly affected exits.',
  },
];
