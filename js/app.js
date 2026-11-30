/* 约球 · 匹克球 —— 界面层 */
(function () {
  'use strict';

  const L = PB.logic;
  const store = PB.store;

  const els = {
    topbar: document.getElementById('topbar'),
    view: document.getElementById('view'),
    tabbar: document.getElementById('tabbar'),
    sheetRoot: document.getElementById('sheet-root'),
    toast: document.getElementById('toast')
  };

  const ui = { tab: 'events', eventId: null, score: null, _route: null };
  let pendingConfirm = null;
  let toastTimer = 0;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* ================= 图标 ================= */
  const svg = (inner) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';

  const ICON = {
    back: svg('<path d="M15 4.5 7.5 12 15 19.5"/>'),
    share: svg('<path d="M12 3v11"/><path d="M8.5 6.5 12 3l3.5 3.5"/><path d="M6 11.5v7A2.5 2.5 0 0 0 8.5 21h7a2.5 2.5 0 0 0 2.5-2.5v-7"/>'),
    gear: svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
    calendar: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
    users: svg('<circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c0-3.4 2.8-5.6 6.2-5.6s6.2 2.2 6.2 5.6"/><path d="M16.4 5.2a3.2 3.2 0 0 1 0 5.9"/><path d="M17.5 14.8c2.2.5 3.7 2.2 3.7 5.2"/>'),
    trophy: svg('<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 5H5.2A2.2 2.2 0 0 0 3 7.2v.6A3.2 3.2 0 0 0 6.2 11H8"/><path d="M16 5h2.8A2.2 2.2 0 0 1 21 7.2v.6A3.2 3.2 0 0 1 17.8 11H16"/><path d="M12 13v4"/><path d="M8.5 21h7"/><path d="M10 17h4l.8 4h-5.6l.8-4Z"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    undo: svg('<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H15a4.5 4.5 0 0 1 0 9h-3"/>'),
    chevron: svg('<path d="M9 5l7 7-7 7"/>'),
    pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>'),
    racket: svg('<circle cx="14" cy="10" r="6"/><path d="m10 16-6 6"/><path d="M14 4v12M8 10h12"/>'),
    iphone: svg('<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 5h3"/>'),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/>'),
    download: svg('<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/>'),
    trash: svg('<path d="M4 7h16"/><path d="M9.5 7V5.2A1.7 1.7 0 0 1 11.2 3.5h1.6a1.7 1.7 0 0 1 1.7 1.7V7"/><path d="M6.5 7l.8 11.6a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7"/><path d="M10.3 10.8v6M13.7 10.8v6"/>'),
    sparkle: svg('<path d="m12 3 1.6 4.6L18 9.2l-4.4 1.6L12 15.4l-1.6-4.6L6 9.2l4.4-1.6L12 3Z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z"/>'),
    ball: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#d8f24c"/><circle cx="8.8" cy="9.4" r="1.05" fill="#2c3a0c" opacity=".5"/><circle cx="14.8" cy="8.6" r="1.05" fill="#2c3a0c" opacity=".5"/><circle cx="12" cy="13.2" r="1.05" fill="#2c3a0c" opacity=".5"/><circle cx="8.4" cy="14.8" r="1.05" fill="#2c3a0c" opacity=".5"/><circle cx="15.4" cy="15" r="1.05" fill="#2c3a0c" opacity=".5"/></svg>'
  };

  /* ================= 小工具 ================= */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function lvl(n) {
    const v = Number(n);
    return isFinite(v) && v > 0 ? v.toFixed(1) : '';
  }

  function fmtDate(isoStr) {
    const d = L.parseDate(isoStr);
    if (!d) return '日期待定';
    const md = (d.getMonth() + 1) + '月' + d.getDate() + '日';
    const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return md + ' ' + wd;
  }

  function fmtShort(isoStr) {
    const d = L.parseDate(isoStr);
    return d ? (d.getMonth() + 1) + '/' + d.getDate() : '';
  }

  function teamLabel(ids) {
    return (ids || []).map(function (id) { return store.nameOf(id); }).join(' / ');
  }

  function levelsOf(ids) {
    return (ids || []).map(function (id) {
      const p = store.getPlayer(id);
      return p ? lvl(p.level) : '';
    }).filter(Boolean).join(' · ');
  }

  function avatar(name) {
    return esc(String(name || '?').trim().slice(0, 1));
  }

  function eventStatus(ev) {
    const ms = ev.matches || [];
    const done = ms.filter(function (m) { return m.done; }).length;
    if (ms.length && done === ms.length) return { key: 'done', label: '已结束' };
    if (done > 0) return { key: 'live', label: '进行中' };
    return { key: 'upcoming', label: '待开始' };
  }

  function sortEvents(list) {
    const today = L.todayISO();
    return list.slice().sort(function (a, b) {
      const pa = (a.date || '') < today, pb = (b.date || '') < today;
      if (pa !== pb) return pa ? 1 : -1;
      const key = (a.date || '') + (a.time || '');
      const key2 = (b.date || '') + (b.time || '');
      return pa ? (key2 > key ? 1 : -1) : (key > key2 ? 1 : -1);
    });
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2200);
  }

  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { /* ignore */ }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0;';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        document.execCommand('copy');
        ta.remove();
        return true;
      } catch (err) {
        return false;
      }
    }
  }

  function download(text, filename) {
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ================= 顶栏 / 底栏 ================= */
  function renderTopbar(ev) {
    if (ev) {
      els.topbar.innerHTML =
        '<button class="icon-btn" data-action="back" aria-label="返回">' + ICON.back + '</button>' +
        '<div class="topbar-title">活动详情</div>' +
        '<button class="icon-btn" data-action="share-event" aria-label="分享">' + ICON.share + '</button>';
      return;
    }
    els.topbar.innerHTML =
      '<div class="brand"><span class="brand-mark">' + ICON.ball + '</span>' +
      '<div class="brand-text"><b>约球</b><small>匹克球</small></div></div>' +
      '<button class="icon-btn" data-action="open-settings" aria-label="设置">' + ICON.gear + '</button>';
  }

  const TABS = [
    { id: 'events', label: '活动', icon: ICON.calendar },
    { id: 'players', label: '球友', icon: ICON.users },
    { id: 'stats', label: '战绩', icon: ICON.trophy }
  ];

  function renderTabbar() {
    els.tabbar.innerHTML = '<div class="tabbar-inner">' + TABS.map(function (t) {
      const on = ui.tab === t.id && !ui.eventId;
      return '<button class="tab ' + (on ? 'on' : '') + '" data-action="tab" data-tab="' + t.id + '">' +
        t.icon + '<span>' + t.label + '</span></button>';
    }).join('') + '</div>';
  }

  /* ================= 渲染入口 ================= */
  function render() {
    const ev = ui.eventId ? store.getEvent(ui.eventId) : null;
    if (ui.eventId && !ev) ui.eventId = null;

    renderTopbar(ev);
    els.view.innerHTML = ev ? viewEvent(ev) : (ui.tab === 'players' ? viewPlayers() : ui.tab === 'stats' ? viewStats() : viewEvents());
    renderTabbar();

    const route = ev ? 'e:' + ev.id : 't:' + ui.tab;
    if (route !== ui._route) {
      ui._route = route;
      window.scrollTo(0, 0);
    }
  }

  /* ================= 活动列表 ================= */
  function viewEvents() {
    const events = sortEvents(store.events());
    const showInstall = isIOS && !standalone && !localStorage.getItem('pb-install-dismissed');

    if (!events.length) {
      return '<div class="page-head"><h1>活动</h1></div>' +
        (showInstall ? installTip() : '') +
        '<div class="empty-state">' +
        '<div class="empty-icon">' + ICON.racket + '</div>' +
        '<h2>还没有活动</h2>' +
        '<p>建一场约球，选好球友，<br>一键生成对战表。</p>' +
        '<button class="btn primary block" data-action="new-event">新建活动</button>' +
        '<button class="btn ghost block" data-action="sample">先载入示例数据看看</button>' +
        '</div>';
    }

    return '<div class="page-head"><h1>活动</h1><span class="count">' + events.length + ' 场</span></div>' +
      (showInstall ? installTip() : '') +
      '<div class="stack">' + events.map(eventCard).join('') + '</div>' +
      '<button class="fab" data-action="new-event">' + ICON.plus + '<span>新建活动</span></button>';
  }

  function installTip() {
    return '<div class="install-tip">' +
      '<span class="install-icon">' + ICON.iphone + '</span>' +
      '<div class="install-copy"><b>添加到主屏幕</b><p>Safari 底部点「分享」→「添加到主屏幕」，就能像 App 一样全屏使用。</p></div>' +
      '<button class="icon-btn" data-action="dismiss-install" aria-label="关闭">' + ICON.close + '</button>' +
      '</div>';
  }

  function eventCard(ev) {
    const st = eventStatus(ev);
    const d = L.parseDate(ev.date);
    const count = ev.players.length;
    const done = ev.matches.filter(function (m) { return m.done; }).length;
    const total = ev.matches.length;
    return '<button class="event-card" data-action="open-event" data-id="' + esc(ev.id) + '">' +
      '<span class="date-badge"><b>' + (d ? (d.getMonth() + 1) : '-') + '月</b><i>' + (d ? d.getDate() : '-') + '</i></span>' +
      '<span class="event-main">' +
      '<span class="event-title">' + esc(ev.title) + '</span>' +
      '<span class="event-meta">' + (ev.time ? esc(ev.time) + ' · ' : '') + (ev.venue ? esc(ev.venue) + ' · ' : '') + (ev.format === 'singles' ? '单打' : '双打') + '</span>' +
      '<span class="event-sub">' + count + ' 人' + (total ? ' · ' + done + '/' + total + ' 场' : '') + '</span>' +
      '</span>' +
      '<span class="pill ' + st.key + '">' + st.label + '</span>' +
      '</button>';
  }

  /* ================= 球友 ================= */
  function viewPlayers() {
    const players = store.players().slice().sort(function (a, b) {
      return (Number(b.level) - Number(a.level)) || String(a.name).localeCompare(String(b.name), 'zh');
    });
    const played = {};
    store.events().forEach(function (ev) {
      (ev.matches || []).forEach(function (m) {
        if (!m.done) return;
        (m.teamA || []).concat(m.teamB || []).forEach(function (id) {
          played[id] = (played[id] || 0) + 1;
        });
      });
    });

    if (!players.length) {
      return '<div class="page-head"><h1>球友</h1></div>' +
        '<div class="empty-state"><div class="empty-icon">' + ICON.users + '</div>' +
        '<h2>还没有球友</h2><p>把常一起打球的人加进来，<br>编排对阵时会按水平搭配。</p>' +
        '<button class="btn primary block" data-action="new-player">添加球友</button></div>';
    }

    return '<div class="page-head"><h1>球友</h1><span class="count">' + players.length + ' 人</span></div>' +
      '<div class="stack">' + players.map(function (p) {
        return '<button class="player-row" data-action="edit-player" data-id="' + esc(p.id) + '">' +
          '<span class="avatar">' + avatar(p.name) + '</span>' +
          '<span class="player-main"><b>' + esc(p.name) + '</b>' +
          '<small class="' + (p.note ? '' : 'dim') + '">' +
          (p.note ? esc(p.note) : (played[p.id] ? played[p.id] + ' 场记录' : '还没打过比赛')) + '</small>' +
          '</span>' +
          '<span class="level-tag">' + lvl(p.level) + '</span>' +
          '<span class="chev">' + ICON.chevron + '</span>' +
          '</button>';
      }).join('') + '</div>' +
      '<button class="fab" data-action="new-player">' + ICON.plus + '<span>添加球友</span></button>';
  }

  /* ================= 战绩 ================= */
  function recentResults(limit) {
    const list = [];
    store.events().forEach(function (ev) {
      (ev.matches || []).forEach(function (m) {
        if (!m.done) return;
        const d = L.parseDate(ev.date);
        const ts = m.finishedAt ? Date.parse(m.finishedAt) : (d ? d.getTime() : 0);
        list.push({ ev: ev, m: m, ts: ts || 0 });
      });
    });
    return list.sort(function (a, b) { return b.ts - a.ts; }).slice(0, limit);
  }

  function viewStats() {
    const rows = L.globalStats(store.events());
    const recent = recentResults(8);

    if (!rows.length) {
      return '<div class="page-head"><h1>战绩</h1></div>' +
        '<div class="empty-state"><div class="empty-icon">' + ICON.trophy + '</div>' +
        '<h2>还没有战绩</h2><p>打完第一场比赛并保存比分，<br>这里就会自动累计胜负和胜率。</p>' +
        '<button class="btn primary block" data-action="tab" data-tab="events">去建一场活动</button></div>';
    }

    const leaderboard = rows.map(function (r, i) {
      const total = r.w + r.l;
      const rate = total ? Math.round((r.w / total) * 100) : 0;
      const name = store.nameOf(r.pid);
      return '<div class="rank-row">' +
        '<span class="rank-no ' + (i < 3 ? 'top' : '') + '">' + (i + 1) + '</span>' +
        '<span class="avatar">' + avatar(name) + '</span>' +
        '<span class="rank-main"><b>' + esc(name) + '</b><small>' + total + ' 场 · ' + r.w + ' 胜 ' + r.l + ' 负</small></span>' +
        '<span class="winrate">' + rate + '<i>%</i></span>' +
        '</div>';
    }).join('');

    const recentHtml = recent.map(function (item) {
      const m = item.m;
      const winA = m.scoreA > m.scoreB;
      return '<div class="result-row">' +
        '<span class="result-date">' + fmtShort(item.ev.date) + '</span>' +
        '<span class="result-teams">' +
        '<span class="' + (winA ? 'win' : '') + '">' + esc(teamLabel(m.teamA)) + '</span>' +
        '<b>' + m.scoreA + '<em>:</em>' + m.scoreB + '</b>' +
        '<span class="' + (winA ? '' : 'win') + '">' + esc(teamLabel(m.teamB)) + '</span>' +
        '</span></div>';
    }).join('');

    return '<div class="page-head"><h1>战绩</h1><span class="count">' + rows.length + ' 人</span></div>' +
      '<section class="card"><div class="card-head"><h2>排行榜</h2><span class="muted">按胜率</span></div>' + leaderboard + '</section>' +
      (recent.length ? '<section class="card"><div class="card-head"><h2>最近赛果</h2></div>' + recentHtml + '</section>' : '');
  }

  /* ================= 活动详情 ================= */
  function viewEvent(ev) {
    const players = ev.players.map(function (id) { return store.getPlayer(id); }).filter(Boolean);
    const matches = ev.matches || [];
    const done = matches.filter(function (m) { return m.done; }).length;
    const st = eventStatus(ev);
    const sc = L.scoreConfig(ev);
    const rounds = [];
    matches.forEach(function (m) { if (rounds.indexOf(m.round) < 0) rounds.push(m.round); });
    rounds.sort(function (a, b) { return a - b; });

    const rosterHtml = players.length
      ? '<div class="chips">' + players.map(function (p) {
        return '<span class="chip player"><b>' + esc(p.name) + '</b><i>' + lvl(p.level) + '</i></span>';
      }).join('') + '</div>'
      : '<p class="muted">还没有球员，点右上角「编辑」添加。</p>';

    const matchesHtml = matches.length
      ? rounds.map(function (r) {
        const list = matches.filter(function (m) { return m.round === r; });
        return '<div class="round"><span class="round-title">第 ' + r + ' 轮</span><span class="round-count">' + list.length + ' 场</span></div>' +
          list.map(matchRow).join('');
      }).join('')
      : '<div class="empty-mini">' + ICON.racket + '<p>还没编排对阵</p></div>';

    return '<div class="detail"><div class="hero">' +
      '<div class="hero-top">' +
      '<span class="chip light">' + (ev.format === 'singles' ? '单打' : '双打') + '</span>' +
      '<span class="chip light ghost">' + (sc.mode === 'rally' ? '每球得分' : '发球得分') + ' · ' + sc.target + ' 分</span>' +
      '</div>' +
      '<h1>' + esc(ev.title) + '</h1>' +
      '<div class="hero-meta">' +
      '<span>' + ICON.calendar + ' ' + fmtDate(ev.date) + (ev.time ? ' · ' + esc(ev.time) : '') + '</span>' +
      (ev.venue ? '<span>' + ICON.pin + ' ' + esc(ev.venue) + '</span>' : '') +
      '</div>' +
      '<div class="hero-stats">' +
      '<div><b>' + players.length + '</b><small>球员</small></div>' +
      '<div><b>' + done + '/' + matches.length + '</b><small>已完成</small></div>' +
      '<div><b>' + st.label + '</b><small>状态</small></div>' +
      '</div>' +
      '</div>' +

      '<section class="card"><div class="card-head"><h2>球员</h2>' +
      '<button class="link" data-action="edit-roster">编辑</button></div>' + rosterHtml + '</section>' +

      '<section class="card"><div class="card-head"><h2>对阵</h2>' +
      (matches.length ? '<button class="link" data-action="add-match">加一场</button>' : '') +
      '<button class="link" data-action="edit-event">改设置</button></div>' +
      matchesHtml + '</section>' +

      standingsCard(ev) +

      '<div class="cta-bar">' +
      '<button class="btn ghost" data-action="share-event">' + ICON.share + '分享邀请</button>' +
      '<button class="btn primary" data-action="' + (matches.length ? 'regen' : 'generate') + '">' +
      (matches.length ? '重新编排' : '生成对阵') + '</button>' +
      '</div></div>';
  }

  function matchRow(m) {
    const winA = m.done && m.scoreA > m.scoreB;
    const winB = m.done && m.scoreB > m.scoreA;
    const pending = !m.done;
    return '<button class="match ' + (m.done ? 'done' : '') + '" data-action="score" data-id="' + esc(m.id) + '">' +
      '<span class="team ' + (winB ? 'dim' : '') + '"><b>' + esc(teamLabel(m.teamA)) + '</b><i>' + esc(levelsOf(m.teamA)) + '</i></span>' +
      (pending
        ? '<span class="score pending">开赛</span>'
        : '<span class="score"><b class="' + (winA ? 'win' : '') + '">' + m.scoreA + '</b><em>:</em><b class="' + (winB ? 'win' : '') + '">' + m.scoreB + '</b></span>') +
      '<span class="team right ' + (winA ? 'dim' : '') + '"><b>' + esc(teamLabel(m.teamB)) + '</b><i>' + esc(levelsOf(m.teamB)) + '</i></span>' +
      '</button>';
  }

  function standingsCard(ev) {
    const rows = L.eventStandings(ev).filter(function (r) { return r.w + r.l > 0; });
    if (!rows.length) return '';
    return '<section class="card"><div class="card-head"><h2>本场排名</h2><span class="muted">' + rows.length + ' 人</span></div>' +
      rows.map(function (r, i) {
        const name = store.nameOf(r.pid);
        return '<div class="rank-row compact">' +
          '<span class="rank-no ' + (i < 3 ? 'top' : '') + '">' + (i + 1) + '</span>' +
          '<span class="rank-main"><b>' + esc(name) + '</b><small>' + r.w + ' 胜 ' + r.l + ' 负</small></span>' +
          '<span class="diff">' + (r.pf - r.pa >= 0 ? '+' : '') + (r.pf - r.pa) + '<i>分差</i></span>' +
          '</div>';
      }).join('') + '</section>';
  }

  /* ================= 弹层基础 ================= */
  function openSheet(inner, cls, focusSel) {
    const sheet = els.sheetRoot.querySelector('.sheet');
    if (sheet) {
      sheet.className = 'sheet ' + (cls || '');
      sheet.innerHTML = '<div class="grabber"></div>' + inner;
    } else {
      els.sheetRoot.innerHTML = '<div class="backdrop" data-action="close-sheet"></div>' +
        '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true"><div class="grabber"></div>' + inner + '</div>';
      document.body.classList.add('sheet-open');
      requestAnimationFrame(function () { els.sheetRoot.classList.add('open'); });
    }
    els.sheetRoot.scrollTop = 0;
    const scroller = els.sheetRoot.querySelector('.sheet');
    if (scroller) scroller.scrollTop = 0;
    if (focusSel) {
      setTimeout(function () {
        const el = els.sheetRoot.querySelector(focusSel);
        if (el) el.focus();
      }, 320);
    }
  }

  function closeSheet() {
    els.sheetRoot.classList.remove('open');
    document.body.classList.remove('sheet-open');
    ui.score = null;
    pendingConfirm = null;
    setTimeout(function () {
      if (!els.sheetRoot.classList.contains('open')) els.sheetRoot.innerHTML = '';
    }, 240);
  }

  function confirmSheet(message, okLabel, fn, danger) {
    pendingConfirm = fn;
    openSheet(
      '<div class="confirm"><h3>' + esc(message) + '</h3>' +
      '<div class="confirm-actions">' +
      '<button class="btn ghost" data-action="close-sheet">取消</button>' +
      '<button class="btn ' + (danger ? 'danger-solid' : 'primary') + '" data-action="confirm-ok">' + esc(okLabel || '确定') + '</button>' +
      '</div></div>'
    );
  }

  /* ================= 表单：活动 ================= */
  function defaultTitle(dateStr) {
    const d = L.parseDate(dateStr);
    return d ? (d.getMonth() + 1) + '月' + d.getDate() + '日约球' : '匹克球约球';
  }

  function pickHTML(p, checked) {
    return '<label class="pick"><input type="checkbox" name="players" value="' + esc(p.id) + '"' + (checked ? ' checked' : '') + '>' +
      '<span>' + esc(p.name) + '<i>' + lvl(p.level) + '</i></span></label>';
  }

  function segBtn(value, label, on) {
    return '<button type="button" class="' + (on ? 'on' : '') + '" data-action="seg" data-value="' + value + '">' + label + '</button>';
  }

  function newEventSheet(ev) {
    const editing = !!ev;
    const players = store.players().slice().sort(function (a, b) { return Number(b.level) - Number(a.level); });
    const d = editing ? ev : {
      title: defaultTitle(L.todayISO()),
      date: L.todayISO(),
      time: '',
      venue: '',
      format: 'doubles',
      scoring: { mode: 'sideout', target: 11 }
    };
    const chosen = {};
    (editing ? ev.players : players.map(function (p) { return p.id; })).forEach(function (id) { chosen[id] = true; });

    openSheet(
      '<div class="sheet-head"><h3>' + (editing ? '编辑活动' : '新建活动') + '</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<form data-form="event" data-id="' + (editing ? esc(ev.id) : '') + '">' +
      '<label class="field"><span>活动名称</span><input type="text" name="title" value="' + esc(d.title) + '" placeholder="例如：周六下午场" maxlength="30"></label>' +
      '<div class="two">' +
      '<label class="field"><span>日期</span><input type="date" name="date" value="' + esc(d.date) + '" required></label>' +
      '<label class="field"><span>时间</span><input type="time" name="time" value="' + esc(d.time || '') + '"></label>' +
      '</div>' +
      '<label class="field"><span>场地</span><input type="text" name="venue" value="' + esc(d.venue || '') + '" placeholder="例如：印城社区球场 3 号场" maxlength="40"></label>' +
      '<div class="field"><span>类型</span><div class="seg">' +
      segBtn('doubles', '双打', d.format !== 'singles') +
      segBtn('singles', '单打', d.format === 'singles') +
      '<input type="hidden" name="format" value="' + (d.format === 'singles' ? 'singles' : 'doubles') + '"></div></div>' +
      '<details class="advanced"><summary>计分规则</summary>' +
      '<div class="field"><span>记分方式</span><div class="seg">' +
      segBtn('sideout', '发球得分', d.scoring.mode !== 'rally') +
      segBtn('rally', '每球得分', d.scoring.mode === 'rally') +
      '<input type="hidden" name="mode" value="' + (d.scoring.mode === 'rally' ? 'rally' : 'sideout') + '"></div></div>' +
      '<label class="field"><span>目标分（需领先 2 分）</span><select name="target">' +
      [11, 15, 21].map(function (t) {
        return '<option value="' + t + '"' + (Number(d.scoring.target) === t ? ' selected' : '') + '>' + t + ' 分</option>';
      }).join('') + '</select></label>' +
      '</details>' +
      '<div class="field"><span>参加球员 <em class="count" data-count="players">' + (editing ? ev.players.length : players.length) + ' 人</em></span>' +
      '<div class="picks">' + (players.length ? players.map(function (p) { return pickHTML(p, !!chosen[p.id]); }).join('')
        : '<p class="muted">还没有球友，在下面输入名字直接添加。</p>') + '</div></div>' +
      '<div class="quick-add"><input type="text" placeholder="没有？直接输入名字" data-role="quick-name" maxlength="20">' +
      '<button type="button" class="btn small" data-action="quick-add-player">添加</button></div>' +
      '<button class="btn primary block" type="submit">' + (editing ? '保存修改' : '创建活动') + '</button>' +
      (editing ? '<button type="button" class="btn ghost block danger" data-action="delete-event">删除这场活动</button>' : '') +
      '</form>'
    );
  }

  /* ================= 表单：球员 ================= */
  function playerSheet(player) {
    const p = player || { name: '', level: 3.0, note: '' };
    openSheet(
      '<div class="sheet-head"><h3>' + (player ? '编辑球友' : '新增球友') + '</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<form data-form="player" data-id="' + (player ? esc(player.id) : '') + '">' +
      '<label class="field"><span>名字</span><input type="text" name="name" value="' + esc(p.name) + '" maxlength="20" placeholder="怎么称呼" required></label>' +
      '<label class="field"><span>水平（可选）</span><select name="level">' +
      '<option value="0"' + (Number(p.level) === 0 ? ' selected' : '') + '>未设置</option>' +
      L.LEVELS.map(function (v) {
        return '<option value="' + v + '"' + (Number(p.level) === v ? ' selected' : '') + '>' + v.toFixed(1) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="field"><span>备注</span><input type="text" name="note" value="' + esc(p.note || '') + '" maxlength="40" placeholder="例如：左撇子 / 只打周末"></label>' +
      '<button class="btn primary block" type="submit">保存</button>' +
      (player ? '<button type="button" class="btn ghost block danger" data-action="delete-player" data-id="' + esc(player.id) + '">删除球友</button>' : '') +
      '</form>',
      '', 'input[name="name"]'
    );
  }

  /* ================= 表单：名单 ================= */
  function rosterSheet(ev) {
    const players = store.players();
    const chosen = {};
    ev.players.forEach(function (id) { chosen[id] = true; });
    openSheet(
      '<div class="sheet-head"><h3>参加球员</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<p class="muted">' + (ev.format === 'doubles' ? '双打：人数为偶数时能两两配对。' : '单打：每位球员各自成队。') + '</p>' +
      '<form data-form="roster">' +
      '<div class="picks">' + players.map(function (p) { return pickHTML(p, !!chosen[p.id]); }).join('') + '</div>' +
      '<div class="quick-add"><input type="text" placeholder="没有？输入名字直接加" data-role="quick-name" maxlength="20">' +
      '<button type="button" class="btn small" data-action="quick-add-player">添加</button></div>' +
      '<button class="btn primary block" type="submit">保存名单</button>' +
      '</form>'
    );
  }

  /* ================= 表单：手动加一场 ================= */
  function manualMatchSheet(ev) {
    const players = ev.players.map(function (id) { return store.getPlayer(id); }).filter(Boolean);
    const need = ev.format === 'singles' ? 2 : 4;
    if (players.length < need) return toast('球员不够，先去「编辑」里补人');
    const n = ev.format === 'singles' ? 1 : 2;
    const nextRound = ev.matches.reduce(function (max, m) { return Math.max(max, m.round); }, 0) + 1;
    const opts = players.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + (p.level ? ' · ' + lvl(p.level) : '') + '</option>';
    }).join('');
    const side = function (prefix) {
      let html = '';
      for (let i = 1; i <= n; i++) html += '<select name="' + prefix + i + '">' + opts + '</select>';
      return html;
    };

    openSheet(
      '<div class="sheet-head"><h3>加一场对阵</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<form data-form="add-match">' +
      '<label class="field"><span>第几轮</span><input type="number" name="round" min="1" max="99" value="' + nextRound + '"></label>' +
      '<div class="field"><span>A 队</span><div class="select-stack">' + side('a') + '</div></div>' +
      '<div class="field"><span>B 队</span><div class="select-stack">' + side('b') + '</div></div>' +
      '<button class="btn primary block" type="submit">加入对阵表</button>' +
      '</form>'
    );
  }

  /* ================= 记分 ================= */
  function openScore(matchId) {
    const ev = store.getEvent(ui.eventId);
    if (!ev) return;
    const match = ev.matches.filter(function (m) { return m.id === matchId; })[0];
    if (!match) return;
    const cfg = L.scoreConfig(ev);
    if (match.done) return editScoreSheet(ev, match);
    ui.score = { eventId: ev.id, match: match, cfg: cfg, state: L.createScoreState(cfg, 'A') };
    renderScore();
  }

  function renderScore() {
    const s = ui.score;
    if (!s) return;
    const st = s.state;
    const m = s.match;
    const cfg = s.cfg;
    const ev = store.getEvent(s.eventId);
    const nameA = teamLabel(m.teamA) || 'A 队';
    const nameB = teamLabel(m.teamB) || 'B 队';
    const winnerName = st.winner === 'A' ? nameA : st.winner === 'B' ? nameB : '';

    let body;
    if (st.winner) {
      body = '<div class="result">' +
        '<div class="cup">🏆</div>' +
        '<h3>' + esc(winnerName) + ' 胜</h3>' +
        '<div class="final-score">' + st.a + '<em>:</em>' + st.b + '</div>' +
        '<button class="btn primary block" data-action="save-result">保存这场比赛</button>' +
        '<button class="btn ghost block" data-action="undo-rally">撤销最后一球</button>' +
        '</div>';
    } else {
      body = '<div class="rally-row">' +
        '<button class="rally-btn a" data-action="rally" data-side="A"><b>' + esc(nameA) + '</b><small>赢下这一球</small></button>' +
        '<button class="rally-btn b" data-action="rally" data-side="B"><b>' + esc(nameB) + '</b><small>赢下这一球</small></button>' +
        '</div>' +
        (st.history.length === 0
          ? '<div class="serve-pick"><span>先发球</span>' +
            '<button class="' + (st.server === 'A' ? 'on' : '') + '" data-action="set-server" data-side="A">A 队</button>' +
            '<button class="' + (st.server === 'B' ? 'on' : '') + '" data-action="set-server" data-side="B">B 队</button>' +
            '</div>'
          : '') +
        '<p class="hint">' + (cfg.mode === 'rally'
          ? '每球得分：赢一球加 1 分，先到 ' + cfg.target + ' 分且领先 2 分获胜。'
          : '发球得分：只有发球方赢球才加分，接发方赢球只换发球。先到 ' + cfg.target + ' 分且领先 2 分获胜。') + '</p>' +
        '<button class="btn ghost block" data-action="finish-early">提前结束并保存比分</button>';
    }

    openSheet(
      '<div class="score-head">' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button>' +
      '<div class="score-title">第 ' + m.round + ' 轮</div>' +
      '<button class="icon-btn" data-action="undo-rally" aria-label="撤销"' + (st.history.length ? '' : ' disabled') + '>' + ICON.undo + '</button>' +
      '</div>' +
      '<div class="score-meta">' + (ev ? esc(ev.title) + ' · ' : '') +
      (cfg.mode === 'rally' ? '每球得分' : '发球得分') + ' · 先到 ' + cfg.target + ' 分（领先 2 分）</div>' +
      '<div class="score-body">' +
      '<div class="board">' +
      '<div class="side ' + (st.server === 'A' && !st.winner ? 'serving' : '') + ' ' + (st.winner === 'A' ? 'won' : '') + '">' +
      (st.server === 'A' && !st.winner ? '<span class="serve-tag">发球</span>' : '') +
      '<div class="side-name">' + esc(nameA) + '</div>' +
      '<div class="side-score">' + st.a + '</div>' +
      '<div class="side-level">' + esc(levelsOf(m.teamA)) + '</div>' +
      '</div>' +
      '<div class="board-colon">:</div>' +
      '<div class="side ' + (st.server === 'B' && !st.winner ? 'serving' : '') + ' ' + (st.winner === 'B' ? 'won' : '') + '">' +
      (st.server === 'B' && !st.winner ? '<span class="serve-tag">发球</span>' : '') +
      '<div class="side-name">' + esc(nameB) + '</div>' +
      '<div class="side-score">' + st.b + '</div>' +
      '<div class="side-level">' + esc(levelsOf(m.teamB)) + '</div>' +
      '</div>' +
      '</div>' +
      body +
      '</div>',
      'score-sheet'
    );
  }

  function saveFinalScore(ev, match, a, b) {
    match.scoreA = a;
    match.scoreB = b;
    match.done = true;
    match.finishedAt = new Date().toISOString();
    store.saveEvent(ev);
    closeSheet();
    render();
    vibrate(20);
    toast('已记录 ' + a + ' : ' + b);
  }

  function editScoreSheet(ev, m) {
    openSheet(
      '<div class="sheet-head"><h3>修改比分</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<p class="muted">' + esc(teamLabel(m.teamA)) + ' vs ' + esc(teamLabel(m.teamB)) + '</p>' +
      '<form data-form="edit-score" data-id="' + esc(m.id) + '">' +
      '<div class="score-edit">' +
      '<label><span>' + esc(teamLabel(m.teamA)) + '</span><input type="number" inputmode="numeric" min="0" max="99" name="scoreA" value="' + (m.scoreA != null ? m.scoreA : '') + '"></label>' +
      '<div class="colon">:</div>' +
      '<label><span>' + esc(teamLabel(m.teamB)) + '</span><input type="number" inputmode="numeric" min="0" max="99" name="scoreB" value="' + (m.scoreB != null ? m.scoreB : '') + '"></label>' +
      '</div>' +
      '<button class="btn primary block" type="submit">保存比分</button>' +
      '</form>' +
      '<button class="btn ghost block" data-action="rescore" data-id="' + esc(m.id) + '">清空比分，重新记</button>' +
      '<button class="btn ghost block danger" data-action="reset-match" data-id="' + esc(m.id) + '">标记为未开始</button>'
    );
  }

  /* ================= 设置 ================= */
  function settingsSheet() {
    openSheet(
      '<div class="sheet-head"><h3>设置</h3>' +
      '<button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + ICON.close + '</button></div>' +
      '<div class="settings-list">' +
      '<button class="row-btn" data-action="export">' + ICON.share + '<span><b>导出备份</b><small>保存成 JSON 文件</small></span>' + ICON.chevron + '</button>' +
      '<button class="row-btn" data-action="copy-backup">' + ICON.copy + '<span><b>复制备份</b><small>把 JSON 复制到剪贴板</small></span>' + ICON.chevron + '</button>' +
      '<label class="row-btn">' + ICON.download + '<span><b>从备份导入</b><small>会覆盖当前全部数据</small></span>' + ICON.chevron +
      '<input type="file" accept=".json,application/json" data-role="import"></label>' +
      '<button class="row-btn" data-action="sample">' + ICON.sparkle + '<span><b>载入示例数据</b><small>只有空数据时可用</small></span>' + ICON.chevron + '</button>' +
      '<button class="row-btn danger" data-action="clear-all">' + ICON.trash + '<span><b>清空所有数据</b><small>不可恢复</small></span></button>' +
      '</div>' +
      '<p class="footnote">数据只保存在这台设备的浏览器里。换手机或清理浏览器数据前，记得先导出备份。版本 1.0</p>'
    );
  }

  /* ================= 分享 ================= */
  async function shareEvent(ev) {
    if (!ev) return;
    const sc = L.scoreConfig(ev);
    const names = ev.players.map(function (id) { return store.nameOf(id); });
    const text = '🏓 ' + ev.title + '\n' +
      '📅 ' + fmtDate(ev.date) + (ev.time ? ' ' + ev.time : '') + '\n' +
      (ev.venue ? '📍 ' + ev.venue + '\n' : '') +
      '👥 ' + (ev.format === 'singles' ? '单打' : '双打') + ' · ' + sc.target + ' 分 · ' + names.length + ' 人\n' +
      (names.length ? names.join('、') + '\n' : '') +
      '一起来打？';

    if (navigator.share) {
      try {
        await navigator.share({ title: ev.title, text: text });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(text);
    toast(ok ? '邀请文案已复制，去粘贴给球友' : '复制失败，请长按选择');
  }

  /* ================= 事件 ================= */
  function generateFor(ev, regen) {
    if (!ev) return;
    const roster = ev.players.map(function (id) { return store.getPlayer(id); }).filter(Boolean);
    const res = L.generateMatches(roster, ev.format);
    if (!res.ok) return toast(res.error);

    const apply = function () {
      ev.matches = res.matches;
      store.saveEvent(ev);
      render();
      toast('已生成 ' + res.matches.length + ' 场对阵');
    };

    if (regen) {
      const doneCount = ev.matches.filter(function (m) { return m.done; }).length;
      confirmSheet('重新编排会清空已有 ' + ev.matches.length + ' 场对阵' + (doneCount ? '和 ' + doneCount + ' 场比分' : '') + '，确定吗？', '重新编排', apply, true);
    } else {
      apply();
    }
  }

  const ACTIONS = {
    tab: function (el) {
      ui.tab = el.dataset.tab;
      ui.eventId = null;
      render();
    },
    back: function () {
      ui.eventId = null;
      render();
    },
    'open-event': function (el) {
      ui.eventId = el.dataset.id;
      ui.tab = 'events';
      render();
    },
    'new-event': function () { newEventSheet(null); },
    'edit-event': function () { newEventSheet(store.getEvent(ui.eventId)); },
    'share-event': function () { shareEvent(store.getEvent(ui.eventId)); },
    generate: function () { generateFor(store.getEvent(ui.eventId), false); },
    regen: function () { generateFor(store.getEvent(ui.eventId), true); },
    'edit-roster': function () { rosterSheet(store.getEvent(ui.eventId)); },
    'add-match': function () { manualMatchSheet(store.getEvent(ui.eventId)); },
    score: function (el) { openScore(el.dataset.id); },
    'close-sheet': function () { closeSheet(); },
    'confirm-ok': function () {
      const fn = pendingConfirm;
      pendingConfirm = null;
      if (typeof fn === 'function') fn();
    },
    seg: function (el) {
      const seg = el.closest('.seg');
      if (!seg) return;
      seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === el); });
      const input = seg.querySelector('input[type="hidden"]');
      if (input) input.value = el.dataset.value;
    },
    'quick-add-player': function (el) {
      const wrap = el.closest('.quick-add');
      if (!wrap) return;
      const input = wrap.querySelector('input');
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      const res = store.savePlayer({ name: name, level: 3.0 });
      if (!res.ok) return toast(res.error);
      const picks = wrap.parentElement.querySelector('.picks');
      if (picks) {
        const placeholder = picks.querySelector('p.muted');
        if (placeholder) placeholder.remove();
        picks.insertAdjacentHTML('beforeend', pickHTML(res.player, true));
        const em = wrap.parentElement.querySelector('em.count');
        if (em) em.textContent = picks.querySelectorAll('input[name="players"]:checked').length + ' 人';
      }
      input.value = '';
      input.focus();
      toast('已添加 ' + res.player.name);
    },
    'new-player': function () { playerSheet(null); },
    'edit-player': function (el) { playerSheet(store.getPlayer(el.dataset.id)); },
    'delete-player': function (el) {
      const id = el.dataset.id;
      const p = store.getPlayer(id);
      confirmSheet('删除「' + (p ? p.name : '') + '」？历史对阵里的记录会保留为「已删除球员」。', '删除', function () {
        store.deletePlayer(id);
        closeSheet();
        render();
        toast('已删除');
      }, true);
    },
    'delete-event': function () {
      const ev = store.getEvent(ui.eventId);
      if (!ev) return;
      confirmSheet('删除「' + ev.title + '」及它的所有对阵和比分？', '删除', function () {
        store.deleteEvent(ev.id);
        ui.eventId = null;
        closeSheet();
        render();
        toast('已删除');
      }, true);
    },
    rally: function (el) {
      const s = ui.score;
      if (!s) return;
      s.state = L.applyRally(s.state, el.dataset.side, s.cfg);
      vibrate();
      renderScore();
    },
    'undo-rally': function () {
      const s = ui.score;
      if (!s || !s.state.history.length) return;
      s.state = L.undoRally(s.state);
      renderScore();
    },
    'set-server': function (el) {
      const s = ui.score;
      if (!s) return;
      s.state = L.setServer(s.state, el.dataset.side);
      renderScore();
    },
    'save-result': function () {
      const s = ui.score;
      if (!s || !s.state.winner) return;
      const ev = store.getEvent(s.eventId);
      if (!ev) return;
      const m = ev.matches.filter(function (x) { return x.id === s.match.id; })[0];
      if (!m) return;
      saveFinalScore(ev, m, s.state.a, s.state.b);
    },
    'finish-early': function () {
      const s = ui.score;
      if (!s) return;
      const st = s.state;
      if (!st.a && !st.b) return toast('还没有任何比分');
      if (st.a === st.b) return toast('比分相同，请先分出胜负');
      confirmSheet('按 ' + st.a + ' : ' + st.b + ' 结束这场比赛？', '保存比分', function () {
        const ev = store.getEvent(s.eventId);
        const m = ev.matches.filter(function (x) { return x.id === s.match.id; })[0];
        if (m) saveFinalScore(ev, m, st.a, st.b);
      });
    },
    rescore: function (el) {
      const ev = store.getEvent(ui.eventId);
      if (!ev) return;
      const m = ev.matches.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (!m) return;
      m.scoreA = null; m.scoreB = null; m.done = false; m.finishedAt = null;
      store.saveEvent(ev);
      const cfg = L.scoreConfig(ev);
      ui.score = { eventId: ev.id, match: m, cfg: cfg, state: L.createScoreState(cfg, 'A') };
      renderScore();
    },
    'reset-match': function (el) {
      const ev = store.getEvent(ui.eventId);
      if (!ev) return;
      const m = ev.matches.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (!m) return;
      m.scoreA = null; m.scoreB = null; m.done = false; m.finishedAt = null;
      store.saveEvent(ev);
      closeSheet();
      render();
      toast('已恢复为未开始');
    },
    export: function () {
      const ok = download(store.exportJSON(), '约球备份-' + L.todayISO() + '.json');
      toast(ok ? '备份已导出' : '导出失败，试试复制备份');
    },
    'copy-backup': async function () {
      const ok = await copyText(store.exportJSON());
      toast(ok ? '备份 JSON 已复制' : '复制失败');
    },
    sample: function () {
      const ok = store.seedSample();
      if (!ok) return toast('已经有数据了，先清空才能载入示例');
      closeSheet();
      ui.eventId = null;
      ui.tab = 'events';
      render();
      toast('已载入示例数据');
    },
    'clear-all': function () {
      confirmSheet('清空所有球友、活动和比分？这个操作不能撤销。', '全部清空', function () {
        store.clearAll();
        closeSheet();
        ui.eventId = null;
        ui.tab = 'events';
        render();
        toast('已清空');
      }, true);
    },
    'dismiss-install': function () {
      localStorage.setItem('pb-install-dismissed', '1');
      render();
    },
    'open-settings': function () { settingsSheet(); }
  };

  function submitEvent(form) {
    const fd = new FormData(form);
    const id = form.dataset.id || '';
    const title = String(fd.get('title') || '').trim();
    const date = String(fd.get('date') || '') || L.todayISO();
    const time = String(fd.get('time') || '');
    const venue = String(fd.get('venue') || '').trim();
    const format = String(fd.get('format') || 'doubles') === 'singles' ? 'singles' : 'doubles';
    const mode = String(fd.get('mode') || 'sideout') === 'rally' ? 'rally' : 'sideout';
    const target = Number(fd.get('target')) || 11;
    const players = fd.getAll('players').map(String);

    const res = store.saveEvent({
      id: id || undefined,
      title: title || defaultTitle(date),
      date: date,
      time: time,
      venue: venue,
      format: format,
      scoring: { mode: mode, target: target, winBy: 2 },
      players: players
    });
    if (!res.ok) return toast(res.error || '保存失败');

    closeSheet();
    ui.eventId = res.event.id;
    ui.tab = 'events';
    render();
    toast(id ? '已保存修改' : (players.length >= 2 ? '活动已创建，点「生成对阵」' : '活动已创建'));
  }

  function submitPlayer(form) {
    const fd = new FormData(form);
    const res = store.savePlayer({
      id: form.dataset.id || undefined,
      name: fd.get('name'),
      level: Number(fd.get('level')) || 0,
      note: fd.get('note')
    });
    if (!res.ok) return toast(res.error);
    closeSheet();
    render();
    toast('已保存');
  }

  function submitRoster(form) {
    const ev = store.getEvent(ui.eventId);
    if (!ev) return;
    const ids = new FormData(form).getAll('players').map(String);
    ev.players = ids;
    store.saveEvent(ev);
    closeSheet();
    render();
    toast(ids.length ? '名单已更新' : '名单已清空');
  }

  function submitEditScore(form) {
    const ev = store.getEvent(ui.eventId);
    if (!ev) return;
    const m = ev.matches.filter(function (x) { return x.id === form.dataset.id; })[0];
    if (!m) return;
    const a = Number(form.elements.scoreA.value);
    const b = Number(form.elements.scoreB.value);
    if (!isFinite(a) || !isFinite(b) || a < 0 || b < 0) return toast('比分填得不对');
    if (a === b) return toast('比分不能相同');
    m.scoreA = a; m.scoreB = b; m.done = true; m.finishedAt = new Date().toISOString();
    store.saveEvent(ev);
    closeSheet();
    render();
    toast('比分已更新');
  }

  function submitAddMatch(form) {
    const ev = store.getEvent(ui.eventId);
    if (!ev) return;
    const fd = new FormData(form);
    const n = ev.format === 'singles' ? 1 : 2;
    const teamA = [], teamB = [];
    for (let i = 1; i <= n; i++) {
      teamA.push(String(fd.get('a' + i) || ''));
      teamB.push(String(fd.get('b' + i) || ''));
    }
    const all = teamA.concat(teamB);
    if (all.some(function (x) { return !x; })) return toast('还有位置没选人');
    if (new Set(all).size !== all.length) return toast('同一个人不能出现在两队里');
    ev.matches.push({
      id: L.uid('m'),
      round: Math.max(1, Number(fd.get('round')) || 1),
      teamA: teamA,
      teamB: teamB,
      scoreA: null,
      scoreB: null,
      done: false,
      finishedAt: null
    });
    store.saveEvent(ev);
    closeSheet();
    render();
    toast('已加入对阵表');
  }

  function onSubmit(e) {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === 'event') submitEvent(form);
    else if (kind === 'player') submitPlayer(form);
    else if (kind === 'roster') submitRoster(form);
    else if (kind === 'edit-score') submitEditScore(form);
    else if (kind === 'add-match') submitAddMatch(form);
  }

  function onClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const fn = ACTIONS[target.dataset.action];
    if (!fn) return;
    fn(target, e);
  }

  function onChange(e) {
    const pick = e.target;
    if (pick && pick.name === 'players') {
      const form = pick.closest('form');
      if (form) {
        const em = form.querySelector('em.count');
        if (em) em.textContent = form.querySelectorAll('input[name="players"]:checked').length + ' 人';
      }
    }

    const file = e.target.closest('input[data-role="import"]');
    if (file && file.files && file.files[0]) {
      const reader = new FileReader();
      reader.onload = function () {
        const text = String(reader.result || '');
        confirmSheet('导入备份会覆盖当前所有活动和球友，继续吗？', '覆盖导入', function () {
          const res = store.importJSON(text);
          if (!res.ok) return toast(res.error);
          closeSheet();
          ui.eventId = null;
          ui.tab = 'events';
          render();
          toast('已导入 ' + res.events + ' 场活动、' + res.players + ' 位球友');
        }, true);
      };
      reader.readAsText(file.files[0]);
    }
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'file:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        console.warn('[sw] 注册失败', err);
      });
    });
  }

  /* 深链：#/players、#/stats、#/event/<id>、#/event/<id>/match/<mid> */
  function routeFromHash() {
    const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    ui.eventId = null;
    ui.tab = 'events';
    if (parts[0] === 'players') ui.tab = 'players';
    else if (parts[0] === 'stats') ui.tab = 'stats';
    else if (parts[0] === 'event' && parts[1]) ui.eventId = decodeURIComponent(parts[1]);
    render();
    if (parts[0] === 'event' && parts[2] === 'match' && parts[3]) {
      const mid = decodeURIComponent(parts[3]);
      setTimeout(function () { openScore(mid); }, 60);
    }
  }

  /* 仅用于预览/截图：?preview=new-event | player | settings */
  function openPreviewSheet() {
    const name = new URLSearchParams(location.search).get('preview');
    if (!name) return;
    if (name === 'new-event') newEventSheet(null);
    else if (name === 'player') playerSheet(null);
    else if (name === 'settings') settingsSheet();
  }

  document.addEventListener('click', onClick);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('change', onChange);
  window.addEventListener('hashchange', routeFromHash);
  registerSW();
  if (location.hash) routeFromHash();
  else render();
  setTimeout(openPreviewSheet, 120);
})();
