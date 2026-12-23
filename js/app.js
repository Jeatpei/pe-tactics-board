import { BOARD_H, BOARD_W, COURTS, getCourtById, PRESET_PLAYS } from './courts.js';

const $ = (id) => document.getElementById(id);
const SVG_NS = 'http://www.w3.org/2000/svg';
const SAVED_PLAYS_KEY = 'pe_tactics_saved_plays_v1';

const COLORS = ['#ffd43b', '#ffffff', '#ff5c5c', '#38bdf8'];
const SPEEDS = [0.5, 1, 1.5];

const TOOL_LABELS = {
  move: '拖曳棋子模式（點兩下可改名）',
  arrow: '實線跑位箭頭',
  'dashed-arrow': '虛線傳球／投擲箭頭',
  freehand: '自由畫筆',
  erase: '橡皮擦（點擊或劃過線條清除）',
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const wrap = $('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2300);
}

/* ---------- State ---------- */
const state = {
  courtId: 'dodgeball',
  tool: 'move',
  color: '#ffd43b',
  strokeWidth: 5,
  tokens: [],
  strokes: [],
  frames: [],
  activeFrameIdx: 0,
  selectedTokenId: null,
  // Interaction
  draggingTokenId: null,
  dragOffset: { x: 0, y: 0 },
  drawingStroke: null,
  erasing: false,
  lastTap: { id: null, time: 0 },
  // Animation
  isPlaying: false,
  animRaf: null,
  animStartTime: 0,
  animSpeed: 1,
  animLoop: false,
  // Saved plays
  savedPlays: [],
  // Wake lock & PWA install
  wakeLock: null,
  wakeLockEnabled: false,
  deferredInstallPrompt: null,
};

const svg = $('tacticsSvg');
const svgDefs = $('svgDefs');
const courtLayer = $('courtLayer');
const drawingLayer = $('drawingLayer');
const tokenLayer = $('tokenLayer');

/* ---------- Coordinate Helpers ---------- */
function getSvgPoint(evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 500, y: 310 };
  const mapped = pt.matrixTransform(ctm.inverse());
  return {
    x: Math.max(20, Math.min(BOARD_W - 20, Math.round(mapped.x))),
    y: Math.max(20, Math.min(BOARD_H - 20, Math.round(mapped.y))),
  };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function distToSegment(p, v, w) {
  const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
  if (l2 === 0) return dist(p, v);
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return dist(p, { x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y) });
}

/* ---------- SVG Defs (Arrowheads & Drop Shadow) ---------- */
function initSvgDefs() {
  const markers = COLORS.map((hex) => {
    const id = `arrow-${hex.slice(1)}`;
    return `
      <marker id="${id}" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 10.5 6 L 1 10.5 L 3.2 6 Z" fill="${hex}"/>
      </marker>
    `;
  }).join('');

  svgDefs.innerHTML = `
    ${markers}
    <filter id="tokenShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.45"/>
    </filter>
  `;
}

/* ---------- Rendering ---------- */
function renderCourtTabs() {
  const bar = $('courtBar');
  bar.innerHTML = COURTS.map(
    (c) =>
      `<button class="court-tab${c.id === state.courtId ? ' active' : ''}" data-court="${c.id}" type="button">${c.emoji} ${c.name}</button>`
  ).join('');

  bar.querySelectorAll('.court-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.court === state.courtId) return;
      loadCourt(btn.dataset.court);
    });
  });
}

function renderCourtLayer() {
  const court = getCourtById(state.courtId);
  courtLayer.innerHTML = court.svg;
  updateStageBadge();
}

function updateStageBadge() {
  const court = getCourtById(state.courtId);
  const suffix = state.isPlaying
    ? '🎬 戰術動畫播放中…'
    : TOOL_LABELS[state.tool] || '';
  $('stageBadge').textContent = `${court.emoji} ${court.name} · ${suffix}`;
}

function buildSmoothPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function renderDrawings() {
  const all = state.drawingStroke ? [...state.strokes, state.drawingStroke] : state.strokes;
  drawingLayer.innerHTML = all
    .map((s) => {
      const d = buildSmoothPath(s.points);
      if (!d) return '';
      const markerId = `arrow-${(s.color || '#ffd43b').slice(1)}`;
      const hasArrow = s.type === 'arrow' || s.type === 'dashed-arrow';
      const dash = s.type === 'dashed-arrow' ? ' stroke-dasharray="14 10"' : '';
      const markerAttr = hasArrow ? ` marker-end="url(#${markerId})"` : '';
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 5}" stroke-linecap="round" stroke-linejoin="round"${dash}${markerAttr} opacity="0.96"/>`;
    })
    .join('');
}

function renderTokens(overrideTokens = null) {
  const list = overrideTokens || state.tokens;
  const court = getCourtById(state.courtId);

  tokenLayer.innerHTML = list
    .map((t) => {
      const selected = !state.isPlaying && t.id === state.selectedTokenId;
      if (t.type === 'ball') {
        return `
          <g class="token-group${selected ? ' selected' : ''}" data-token-id="${esc(t.id)}" transform="translate(${t.x}, ${t.y})" filter="url(#tokenShadow)">
            <circle class="token-ring" r="24" fill="none" stroke="#ffd43b" stroke-width="3" stroke-dasharray="5 4"/>
            <circle r="17" fill="${court.ballColor}" stroke="#0f1622" stroke-width="3"/>
            <text y="5.5" text-anchor="middle" font-size="16" pointer-events="none">${court.ballEmoji}</text>
          </g>
        `;
      }
      if (t.type === 'cone') {
        return `
          <g class="token-group${selected ? ' selected' : ''}" data-token-id="${esc(t.id)}" transform="translate(${t.x}, ${t.y})" filter="url(#tokenShadow)">
            <circle class="token-ring" r="24" fill="none" stroke="#ffd43b" stroke-width="3" stroke-dasharray="5 4"/>
            <polygon points="0,-19 17,14 -17,14" fill="#fb923c" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
            <line x1="-8" y1="2" x2="8" y2="2" stroke="#ffffff" stroke-width="3"/>
          </g>
        `;
      }
      const fill = t.team === 'blue' ? '#2563eb' : '#e11d48';
      const fontSize = (t.label || '').length >= 3 ? 12 : 15;
      return `
        <g class="token-group${selected ? ' selected' : ''}" data-token-id="${esc(t.id)}" transform="translate(${t.x}, ${t.y})" filter="url(#tokenShadow)">
          <circle class="token-ring" r="28" fill="none" stroke="#ffd43b" stroke-width="3.5" stroke-dasharray="6 4"/>
          <circle r="21" fill="${fill}" stroke="#ffffff" stroke-width="3.2"/>
          <text y="5.5" text-anchor="middle" fill="#ffffff" font-size="${fontSize}" font-weight="700" pointer-events="none">${esc(t.label)}</text>
        </g>
      `;
    })
    .join('');

  updateTokenEditBar();
}

function updateTokenEditBar() {
  const bar = $('tokenEditBar');
  const token = state.tokens.find((t) => t.id === state.selectedTokenId);
  if (!token || state.isPlaying) {
    bar.classList.remove('visible');
    return;
  }
  const typeLabel =
    token.type === 'ball'
      ? '球'
      : token.type === 'cone'
        ? '三角錐'
        : `${token.team === 'red' ? '紅隊' : '藍隊'} ${token.label}`;
  $('selectedTokenText').textContent = typeLabel;
  $('renameTokenBtn').style.display = token.type === 'player' ? 'inline-flex' : 'none';
  bar.classList.add('visible');
}

