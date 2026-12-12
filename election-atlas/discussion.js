(() => {
  'use strict';

  const procedure = {
    electoral: ['National Archives on contingent elections', 'https://www.archives.gov/electoral-college/faq'],
    cloture: ['Senate cloture rules', 'https://www.rules.senate.gov/rules-of-the-senate'],
    tie: ['Senate voting and tie breaks', 'https://www.senate.gov/about/powers-procedures/voting.htm'],
    budget: ['Senate reconciliation constraints', 'https://www.budget.senate.gov/chairman/budget-points-of-order/']
  };

  // Senate and House counts are Democratic-aligned seats. The majority-party
  // fields describe control, which can differ from seat count at a Senate tie.
  function governingPath(result) {
    const { ev, house, senate, president, houseParty, senateParty } = result;
    if (ev === 269 || president === '?') {
      return {
        headline: 'A 269–269 Electoral College tie leaves the presidency open. The House votes by state delegation and the Senate chooses the vice president. The national House seat count cannot resolve the tie.',
        sources: [procedure.electoral],
        unified: false,
        majority: false,
        cloture: false
      };
    }
    const unified = houseParty === president && senateParty === president;
    const senateSeats = president === 'D' ? senate : 100 - senate;
    const houseSeats = president === 'D' ? house : 435 - house;
    const tie = senate === 50;
    const majority = senateSeats > 50 || (tie && senateParty === president);
    const cloture = senateSeats >= 60;
    const headline = unified
      ? 'The White House and both chambers align, with ' + houseSeats + ' House seats for the president’s party.'
      : 'Control is split. A bill needs a coalition that can carry both chambers and, on the ordinary path, secure the president’s signature.';
    const senateLine = tie
      ? 'At 50–50, the vice president can break a tie on passage. A tie-breaking vote cannot supply the 60 votes normally needed for cloture.'
      : cloture
        ? 'With ' + senateSeats + ' aligned senators, a cohesive caucus can reach the usual 60-vote cloture threshold.'
        : majority
          ? 'With ' + senateSeats + ' aligned senators, the caucus is ' + (60 - senateSeats) + ' votes short of usual cloture if the bill faces a filibuster.'
          : 'The president’s party holds ' + senateSeats + ' Senate seats, so it needs votes across the aisle even for simple-majority passage.';
    return { headline: headline + ' ' + senateLine, sources: [tie ? procedure.tie : procedure.cloture], unified, majority, cloture };
  }

  function ai(path) {
    return [
      ['2027–28', 'A seller of hiring or lending tools has a near-term deadline: Colorado’s covered automated-decision requirements start January 1, 2027. The adopted implementing rules take effect January 14. The federal executive order directs challenges and proposes legislation, so track the legal outcome for each requirement.',
        [['Colorado policy record', './#co-admt'], ['Enacted Colorado law', 'https://www.leg.colorado.gov/bills/SB26-189'], ['Colorado rulemaking docket', 'https://www.coloradosos.gov/CCR/eDocketDetails.do?trackingNum=2026-00360'], ['Federal executive order', 'https://www.whitehouse.gov/wp-content/uploads/2025/12/eo-14365.pdf']]],
      ['From January 2029', path.headline + (path.unified && path.cloture
        ? ' A federal standard has a clearer route to a vote. Its effect at the state level turns on the bill’s preemption language and exceptions.'
        : ' A narrower standard with explicit state carve-outs may have a better path than broad preemption.'), path.sources],
      ['Counterargument', 'A common federal reporting standard could lower duplicate compliance costs. It could also add a federal filing while preserving separate state notification and enforcement duties, especially in consequential decisions and frontier-model safety.',
        [['California automated-decision rules', './#ca-admt'], ['New York frontier-model rules', './#ny-raise']]],
      ['What would change this view', 'An enacted federal provision expressly displacing a covered state duty, or a court order blocking enforcement of that duty, changes the compliance analysis for the affected product. Check scope, effective date and any stay.',
        [['Federal executive order and its proposed legislative scope', 'https://www.whitehouse.gov/wp-content/uploads/2025/12/eo-14365.pdf']]]
    ];
  }

  function power(path) {
    return [
      ['2027–28', 'Model site timing against utility capacity and local approvals. Georgia Power’s large-load agreements can impose costs during ramp-up. In Grove City, Ohio, covered projects can require a citywide vote; the city said its Law Director was reviewing constitutional implications after the election.',
        [['Georgia large-load contracts', './#ga-large-load'], ['Georgia PSC contract filing', 'https://psc.ga.gov/search/facts-document/?documentId=229383'], ['Grove City charter change', './#oh-grove-city']]],
      ['From January 2029', path.headline + (path.unified && path.majority
        ? ' Eligible grid or generation incentives could move in a budget bill, subject to reconciliation rules. A federal subsidy leaves utility delivery and local review on their own timetables.'
        : ' A bipartisan reliability or transmission package could advance. Project teams still need their utility’s terms and any applicable local approvals.'),
        path.unified && path.majority ? [...path.sources, procedure.budget] : path.sources],
      ['Counterargument', 'Federal support can make an otherwise uneconomic project financeable. But a minimum power bill can start while racks are still being filled, and the unsettled implementation of Grove City’s voter-approved measure can affect when covered projects proceed.',
        [['Georgia large-load contracts', './#ga-large-load'], ['Grove City project thresholds', 'https://www.grovecityohio.gov/750/Issue-28-Community-Consent-Amendment-Inf']]],
      ['What would change this view', 'Update the schedule when the utility commits in writing to capacity and an energization date and the site clears its required approvals. Update the economics if an approved contract or binding award changes the fixed costs.',
        [['Georgia PSC contract filing', 'https://psc.ga.gov/search/facts-document/?documentId=229383']]]
    ];
  }

  function funding(path) {
    return [
      ['2027–28', 'Budget federal revenue against funded opportunities and actual awards. A federal agency normally needs available funds to obligate a contract. State and local buyers can run on separate schedules; Texas DIR now lists vendor requirements and an application for its public-sector AI sandbox.',
        [['Federal acquisition funding rule', 'https://www.acquisition.gov/far/32.702'], ['Federal grant lifecycle', 'https://www.grants.gov/learn-grants/grants-101/the-grant-lifecycle'], ['Texas AI and public-sector sales', './#tx-traiga']]],
      ['From January 2029', path.headline + (path.unified && path.majority
        ? ' A unified government can pursue eligible fiscal measures through reconciliation. Agency solicitations and award timing still depend on the enacted terms and funding.'
        : ' Funding changes may move through negotiated appropriations. Agencies can still redirect priorities within existing statutory and funding authority.'),
        path.unified && path.majority ? [...path.sources, procedure.budget] : path.sources],
      ['Counterargument', 'A divided government can sustain specific bipartisan programs, and an administration can change the terms or focus of some competitions within existing authority. A vendor serving a publicly funded plant may depend more on its customer’s capital schedule than on Washington.',
        [['Ohio One construction and supplier timing', './#oh-ohio-one'], ['GAO appropriations law', 'https://www.gao.gov/legal/appropriations-law/resources']]],
      ['What would change this view', 'Treat an appropriation and a posted solicitation or grant notice as evidence of a pipeline. Revise the revenue case when a funded contract, task order or notice of award names the recipient and confirms the amount and period of performance.',
        [['Federal acquisition funding rule', 'https://www.acquisition.gov/far/32.702'], ['Federal grant lifecycle', 'https://www.grants.gov/learn-grants/grants-101/the-grant-lifecycle']]]
    ];
  }

  const lenses = { ai, power, funding };

  window.renderDiscussion = function renderDiscussion(result, root) {
    const renderLens = Object.hasOwn(lenses, result.topic) ? lenses[result.topic] : ai;
    const articles = renderLens(governingPath(result)).map(([label, copy, sources]) => {
      const article = document.createElement('article');
      const heading = document.createElement('h3');
      const paragraph = document.createElement('p');
      heading.textContent = label;
      paragraph.textContent = copy;
      for (const [name, url] of sources) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = name;
        paragraph.append(' ', link, '.');
      }
      article.append(heading, paragraph);
      return article;
    });
    root.replaceChildren(...articles);
  };
})();
