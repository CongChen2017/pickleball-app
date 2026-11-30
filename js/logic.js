/* 约球 · 匹克球 —— 纯逻辑层
 * 配对、循环赛编排、发球得分计分、战绩统计。不碰 DOM，test.html 直接调用。
 */
window.PB = window.PB || {};

PB.logic = (function () {
  'use strict';

  const VERSION = 1;
  const LEVELS = [2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5];

  let seq = 0;
  function uid(prefix) {
    seq = (seq + 1) % 1296;
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + seq.toString(36) + Math.random().toString(36).slice(2, 5);
  }

  function levelOf(p) {
    const n = Number(p && p.level);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function sortByLevel(players) {
    return players.slice().sort(function (a, b) {
      return (levelOf(b) - levelOf(a)) || String(a.name || '').localeCompare(String(b.name || ''), 'zh');
    });
  }

  /* ---------- 日期 ---------- */
  function iso(date) {
    const d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function todayISO() { return iso(new Date()); }
  function parseDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? null : d;
  }

  /* ---------- 配对：强带弱，尽量让两队实力接近 ---------- */
  function pairTeams(players) {
    if (!players || players.length < 2 || players.length % 2 !== 0) return null;
    const sorted = sortByLevel(players);
    const teams = [];
    for (let i = 0, j = sorted.length - 1; i < j; i++, j--) teams.push([sorted[i], sorted[j]]);
    return teams;
  }

  /* ---------- 循环赛轮转（圆桌法） ---------- */
  function roundRobinRounds(n) {
    if (n < 2) return [];
    const ids = [];
    for (let i = 0; i < n; i++) ids.push(i);
    if (ids.length % 2) ids.push(-1); // 奇数补轮空
    const m = ids.length;
    const rounds = [];
    for (let r = 0; r < m - 1; r++) {
      const pairs = [];
      for (let i = 0; i < m / 2; i++) {
        const a = ids[i], b = ids[m - 1 - i];
        if (a !== -1 && b !== -1) pairs.push([a, b]);
      }
      rounds.push(pairs);
      ids.splice(1, 0, ids.pop()); // 固定第一个，其余顺时针转
    }
    return rounds;
  }

  /**
   * 生成对阵。
   * @param {Array} players [{id,name,level}]
   * @param {'singles'|'doubles'} format
   * @returns {{ok:boolean, matches?:Array, error?:string}}
   */
  function generateMatches(players, format) {
    const list = players || [];
    const min = format === 'singles' ? 2 : 4;
    if (list.length < min) {
      return {
        ok: false,
        error: format === 'singles' ? '单打至少需要 2 位球员' : '双打至少需要 4 位球员'
      };
    }
    let units;
    if (format === 'singles') {
      units = list.map(function (p) { return [p.id]; });
    } else {
      if (list.length % 2 !== 0) return { ok: false, error: '双打需要偶数位球员，请再选一位，或让一人轮空' };
      const teams = pairTeams(list);
      units = teams.map(function (t) { return t.map(function (p) { return p.id; }); });
    }
    const rounds = roundRobinRounds(units.length);
    const matches = [];
    rounds.forEach(function (round, ri) {
      round.forEach(function (pair) {
        const a = pair[0], b = pair[1];
        matches.push({
          id: uid('m'),
          round: ri + 1,
          teamA: units[a].slice(),
          teamB: units[b].slice(),
          scoreA: null,
          scoreB: null,
          done: false,
          finishedAt: null
        });
      });
    });
    return { ok: true, matches: matches, teams: units };
  }

  /* ---------- 计分 ---------- */
  function scoreConfig(event) {
    const s = (event && event.scoring) || {};
    return {
      mode: s.mode === 'rally' ? 'rally' : 'sideout',
      target: Number(s.target) || 11,
      winBy: Number(s.winBy) || 2
    };
  }

  function isWin(score, other, target, winBy) {
    return score >= target && score - other >= winBy;
  }

  function createScoreState(cfg, firstServer) {
    return { a: 0, b: 0, server: firstServer === 'B' ? 'B' : 'A', history: [], winner: null, target: cfg ? cfg.target : 11 };
  }

  /**
   * 记录一球：side 表示赢下这一球的一方。
   * 传统规则下，只有发球方赢球才加分，否则换发球（不加分）。
   */
  function applyRally(state, side, cfg) {
    const next = {
      a: state.a,
      b: state.b,
      server: state.server,
      history: state.history.concat([{ a: state.a, b: state.b, server: state.server }]),
      winner: null,
      target: state.target
    };
    const key = side === 'B' ? 'b' : 'a';
    if (cfg.mode === 'rally') {
      next[key] += 1;
    } else if (state.server === side) {
      next[key] += 1;
    } else {
      next.server = side;
    }
    if (isWin(next.a, next.b, cfg.target, cfg.winBy)) next.winner = 'A';
    else if (isWin(next.b, next.a, cfg.target, cfg.winBy)) next.winner = 'B';
    return next;
  }

  function undoRally(state) {
    if (!state.history.length) return state;
    const prev = state.history[state.history.length - 1];
    return {
      a: prev.a,
      b: prev.b,
      server: prev.server,
      history: state.history.slice(0, -1),
      winner: null,
      target: state.target
    };
  }

  function setServer(state, side) {
    if (state.history.length) return state;
    return { a: state.a, b: state.b, server: side === 'B' ? 'B' : 'A', history: [], winner: null, target: state.target };
  }

  function matchWinner(match) {
    if (!match || !match.done || match.scoreA == null || match.scoreB == null) return null;
    if (match.scoreA === match.scoreB) return null;
    return match.scoreA > match.scoreB ? 'A' : 'B';
  }

  /* ---------- 统计 ---------- */
  function emptyRow(pid) {
    return { pid: pid, w: 0, l: 0, pf: 0, pa: 0 };
  }

  function applyMatch(rows, match) {
    if (!match || !match.done || match.scoreA == null || match.scoreB == null) return;
    if (match.scoreA === match.scoreB) return;
    const winA = match.scoreA > match.scoreB;
    const A = match.teamA || [], B = match.teamB || [];
    A.concat(B).forEach(function (pid) {
      if (!rows.has(pid)) rows.set(pid, emptyRow(pid));
    });
    A.forEach(function (pid) {
      const r = rows.get(pid);
      r.pf += match.scoreA;
      r.pa += match.scoreB;
      if (winA) r.w += 1; else r.l += 1;
    });
    B.forEach(function (pid) {
      const r = rows.get(pid);
      r.pf += match.scoreB;
      r.pa += match.scoreA;
      if (winA) r.l += 1; else r.w += 1;
    });
  }

  function rank(rows) {
    return rows.sort(function (a, b) {
      const ar = a.w + a.l ? a.w / (a.w + a.l) : 0;
      const br = b.w + b.l ? b.w / (b.w + b.l) : 0;
      return (br - ar) || (b.w - a.w) || ((b.pf - b.pa) - (a.pf - a.pa));
    });
  }

  /** 一场活动内部的个人战绩 */
  function eventStandings(event) {
    const rows = new Map();
    (event.players || []).forEach(function (pid) { rows.set(pid, emptyRow(pid)); });
    (event.matches || []).forEach(function (m) { applyMatch(rows, m); });
    return rank(Array.from(rows.values()));
  }

  /** 跨活动的总战绩 */
  function globalStats(events) {
    const rows = new Map();
    (events || []).forEach(function (ev) {
      (ev.matches || []).forEach(function (m) { applyMatch(rows, m); });
    });
    return rank(Array.from(rows.values()));
  }

  return {
    VERSION: VERSION,
    LEVELS: LEVELS,
    uid: uid,
    levelOf: levelOf,
    sortByLevel: sortByLevel,
    iso: iso,
    todayISO: todayISO,
    parseDate: parseDate,
    pairTeams: pairTeams,
    roundRobinRounds: roundRobinRounds,
    generateMatches: generateMatches,
    scoreConfig: scoreConfig,
    isWin: isWin,
    createScoreState: createScoreState,
    applyRally: applyRally,
    undoRally: undoRally,
    setServer: setServer,
    matchWinner: matchWinner,
    eventStandings: eventStandings,
    globalStats: globalStats
  };
})();