function renderFramesBar() {
  const container = $('framesList');
  container.innerHTML = state.frames
    .map(
      (_f, idx) => `
      <span class="frame-chip${idx === state.activeFrameIdx ? ' active' : ''}" data-frame-idx="${idx}" role="button" tabindex="0">
        第 ${idx + 1} 拍
        ${state.frames.length > 1 ? `<span class="del-x" data-del-frame="${idx}" title="刪除此拍">✕</span>` : ''}
      </span>
    `
    )
    .join('');

  container.querySelectorAll('.frame-chip').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      if (e.target.dataset.delFrame !== undefined) return;
      stopAnimation();
      const idx = Number(chip.dataset.frameIdx);
      state.activeFrameIdx = idx;
      state.tokens = clone(state.frames[idx]);
      renderTokens();
      renderFramesBar();
    });
  });

  container.querySelectorAll('[data-del-frame]').forEach((del) => {
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      stopAnimation();
      const idx = Number(del.dataset.delFrame);
      if (state.frames.length <= 1) return;
      state.frames.splice(idx, 1);
      state.activeFrameIdx = Math.min(state.activeFrameIdx, state.frames.length - 1);
      state.tokens = clone(state.frames[state.activeFrameIdx]);
      renderTokens();
      renderFramesBar();
      showToast(`已刪除第 ${idx + 1} 拍`);
    });
  });
}

function syncCurrentFrame() {
  if (state.frames[state.activeFrameIdx]) {
    state.frames[state.activeFrameIdx] = clone(state.tokens);
  }
}

/* ---------- Load Court & Plays ---------- */
function loadCourt(courtId) {
  stopAnimation();
  const court = getCourtById(courtId);
  state.courtId = court.id;
  state.tokens = clone(court.defaultTokens);
  state.strokes = [];
  state.frames = [clone(court.defaultTokens)];
  state.activeFrameIdx = 0;
  state.selectedTokenId = null;
  renderCourtTabs();
  renderCourtLayer();
  renderDrawings();
  renderTokens();
  renderFramesBar();
  showToast(`已切換至 ${court.emoji} ${court.name}`);
}

function loadPlay(play, autoPlay = false) {
  stopAnimation();
  state.courtId = play.courtId;
  state.strokes = clone(play.strokes || []);
  state.frames = play.frames?.length ? clone(play.frames) : [clone(getCourtById(play.courtId).defaultTokens)];
  state.activeFrameIdx = 0;
  state.tokens = clone(state.frames[0]);
  state.selectedTokenId = null;
  renderCourtTabs();
  renderCourtLayer();
  renderDrawings();
  renderTokens();
  renderFramesBar();
  if (autoPlay && state.frames.length > 1) {
    startAnimation();
  }
}

/* ---------- Animation Engine ---------- */
function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function updatePlayButtonsUI() {
  const text = state.isPlaying ? '⏹ 停止動畫' : '▶ 播放動畫';
  $('animPlayBtn').textContent = text;
  $('presentPlayBtn').textContent = text;
  updateStageBadge();
}

function startAnimation() {
  if (state.frames.length < 2) {
    showToast('目前只有 1 拍！先拖曳隊員到下個位置，再點「＋ 記這一拍」就能播放動畫');
    return;
  }
  stopAnimation(true);
  state.isPlaying = true;
  state.selectedTokenId = null;
  state.animStartTime = performance.now();
  updatePlayButtonsUI();
  updateTokenEditBar();

  const segmentMs = 1500 / state.animSpeed;
  const totalSegments = state.frames.length - 1;
  const totalMs = totalSegments * segmentMs;

  const step = (now) => {
    if (!state.isPlaying) return;
    let elapsed = now - state.animStartTime;
    if (elapsed >= totalMs) {
      if (state.animLoop) {
        state.animStartTime = now;
        elapsed = 0;
      } else {
        state.activeFrameIdx = state.frames.length - 1;
        state.tokens = clone(state.frames[state.activeFrameIdx]);
        stopAnimation();
        return;
      }
    }

    const segIdx = Math.min(totalSegments - 1, Math.floor(elapsed / segmentMs));
    const localT = easeInOutQuad((elapsed - segIdx * segmentMs) / segmentMs);
    const fromFrame = state.frames[segIdx];
    const toFrame = state.frames[segIdx + 1];

    const toMap = new Map(toFrame.map((t) => [t.id, t]));
    const interpolated = fromFrame.map((ft) => {
      const tt = toMap.get(ft.id);
      if (!tt) return ft;
      return {
        ...ft,
        x: Math.round(ft.x + (tt.x - ft.x) * localT),
        y: Math.round(ft.y + (tt.y - ft.y) * localT),
      };
    });

    if (state.activeFrameIdx !== segIdx) {
      state.activeFrameIdx = segIdx;
      renderFramesBar();
    }
    renderTokens(interpolated);
    state.animRaf = requestAnimationFrame(step);
  };

  state.animRaf = requestAnimationFrame(step);
}

