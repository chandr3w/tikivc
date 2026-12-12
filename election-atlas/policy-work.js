'use strict';

// These three designs are scenarios. The sources describe the precedents only.
window.policyPaths.push(
  {
    id:'wage-insurance', name:'Wage insurance', layer:'labor', route:'budget', calc:'insurance',
    sector:'Payroll, benefits and workforce training',
    baseline:'A federal trade adjustment statute used half the earnings gap as a benefit formula for certain older workers. That precedent concerned trade displacement. The scenario here covers a separate population.',
    action:'Pay workers who document AI displacement 50% of their real hourly wage cut on hours worked at the new job. Cap benefits at $10,000 per person for one year. Exclude lost hours.',
    d:'A Democratic majority could offer the benefit across industries, with payroll records proving the wage change.',
    r:'A Republican majority could restrict payments to workers completing a short credential and cap spending per state.',
    split:'A two-year pilot could tie renewal to sustained earnings gains after the subsidy ends.',
    watch:'Look for rules on proof of displacement, treatment of tips, weekly hours and access to prior payroll records.',
    impact:'Price verification per successful claim. The worker receives the payment. A payroll vendor can earn a fee only if it wins an administration contract.',
    later:'A future majority could close enrollment or reduce the cap. Prior payroll integrations may still be useful for other benefit checks.',
    sources:[['Trade adjustment precedent · 19 USC §2318','https://www.law.cornell.edu/uscode/text/19/2318']],
    example:['Eligible rehires',100,'Annual pay gap at new hours ($)',12000,1000000,'one-year payments to workers',1,'Assume the same real hourly wage loss and schedule for every worker. Apply the 50% rate and $10,000 cap individually.']
  },
  {
    id:'hours-credit', name:'Restored-hours credit', layer:'labor', route:'budget', calc:'restored',
    sector:'Shift scheduling, timekeeping and hourly staffing',
    baseline:'Short-time compensation can provide partial unemployment benefits when employers cut hours to avert layoffs. The proposed credit would instead reward employers for adding hours after rehire.',
    action:'Offer employers $3 per additional weekly hour for displaced workers who want full-time work. Compare payroll with the first four weeks after rehire and cap the credit at 10 extra hours a week for 26 weeks.',
    d:'A Democratic majority could require stable schedules, benefit eligibility and no offsetting cuts to coworkers’ shifts.',
    r:'A Republican majority could narrow the credit to small employers and verify hours through quarterly payroll reports.',
    split:'A pilot in high-unemployment counties could cap total claims and test whether payroll hours rise across each worksite.',
    watch:'Check the baseline window and whether shifting hours between workers disqualifies the employer.',
    impact:'Compare added gross margin per staffed hour with wages and benefits after the credit. A scheduler needs payroll reconciliation to prove the lift.',
    later:'Once the credit expires, check whether extra shifts still cover labor costs. Software renewals depend on sustained scheduling savings.',
    sources:[['Labor Department · short-time compensation','https://www.dol.gov/agencies/eta/employers/downsize']],
    example:['Eligible workers',100,'Weekly hours added per worker',8,40,'employer credit over 26 weeks',1,'Assume each worker keeps the added hours for 26 weeks. Only the first 10 added hours a week qualify. Payroll cost still falls on the employer.']
  },
  {
    id:'first-job', name:'First-job credit', layer:'labor', route:'budget', calc:'percent',
    sector:'Graduate recruiting, apprenticeships and AI support software',
    baseline:'Registered Apprenticeship offers paid work, mentoring, instruction and progressive wages. The scenario borrows the paid training structure and adds its own hiring and retention tests.',
    action:'Give an employer a $5,000 refundable credit for each net new, full-time first job that includes a paid mentor and lasts six months. Require an increase in junior headcount over the prior year.',
    d:'A Democratic majority could require a wage floor, mentor records and publication of six-month retention rates.',
    r:'A Republican majority could limit eligibility to small firms and apprenticeships in trades with persistent vacancies.',
    split:'Congress could cap the number of credits and reserve places for employers partnering with community colleges.',
    watch:'Check how the bill defines a first job, counts prior internships and treats replacement hires. Compare eligible starts with the hiring plan before the credit.',
    impact:'Deduct mentor time and training costs from the credit. Compare cost per resolved support ticket with the cost of automation.',
    later:'Hiring incentives may lapse midway through a cohort. Verify whether credits vest on hire or after the six-month test.',
    sources:[['Registered Apprenticeship · program elements','https://www.apprenticeship.gov/employers/registered-apprenticeship-program']],
    example:['Net new eligible hires',100,'Staying six months (%)',80,100,'expected employer credit',5000,'Multiply retained hires by $5,000. Assume every retained hire meets the mentoring requirement. Deduct training and supervision separately.']
  }
);
