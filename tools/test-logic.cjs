/* Node 下跑纯逻辑测试：node tools/test-logic.cjs */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
global.window = globalThis;
const src = fs.readFileSync(path.join(root, 'js', 'logic.js'), 'utf8');
// eslint-disable-next-line no-eval
eval(src);
const L = global.PB && global.PB.logic;

let pass = 0, fail = 0;
const lines = [];
function ok(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; lines.push('FAIL  ' + name + (extra ? '  :: ' + extra : '')); }
}
if (!L) { console.log('FAIL  无法加载 logic.js'); process.exit(1); }

const r4 = L.roundRobinRounds(4);
ok('rr4 rounds', r4.length === 3);
ok('rr4 per round', r4.every(r => r.length === 2));
const all4 = new Set();
r4.forEach(r => r.forEach(p => all4.add(p.slice().sort().join('+'))));
ok('rr4 unique', all4.size === 6, [...all4].join(','));

const r5 = L.roundRobinRounds(5);
const all5 = new Set();
r5.forEach(r => r.forEach(p => all5.add(p.slice().sort().join('+'))));
ok('rr5 unique', all5.size === 10, all5.size + '');
ok('rr5 rounds', r5.length === 5);

const ps = [
  { id: 'a', name: 'A', level: 4.0 }, { id: 'b', name: 'B', level: 3.5 },
  { id: 'c', name: 'C', level: 3.5 }, { id: 'd', name: 'D', level: 3.0 },
  { id: 'e', name: 'E', level: 3.0 }, { id: 'f', name: 'F', level: 2.5 }
];
const teams = L.pairTeams(ps);
ok('pairTeams 3 teams', teams && teams.length === 3);
const sums = teams.map(t => t[0].level + t[1].level);
ok('pairTeams balanced', new Set(sums).size === 1, sums.join(','));
ok('pairTeams odd null', L.pairTeams(ps.slice(0, 5)) === null);

const eight = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'].map((id, i) => ({ id, name: id, level: 3.5 - i * 0.1 }));
const g8 = L.generateMatches(eight, 'doubles');
ok('doubles 8 ok', g8.ok === true);
ok('doubles 8 six matches', g8.ok && g8.matches.length === 6, g8.ok && g8.matches.length);
const pairs = new Set();
(g8.matches || []).forEach(m => {
  const a = m.teamA.slice().sort().join('+');
  const b = m.teamB.slice().sort().join('+');
  pairs.add([a, b].sort().join('|'));
});
ok('doubles 8 unique', pairs.size === 6, pairs.size + '');
const perTeam = {};
(g8.matches || []).forEach(m => {
  [m.teamA.join('+'), m.teamB.join('+')].forEach(k => { perTeam[k] = (perTeam[k] || 0) + 1; });
});
ok('doubles 8 each team 3', Object.values(perTeam).every(n => n === 3), JSON.stringify(perTeam));

const g7 = L.generateMatches(eight.slice(0, 7), 'doubles');
ok('doubles 7 error', g7.ok === false && /偶数/.test(g7.error), g7.error);

const g2 = L.generateMatches(eight.slice(0, 2), 'doubles');
ok('doubles 2 players error', g2.ok === false && /至少需要 4/.test(g2.error), g2.error);

const gOnlyOne = L.generateMatches(eight.slice(0, 1), 'singles');
ok('singles 1 player error', gOnlyOne.ok === false && /至少需要 2/.test(gOnlyOne.error), gOnlyOne.error);

const gs = L.generateMatches(eight.slice(0, 5), 'singles');
ok('singles 5 ten matches', gs.ok && gs.matches.length === 10, gs.ok && gs.matches.length);
ok('singles 5 two per round', gs.ok && gs.matches.filter(m => m.round === 1).length === 2);

ok('isWin 11:9', L.isWin(11, 9, 11, 2) === true);
ok('isWin 11:10', L.isWin(11, 10, 11, 2) === false);
ok('isWin 12:10', L.isWin(12, 10, 11, 2) === true);
ok('isWin 10:0', L.isWin(10, 0, 11, 2) === false);