function stopAnimation(silent = false) {
  if (state.animRaf) {
    cancelAnimationFrame(state.animRaf);
    state.animRaf = null;
  }
  state.isPlaying = false;
  if (!silent) {
    renderTokens();
    renderFramesBar();
    updatePlayButtonsUI();
  }
}

/* ---------- Pointer Events (Touch / Pen / Mouse) ---------- */
function eraseAtPoint(pt) {
  const before = state.strokes.length;
  state.strokes = state.strokes.filter((s) => {
    if (!s.points || s.points.length === 0) return false;
    if (s.points.length === 1) return dist(pt, s.points[0]) > 22;
    for (let i = 0; i < s.points.length - 1; i++) {
      if (distToSegment(pt, s.points[i], s.points[i + 1]) <= 20) {
        return false;
      }
    }
    return true;
  });
  if (state.strokes.length !== before) {
    renderDrawings();
  }
}

function bindCanvasPointerEvents() {
  svg.addEventListener('pointerdown', (e) => {
    if (state.isPlaying) stopAnimation();
    svg.setPointerCapture(e.pointerId);
    const pt = getSvgPoint(e);

    if (state.tool === 'move') {
      const targetGroup = e.target.closest?.('.token-group');
      if (targetGroup) {
        const id = targetGroup.dataset.tokenId;
        const token = state.tokens.find((t) => t.id === id);
        if (token) {
          // Detect double-tap to rename player
          const now = Date.now();
          if (state.lastTap.id === id && now - state.lastTap.time < 320 && token.type === 'player') {
            state.selectedTokenId = id;
            openRenameModal(token);
            state.lastTap = { id: null, time: 0 };
            return;
          }
          state.lastTap = { id, time: now };

          state.selectedTokenId = id;
          state.draggingTokenId = id;
          state.dragOffset = { x: token.x - pt.x, y: token.y - pt.y };
          svg.classList.add('is-dragging');
          renderTokens();
        }
      } else {
        state.selectedTokenId = null;
        renderTokens();
      }
      return;
    }

    if (state.tool === 'erase') {
      state.erasing = true;
      eraseAtPoint(pt);
      return;
    }

    // Drawing modes: arrow, dashed-arrow, freehand
    state.selectedTokenId = null;
    updateTokenEditBar();
    state.drawingStroke = {
      type: state.tool,
      color: state.color,
      width: state.strokeWidth,
      points: [pt],
    };
    renderDrawings();
  });

  svg.addEventListener('pointermove', (e) => {
    const pt = getSvgPoint(e);

    if (state.draggingTokenId) {
      const token = state.tokens.find((t) => t.id === state.draggingTokenId);
      if (token) {
        token.x = Math.max(24, Math.min(BOARD_W - 24, Math.round(pt.x + state.dragOffset.x)));
        token.y = Math.max(24, Math.min(BOARD_H - 24, Math.round(pt.y + state.dragOffset.y)));
        syncCurrentFrame();
        renderTokens();
      }
      return;
    }

    if (state.erasing) {
      eraseAtPoint(pt);
      return;
    }

    if (state.drawingStroke) {
      const pts = state.drawingStroke.points;
      const last = pts[pts.length - 1];
      if (dist(pt, last) >= 8) {
        pts.push(pt);
        renderDrawings();
      }
    }
  });

  const endPointer = () => {
    if (state.draggingTokenId) {
      state.draggingTokenId = null;
      svg.classList.remove('is-dragging');
      syncCurrentFrame();
    }
    if (state.erasing) {
      state.erasing = false;
    }
    if (state.drawingStroke) {
      if (state.drawingStroke.points.length >= 2) {
        state.strokes.push(state.drawingStroke);
      }
      state.drawingStroke = null;
      renderDrawings();
    }
  };

  svg.addEventListener('pointerup', endPointer);
  svg.addEventListener('pointercancel', endPointer);
}

