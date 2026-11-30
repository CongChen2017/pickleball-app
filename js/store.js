/* 约球 · 匹克球 —— 数据层
 * 全部存在 localStorage（key: pb-yueqiu-v1），可在设置里导出 / 导入 JSON 备份。
 */
PB.store = (function () {
  'use strict';

  const L = PB.logic;
  const KEY = 'pb-yueqiu-v1';

  let state = load();

  /* ---------- 读写 ---------- */
  function blank() {
    return { version: 1, players: [], events: [], updatedAt: null };
  }

  function normMatch(m) {
    const scoreA = m && m.scoreA != null ? Number(m.scoreA) : null;
    const scoreB = m && m.scoreB != null ? Number(m.scoreB) : null;
    return {
      id: (m && m.id) || L.uid('m'),
      round: Number(m && m.round) || 1,
      teamA: Array.isArray(m && m.teamA) ? m.teamA.slice() : [],
      teamB: Array.isArray(m && m.teamB) ? m.teamB.slice() : [],
      scoreA: isFinite(scoreA) ? scoreA : null,
      scoreB: isFinite(scoreB) ? scoreB : null,
      done: !!(m && m.done),
      finishedAt: (m && m.finishedAt) || null
    };
  }

  function normEvent(e) {
    e = e || {};
    return {
      id: e.id || L.uid('e'),
      title: String(e.title || '匹克球约球'),
      date: e.date || L.todayISO(),
      time: String(e.time || ''),
      venue: String(e.venue || ''),
      format: e.format === 'singles' ? 'singles' : 'doubles',
      scoring: {
        mode: e.scoring && e.scoring.mode === 'rally' ? 'rally' : 'sideout',
        target: Number(e.scoring && e.scoring.target) || 11,
        winBy: Number(e.scoring && e.scoring.winBy) || 2
      },
      players: Array.isArray(e.players) ? e.players.slice() : [],
      matches: Array.isArray(e.matches) ? e.matches.map(normMatch) : [],
      notes: String(e.notes || ''),
      createdAt: e.createdAt || new Date().toISOString()
    };
  }

  function normalize(data) {
    const out = blank();
    if (!data || typeof data !== 'object') return out;
    out.players = Array.isArray(data.players)
      ? data.players.filter(function (p) { return p && p.id && p.name; }).map(function (p) {
        return {
          id: p.id,
          name: String(p.name),
          level: Number(p.level) || 0,
          note: String(p.note || ''),
          createdAt: p.createdAt || new Date().toISOString()
        };
      })
      : [];
    out.events = Array.isArray(data.events) ? data.events.filter(Boolean).map(normEvent) : [];
    out.updatedAt = data.updatedAt || null;
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? normalize(JSON.parse(raw)) : blank();
    } catch (err) {
      console.warn('[store] 读取失败，使用空数据', err);
      return blank();
    }
  }

  function persist() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn('[store] 保存失败', err);
      return false;
    }
  }

  /* ---------- 球员 ---------- */
  function players() { return state.players.slice(); }

  function getPlayer(id) {
    return state.players.filter(function (p) { return p.id === id; })[0] || null;
  }

  function nameOf(id) {
    const p = getPlayer(id);
    return p ? p.name : '已删除球员';
  }

  function savePlayer(data) {
    data = data || {};
    const name = String(data.name || '').trim();
    if (!name) return { ok: false, error: '请填写名字' };
    const level = Number(data.level);
    if (data.id) {
      const p = getPlayer(data.id);
      if (!p) return { ok: false, error: '找不到这个球友' };
      p.name = name;
      p.level = isFinite(level) ? level : p.level;
      p.note = String(data.note || '');
      persist();
      return { ok: true, player: p };
    }
    const player = {
      id: L.uid('p'),
      name: name,
      level: isFinite(level) && level > 0 ? level : 3.0,
      note: String(data.note || ''),
      createdAt: new Date().toISOString()
    };
    state.players.push(player);
    persist();
    return { ok: true, player: player };
  }

  function deletePlayer(id) {
    state.players = state.players.filter(function (p) { return p.id !== id; });
    state.events.forEach(function (ev) {
      ev.players = ev.players.filter(function (x) { return x !== id; });
    });
    persist();
  }

  /* ---------- 活动 ---------- */
  function events() { return state.events.slice(); }

  function getEvent(id) {
    return state.events.filter(function (e) { return e.id === id; })[0] || null;
  }

  function saveEvent(data) {
    data = data || {};
    let ev;
    if (data.id) {
      ev = getEvent(data.id);
      if (!ev) return { ok: false, error: '找不到这场活动' };
      Object.assign(ev, normEvent(Object.assign({}, ev, data, { id: ev.id })));
    } else {
      ev = normEvent(data);
      if (!ev.id) ev.id = L.uid('e');
      state.events.push(ev);
    }
    persist();
    return { ok: true, event: ev };
  }

  function deleteEvent(id) {
    state.events = state.events.filter(function (e) { return e.id !== id; });
    persist();
  }

  /* ---------- 备份 ---------- */
  function exportJSON() {
    return JSON.stringify({
      app: '约球',
      schema: 1,
      exportedAt: new Date().toISOString(),
      players: state.players,
      events: state.events
    }, null, 2);
  }

  function importJSON(text) {
    let data;
    try {
      data = typeof text === 'string' ? JSON.parse(text) : text;
    } catch (err) {
      return { ok: false, error: '文件不是有效的 JSON' };
    }
    if (!data || !Array.isArray(data.players) || !Array.isArray(data.events)) {
      return { ok: false, error: '备份格式不对（缺少 players / events）' };
    }
    state = normalize(data);
    persist();
    return { ok: true, players: state.players.length, events: state.events.length };
  }

  function clearAll() {
    state = blank();
    persist();
  }

  /* ---------- 示例数据 ---------- */
  function nextSaturday() {
    const d = new Date();
    const diff = (6 - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function seedSample() {
    if (state.players.length || state.events.length) return false;
    const names = [
      ['阿康', 3.5], ['小周', 3.0], ['大鱼', 4.0], ['阿May', 2.5], ['老陈', 3.5], ['Leo', 3.0]
    ];
    names.forEach(function (item) {
      state.players.push({
        id: L.uid('p'),
        name: item[0],
        level: item[1],
        note: '',
        createdAt: new Date().toISOString()
      });
    });
    const ev = normEvent({
      title: '周六下午场',
      date: L.iso(nextSaturday()),
      time: '15:00',
      venue: '印城社区球场 3 号场',
      format: 'doubles',
      scoring: { mode: 'sideout', target: 11, winBy: 2 },
      players: state.players.map(function (p) { return p.id; })
    });
    const gen = L.generateMatches(state.players, 'doubles');
    if (gen.ok) {
      ev.matches = gen.matches;
      if (ev.matches[0]) {
        ev.matches[0].scoreA = 11; ev.matches[0].scoreB = 7;
        ev.matches[0].done = true; ev.matches[0].finishedAt = new Date().toISOString();
      }
      if (ev.matches[1]) {
        ev.matches[1].scoreA = 9; ev.matches[1].scoreB = 11;
        ev.matches[1].done = true; ev.matches[1].finishedAt = new Date().toISOString();
      }
    }
    state.events.push(ev);
    persist();
    return true;
  }

  return {
    KEY: KEY,
    getState: function () { return state; },
    players: players,
    getPlayer: getPlayer,
    nameOf: nameOf,
    savePlayer: savePlayer,
    deletePlayer: deletePlayer,
    events: events,
    getEvent: getEvent,
    saveEvent: saveEvent,
    deleteEvent: deleteEvent,
    exportJSON: exportJSON,
    importJSON: importJSON,
    clearAll: clearAll,
    seedSample: seedSample,
    persist: persist
  };
})();
