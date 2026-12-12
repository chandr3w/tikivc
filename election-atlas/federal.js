'use strict';

window.atlasFederal = (() => {
  const electoral = {
    AL:9, AK:3, AZ:11, AR:6, CA:54, CO:10, CT:7, DE:3, DC:3, FL:30, GA:16,
    HI:4, ID:4, IL:19, IN:11, IA:6, KS:6, KY:8, LA:8, ME:2, ME1:1, ME2:1,
    MD:10, MA:11, MI:15, MN:10, MS:6, MO:10, MT:4, NE:2, NE1:1, NE2:1, NE3:1,
    NV:6, NH:4, NJ:14, NM:5, NY:28, NC:16, ND:3, OH:17, OK:7, OR:8, PA:19,
    RI:4, SC:9, SD:3, TN:11, TX:40, UT:6, VT:3, VA:13, WA:12, WV:4, WI:10, WY:3
  };
  const dElectors = new Set('CA CO CT DE DC HI IL ME ME1 MD MA MN NE2 NH NJ NM NY OR RI VT VA WA'.split(' '));
  const dSeats = new Set('AZ CA CO CT GA HI IL MD NV NH NY OH OR PA VT WA'.split(' '));
  const rSeats = 'AL AK AR FL ID IN IA KS KY LA MO NC ND OK SC SD TN UT WI'.split(' ');
  const races = {
    ev: Object.keys(electoral),
    sen: [...dSeats, ...rSeats].sort()
  };
  const cases = {
    bear: { title: 'Bear', senate: ['AZ','GA','NH','NV','OH','PA'], house: 214 },
    base: { title: 'Base', senate: ['GA','OH'], house: 235 },
    bull: { title: 'Bull', senate: ['IA','NC','WI'], house: 265 }
  };
  const partyNames = { D:'Democratic', R:'Republican', '?':'Unresolved' };
  const flipped = (model, type, code) => model[type].has(code);
  function winner(model, type, code) {
    const baseline = type === 'ev' ? dElectors : dSeats;
    return baseline.has(code) !== flipped(model,type,code) ? 'D' : 'R';
  }
  function preset(id) {
    const path = window.ATLAS_INSIGHTS.scenarios.find(row => row.id === id);
    return {id, ev:new Set(path.gains.split(' ')), sen:new Set(cases[id].senate), house:cases[id].house};
  }
  const sorted = set => [...set].sort().join('.');
  const encode = model => [model.id, sorted(model.ev), sorted(model.sen), model.house].join('~');
  function decode(value) {
    const [id, ev, sen, house] = value.split('~');
    if (!Object.hasOwn(cases,id) || !/^\d{1,3}$/.test(house) || Number(house)>435) return null;
    const model = { id, house:Number(house) };
    for (const [type, codes] of Object.entries({ev,sen})) {
      model[type] = new Set(codes ? codes.split('.') : []);
      if ([...model[type]].some(code => !races[type].includes(code))) return null;
    }
    return model;
  }
  function label(model) {
    return cases[model.id].title + (encode(model) === encode(preset(model.id)) ? '' : ' + edits');
  }
  function compute(model, topic) {
    const ev = races.ev.reduce((n,code) => n + (winner(model,'ev',code) === 'D' ? electoral[code] : 0),0);
    const senate = 40 + races.sen.filter(code => winner(model,'sen',code) === 'D').length;
    return government(ev, senate, model.house, topic);
  }
  function government(ev, senate, house, topic) {
    const president = ev === 269 ? '?' : ev >= 270 ? 'D' : 'R';
    const senateParty = senate === 50 ? president : senate > 50 ? 'D' : 'R';
    const houseParty = house >= 218 ? 'D' : 'R';
    const control = president === '?' ? 'Contingent election' :
      president === houseParty && president === senateParty ? partyNames[president]+' trifecta' : 'Divided government';
    return {ev, senate, house, president, senateParty, houseParty, control, topic};
  }
  return { electoral, races, cases, partyNames, flipped, winner, preset, encode, decode, label, compute, government };
})();