/* ---------- Token Creation & Editing ---------- */
function addToken(type, team = 'red') {
  stopAnimation();
  const id = `${type}-${Date.now().toString(36)}`;
  let label = '';
  if (type === 'player') {
    const sameTeam = state.tokens.filter((t) => t.type === 'player' && t.team === team);
    label = String(sameTeam.length + 1);
  }
  const offset = (state.tokens.length % 5) * 18 - 36;
  const newToken = {
    id,
    type,
    team,
    label,
    x: 500 + offset,
    y: 310 + offset,
  };
  state.tokens.push(newToken);
  // Propagate new token to all frames so animation stays consistent
  state.frames.forEach((f) => f.push(clone(newToken)));
  state.selectedTokenId = id;
  setTool('move');
  renderTokens();
  showToast(type === 'cone' ? '已新增三角錐' : `已新增${team === 'red' ? '紅隊' : '藍隊'}隊員 ${label}`);
}

function openRenameModal(token) {
  $('renameInput').value = token.label || '';
  $('renameModal').classList.add('open');
  setTimeout(() => $('renameInput').focus(), 60);
}

/* ---------- Playbook Storage ---------- */
function loadSavedPlaysFromStorage() {
  try {
    const raw = localStorage.getItem(SAVED_PLAYS_KEY);
    state.savedPlays = raw ? JSON.parse(raw) : [];
  } catch {
    state.savedPlays = [];
  }
}

function persistSavedPlays() {
  try {
    localStorage.setItem(SAVED_PLAYS_KEY, JSON.stringify(state.savedPlays));
  } catch {
    showToast('瀏覽器儲存空間不足');
  }
}

function renderPlaybookModal() {
  const makePlayHtml = (p, canDelete) => {
    const court = getCourtById(p.courtId);
    return `
      <div class="play-item">
        <div class="play-item-info" data-open-play="${esc(p.id)}">
          <div class="play-item-title">${court.emoji} ${esc(p.name)}</div>
          <div class="play-item-meta">${court.name} · ${p.frames?.length || 1} 拍動畫 · ${p.strokes?.length || 0} 條戰術線</div>
        </div>
        <button class="pill-btn active" data-play-now="${esc(p.id)}" type="button" style="padding:5px 10px;font-size:12px;">▶ 載入</button>
        ${canDelete ? `<button class="pill-btn danger" data-del-play="${esc(p.id)}" type="button" style="padding:5px 8px;font-size:12px;">🗑</button>` : ''}
      </div>
    `;
  };

  $('presetPlaysList').innerHTML = PRESET_PLAYS.map((p) => makePlayHtml(p, false)).join('');
  $('savedPlaysList').innerHTML = state.savedPlays.length
    ? state.savedPlays.map((p) => makePlayHtml(p, true)).join('')
    : `<div style="text-align:center;color:var(--muted);padding:14px;font-size:13px;">尚未儲存自訂戰術，在上方輸入名稱就能保存！</div>`;

  const all = [...PRESET_PLAYS, ...state.savedPlays];
  const modal = $('playbookModal');

  modal.querySelectorAll('[data-open-play], [data-play-now]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.openPlay || el.dataset.playNow;
      const target = all.find((p) => p.id === id);
      if (target) {
        modal.classList.remove('open');
        loadPlay(target, target.frames?.length > 1);
        showToast(`已載入戰術「${target.name}」`);
      }
    });
  });

  modal.querySelectorAll('[data-del-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.savedPlays = state.savedPlays.filter((p) => p.id !== btn.dataset.delPlay);
      persistSavedPlays();
      renderPlaybookModal();
      showToast('已刪除戰術');
    });
  });
}