const cfg = { mode: 'sideout', target: 11, winBy: 2 };
let st = L.createScoreState(cfg, 'A');
st = L.applyRally(st, 'A', cfg);
ok('sideout serve scores', st.a === 1 && st.b === 0 && st.server === 'A', JSON.stringify(st));
st = L.applyRally(st, 'B', cfg);
ok('sideout receiver wins no point', st.a === 1 && st.b === 0 && st.server === 'B', JSON.stringify(st));
st = L.applyRally(st, 'B', cfg);
ok('sideout new server scores', st.a === 1 && st.b === 1, JSON.stringify(st));
st = L.undoRally(st);
ok('undo', st.a === 1 && st.b === 0 && st.server === 'B', JSON.stringify(st));
st = L.undoRally(L.undoRally(st));
ok('undo to start', st.a === 0 && st.b === 0 && st.server === 'A' && st.history.length === 0);

const cfg2 = { mode: 'rally', target: 11, winBy: 2 };
let s2 = L.applyRally(L.createScoreState(cfg2, 'A'), 'B', cfg2);
ok('rally mode scores', s2.a === 0 && s2.b === 1, JSON.stringify(s2));

let s3 = L.createScoreState(cfg2, 'A');
for (let i = 0; i < 11; i++) s3 = L.applyRally(s3, 'A', cfg2);
ok('11:0 winner A', s3.winner === 'A', JSON.stringify(s3));

let s4 = L.createScoreState(cfg2, 'A');
for (let i = 0; i < 10; i++) {
  s4 = L.applyRally(s4, 'A', cfg2);
  s4 = L.applyRally(s4, 'B', cfg2);
}
ok('10:10 no winner', s4.winner === null, JSON.stringify(s4));
s4 = L.applyRally(s4, 'A', cfg2);
ok('11:10 no winner', s4.winner === null, JSON.stringify(s4));
s4 = L.applyRally(s4, 'A', cfg2);
ok('12:10 winner A', s4.winner === 'A', JSON.stringify(s4));

const ev = {
  players: ['p1', 'p2', 'p3', 'p4'],
  matches: [
    { teamA: ['p1', 'p2'], teamB: ['p3', 'p4'], scoreA: 11, scoreB: 5, done: true },
    { teamA: ['p1', 'p3'], teamB: ['p2', 'p4'], scoreA: 9, scoreB: 11, done: true },
    { teamA: ['p1', 'p4'], teamB: ['p2', 'p3'], scoreA: 0, scoreB: 0, done: false }
  ]
};
const byPid = {};
L.eventStandings(ev).forEach(r => { byPid[r.pid] = r; });
ok('stats p1 1-1', byPid.p1.w === 1 && byPid.p1.l === 1, JSON.stringify(byPid.p1));
ok('stats p2 2-0', byPid.p2.w === 2 && byPid.p2.l === 0, JSON.stringify(byPid.p2));
ok('stats points', byPid.p1.pf === 20 && byPid.p1.pa === 16, JSON.stringify(byPid.p1));
ok('stats ignores pending', byPid.p4.w + byPid.p4.l === 2, JSON.stringify(byPid.p4));

const g1 = L.globalStats([ev, ev]).find(r => r.pid === 'p1');
ok('global stats sum', g1 && g1.w === 2 && g1.l === 2, JSON.stringify(g1));

ok('parseDate', L.parseDate('2026-12-05').getDate() === 5);
ok('parseDate invalid', L.parseDate('abc') === null);
ok('todayISO', /^\d{4}-\d{2}-\d{2}$/.test(L.todayISO()), L.todayISO());

console.log((pass + fail) + ' checks, ' + pass + ' passed, ' + fail + ' failed');
if (lines.length) console.log(lines.join('\n'));
process.exit(fail ? 1 : 0);