/* ---------- PNG Screenshot Export ---------- */
async function exportBoardPng() {
  stopAnimation();
  const prevSel = state.selectedTokenId;
  state.selectedTokenId = null;
  renderTokens();

  const cloneSvg = svg.cloneNode(true);
  cloneSvg.setAttribute('xmlns', SVG_NS);
  cloneSvg.setAttribute('width', '1500');
  cloneSvg.setAttribute('height', '930');
  const xml = new XMLSerializer().serializeToString(cloneSvg);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 930;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 1500, 930);
    URL.revokeObjectURL(url);

    const a = document.createElement('a');
    const court = getCourtById(state.courtId);
    a.download = `體育戰術板-${court.name}-${new Date().toISOString().slice(0, 10)}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('已下載高畫質戰術 PNG 圖片 📷');

    state.selectedTokenId = prevSel;
    renderTokens();
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast('圖片匯出失敗，請重試');
  };
  img.src = url;
}

/* ---------- Wake Lock (操場防休眠) ---------- */
async function toggleWakeLock() {
  const btn = $('wakeLockBtn');
  if (!('wakeLock' in navigator)) {
    showToast('此瀏覽器不支援自動防休眠，建議在手機設定延長螢幕時間');
    return;
  }
  if (state.wakeLockEnabled) {
    state.wakeLockEnabled = false;
    await state.wakeLock?.release().catch(() => {});
    state.wakeLock = null;
    btn.classList.remove('success');
    btn.textContent = '☀️ 防休眠';
    showToast('已關閉螢幕恆亮');
  } else {
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      state.wakeLockEnabled = true;
      btn.classList.add('success');
      btn.textContent = '☀️ 恆亮中';
      showToast('已開啟螢幕恆亮，操場講解不怕黑屏 ✓');
    } catch {
      showToast('無法開啟防休眠，請確認電池省電模式未阻擋');
    }
  }
}

document.addEventListener('visibilitychange', async () => {
  if (state.wakeLockEnabled && document.visibilityState === 'visible' && 'wakeLock' in navigator) {
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
    } catch {
      // ignore
    }
  }
});

/* ---------- Tool Switching ---------- */
function setTool(toolId) {
  state.tool = toolId;
  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === toolId);
  });
  svg.classList.toggle('mode-draw', ['arrow', 'dashed-arrow', 'freehand'].includes(toolId));
  svg.classList.toggle('mode-erase', toolId === 'erase');
  updateStageBadge();
}

/* ---------- Bind UI Controls ---------- */
function bindControls() {
  // Tools
  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => setTool(btn.dataset.tool));
  });

  // Colors
  document.querySelectorAll('.swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      state.color = sw.dataset.color;
      document.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('active', s === sw));
      if (state.tool === 'move' || state.tool === 'erase') {
        setTool('arrow');
      }
    });
  });

  // Undo & clear strokes
  $('undoBtn').addEventListener('click', () => {
    if (!state.strokes.length) {
      showToast('沒有可復原的線條');
      return;
    }
    state.strokes.pop();
    renderDrawings();
  });

  $('clearDrawBtn').addEventListener('click', () => {
    state.strokes = [];
    renderDrawings();
    showToast('已清除全部線條');
  });

  // Token buttons
  $('addRedBtn').addEventListener('click', () => addToken('player', 'red'));
  $('addBlueBtn').addEventListener('click', () => addToken('player', 'blue'));
  $('addConeBtn').addEventListener('click', () => addToken('cone'));
  $('resetCourtBtn').addEventListener('click', () => {
    loadCourt(state.courtId);
    showToast('已重設為標準隊形');
  });

  // Token quick edit bar
  $('renameTokenBtn').addEventListener('click', () => {
    const token = state.tokens.find((t) => t.id === state.selectedTokenId);
    if (token) openRenameModal(token);
  });

  $('deleteTokenBtn').addEventListener('click', () => {
    const id = state.selectedTokenId;
    if (!id) return;
    state.tokens = state.tokens.filter((t) => t.id !== id);
    state.frames = state.frames.map((f) => f.filter((t) => t.id !== id));
    state.selectedTokenId = null;
    renderTokens();
    showToast('已刪除物件');
  });

  // Rename Modal
  $('closeRenameBtn').addEventListener('click', () => $('renameModal').classList.remove('open'));
  $('renameForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = $('renameInput').value.trim();
    const id = state.selectedTokenId;
    if (!label || !id) return;
    const token = state.tokens.find((t) => t.id === id);
    if (token) token.label = label;
    state.frames.forEach((f) => {
      const ft = f.find((t) => t.id === id);
      if (ft) ft.label = label;
    });
    $('renameModal').classList.remove('open');
    renderTokens();
  });

  // Animation Controls
  const togglePlay = () => (state.isPlaying ? stopAnimation() : startAnimation());
  $('animPlayBtn').addEventListener('click', togglePlay);
  $('presentPlayBtn').addEventListener('click', togglePlay);

  $('addFrameBtn').addEventListener('click', () => {
    stopAnimation();
    const snapshot = clone(state.tokens);
    state.frames.push(snapshot);
    state.activeFrameIdx = state.frames.length - 1;
    renderFramesBar();
    showToast(`已記錄第 ${state.frames.length} 拍！接著拖曳隊員到下一個位置`);
  });

  $('animSpeedBtn').addEventListener('click', () => {
    const idx = SPEEDS.indexOf(state.animSpeed);
    state.animSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
    $('animSpeedBtn').textContent = `🐢 ${state.animSpeed}x`;
    showToast(`動畫速度：${state.animSpeed}x`);
  });

  $('animLoopBtn').addEventListener('click', () => {
    state.animLoop = !state.animLoop;
    $('animLoopBtn').classList.toggle('active', state.animLoop);
    $('animLoopBtn').textContent = state.animLoop ? '🔁 循環中' : '🔁 單次';
  });

  $('clearFramesBtn').addEventListener('click', () => {
    stopAnimation();
    state.frames = [clone(state.tokens)];
    state.activeFrameIdx = 0;
    renderFramesBar();
    showToast('已重置為 1 拍');
  });

  // Header Controls
  $('openPlaybookBtn').addEventListener('click', () => {
    renderPlaybookModal();
    $('playbookModal').classList.add('open');
  });
  $('closePlaybookBtn').addEventListener('click', () => $('playbookModal').classList.remove('open'));
  $('playbookModal').addEventListener('click', (e) => {
    if (e.target === $('playbookModal')) $('playbookModal').classList.remove('open');
  });

  $('savePlayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('playNameInput').value.trim();
    if (!name) return;
    syncCurrentFrame();
    const record = {
      id: `play-${Date.now()}`,
      name,
      courtId: state.courtId,
      strokes: clone(state.strokes),
      frames: clone(state.frames),
      savedAt: new Date().toISOString(),
    };
    state.savedPlays.unshift(record);
    persistSavedPlays();
    $('playNameInput').value = '';
    renderPlaybookModal();
    showToast(`💾 已儲存戰術「${name}」`);
  });

  $('exportPlaysJsonBtn').addEventListener('click', () => {
    const json = JSON.stringify({ app: '體育老師戰術畫板', plays: state.savedPlays }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `體育戰術本備份-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出戰術本備份檔 ✓');
  });

  $('importPlaysJsonInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed.plays)) {
        state.savedPlays = [...parsed.plays, ...state.savedPlays];
        persistSavedPlays();
        renderPlaybookModal();
        showToast(`已匯入 ${parsed.plays.length} 個戰術 ✓`);
      }
    } catch {
      showToast('備份檔格式不正確');
    }
    e.target.value = '';
  });

  $('exportPngBtn').addEventListener('click', exportBoardPng);
  $('wakeLockBtn').addEventListener('click', toggleWakeLock);

  // Present Mode (Full-Screen Board for Students)
  $('presentBtn').addEventListener('click', () => {
    document.body.classList.add('present-mode');
    document.documentElement.requestFullscreen?.().catch(() => {});
  });
  $('exitPresentBtn').addEventListener('click', () => {
    document.body.classList.remove('present-mode');
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    $('pwaInstallBtn').style.display = 'inline-flex';
  });
  $('pwaInstallBtn').addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    $('pwaInstallBtn').style.display = 'none';
  });
}

/* ---------- Service Worker ---------- */
function registerSW() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

/* ---------- Init ---------- */
function init() {
  initSvgDefs();
  loadSavedPlaysFromStorage();
  bindCanvasPointerEvents();
  bindControls();
  registerSW();

  // 開箱預設載入「躲避球內外場夾擊」動態示範，老師一打開點 ▶ 就能看動畫效果！
  loadPlay(PRESET_PLAYS[0], false);
}

init();
