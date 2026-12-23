/**
 * 台灣國小體育課 7 種標準場地定義（統一 1000 × 620 SVG 座標）
 * 包含：躲避球、籃球全場、籃球半場、排球、羽球、樂樂棒球、五人制足球
 * 每種場地附帶預設隊形、專屬球種，以及內建示範動態戰術。
 */

export const BOARD_W = 1000;
export const BOARD_H = 620;

export const COURTS = [
  {
    id: 'dodgeball',
    name: '躲避球',
    emoji: '🔴',
    ballEmoji: '🏐',
    ballColor: '#ff6b4a',
    bg: '#1c2b3a',
    description: '標準內外場（含中線、紅藍內場與四周外場區）',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#1e2d3d"/>
      <!-- 外場區（柔和灰藍底） -->
      <rect x="55" y="45" width="890" height="530" rx="8" fill="#2b4156" stroke="#f8fafc" stroke-width="4"/>
      <!-- 左半（紅隊內場）與右半（藍隊內場） -->
      <rect x="165" y="130" width="335" height="360" fill="#9e3e36" fill-opacity="0.34" stroke="#f8fafc" stroke-width="4"/>
      <rect x="500" y="130" width="335" height="360" fill="#2d6396" fill-opacity="0.34" stroke="#f8fafc" stroke-width="4"/>
      <!-- 外場中線分隔 -->
      <line x1="500" y1="45" x2="500" y2="575" stroke="#ffd43b" stroke-width="5" stroke-dasharray="12 8"/>
      <!-- 內場中線與跳球圈 -->
      <line x1="500" y1="130" x2="500" y2="490" stroke="#ffffff" stroke-width="5"/>
      <circle cx="500" cy="310" r="46" fill="none" stroke="#ffffff" stroke-width="3.5"/>
      <circle cx="500" cy="310" r="6" fill="#ffffff"/>
      <!-- 場地區域標籤（淡浮水印方便小朋友辨識） -->
      <text x="332" y="112" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="18" font-weight="700">藍隊外場</text>
      <text x="668" y="112" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="18" font-weight="700">紅隊外場</text>
      <text x="332" y="528" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="18" font-weight="700">藍隊外場</text>
      <text x="668" y="528" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="18" font-weight="700">紅隊外場</text>
      <text x="110" y="315" text-anchor="middle" fill="rgba(255,255,255,0.42)" font-size="17" font-weight="700">藍外</text>
      <text x="890" y="315" text-anchor="middle" fill="rgba(255,255,255,0.42)" font-size="17" font-weight="700">紅外</text>
    `,
    defaultTokens: [
      // 紅隊內場 5 + 外場 2
      { id: 'r1', type: 'player', team: 'red', label: '1', x: 430, y: 215 },
      { id: 'r2', type: 'player', team: 'red', label: '2', x: 430, y: 405 },
      { id: 'r3', type: 'player', team: 'red', label: '3', x: 325, y: 310 },
      { id: 'r4', type: 'player', team: 'red', label: '4', x: 230, y: 215 },
      { id: 'r5', type: 'player', team: 'red', label: '5', x: 230, y: 405 },
      { id: 'r6', type: 'player', team: 'red', label: '外1', x: 890, y: 310 },
      { id: 'r7', type: 'player', team: 'red', label: '外2', x: 675, y: 86 },
      // 藍隊內場 5 + 外場 2
      { id: 'b1', type: 'player', team: 'blue', label: '1', x: 570, y: 215 },
      { id: 'b2', type: 'player', team: 'blue', label: '2', x: 570, y: 405 },
      { id: 'b3', type: 'player', team: 'blue', label: '3', x: 675, y: 310 },
      { id: 'b4', type: 'player', team: 'blue', label: '4', x: 770, y: 215 },
      { id: 'b5', type: 'player', team: 'blue', label: '5', x: 770, y: 405 },
      { id: 'b6', type: 'player', team: 'blue', label: '外1', x: 110, y: 310 },
      { id: 'b7', type: 'player', team: 'blue', label: '外2', x: 325, y: 534 },
      { id: 'ball', type: 'ball', label: '球', x: 455, y: 245 },
    ],
  },
  {
    id: 'basketball-half',
    name: '籃球半場',
    emoji: '🏀',
    ballEmoji: '🏀',
    ballColor: '#f97316',
    bg: '#b97b42',
    description: '進攻戰術、擋拆配合、3對3 鬥牛最清晰',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#2c241e"/>
      <!-- 楓木地板漸層與線條 -->
      <rect x="65" y="34" width="870" height="552" rx="6" fill="#c78b4e" stroke="#ffffff" stroke-width="5"/>
      <!-- 禁區油漆區 -->
      <rect x="372" y="34" width="256" height="252" fill="#9a4332" fill-opacity="0.72" stroke="#ffffff" stroke-width="4"/>
      <!-- 罰球圈 -->
      <path d="M 412 286 A 88 88 0 0 0 588 286" fill="none" stroke="#ffffff" stroke-width="4"/>
      <path d="M 412 286 A 88 88 0 0 1 588 286" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 10"/>
      <!-- 三分線 -->
      <line x1="142" y1="34" x2="142" y2="178" stroke="#ffffff" stroke-width="4"/>
      <line x1="858" y1="34" x2="858" y2="178" stroke="#ffffff" stroke-width="4"/>
      <path d="M 142 178 A 368 358 0 0 0 858 178" fill="none" stroke="#ffffff" stroke-width="4"/>
      <!-- 籃板與籃框 -->
      <line x1="454" y1="68" x2="546" y2="68" stroke="#ffffff" stroke-width="6"/>
      <circle cx="500" cy="92" r="14" fill="none" stroke="#ff6b35" stroke-width="5"/>
      <!-- 免責區半圓 -->
      <path d="M 442 92 A 58 58 0 0 0 558 92" fill="none" stroke="#ffffff" stroke-width="3"/>
      <!-- 半場中圈弧線 -->
      <path d="M 412 586 A 88 88 0 0 1 588 586" fill="none" stroke="#ffffff" stroke-width="4"/>
    `,
    defaultTokens: [
      { id: 'r1', type: 'player', team: 'red', label: '1', x: 500, y: 470 },
      { id: 'r2', type: 'player', team: 'red', label: '2', x: 220, y: 345 },
      { id: 'r3', type: 'player', team: 'red', label: '3', x: 780, y: 345 },
      { id: 'r4', type: 'player', team: 'red', label: '4', x: 350, y: 230 },
      { id: 'r5', type: 'player', team: 'red', label: '5', x: 650, y: 230 },
      { id: 'b1', type: 'player', team: 'blue', label: 'D1', x: 500, y: 385 },
      { id: 'b2', type: 'player', team: 'blue', label: 'D2', x: 290, y: 295 },
      { id: 'b3', type: 'player', team: 'blue', label: 'D3', x: 710, y: 295 },
      { id: 'b4', type: 'player', team: 'blue', label: 'D4', x: 405, y: 195 },
      { id: 'b5', type: 'player', team: 'blue', label: 'D5', x: 595, y: 195 },
      { id: 'ball', type: 'ball', label: '球', x: 536, y: 454 },
    ],
  },
  {
    id: 'basketball-full',
    name: '籃球全場',
    emoji: '🏀',
    ballEmoji: '🏀',
    ballColor: '#f97316',
    bg: '#b97b42',
    description: '全場快攻、發球戰術與回防站位',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#2c241e"/>
      <rect x="46" y="54" width="908" height="512" rx="6" fill="#c78b4e" stroke="#ffffff" stroke-width="5"/>
      <!-- 中線與中圈 -->
      <line x1="500" y1="54" x2="500" y2="566" stroke="#ffffff" stroke-width="4"/>
      <circle cx="500" cy="310" r="64" fill="#9a4332" fill-opacity="0.35" stroke="#ffffff" stroke-width="4"/>
      <!-- 左半場禁區、罰球圈、三分線 -->
      <rect x="46" y="218" width="186" height="184" fill="#9a4332" fill-opacity="0.72" stroke="#ffffff" stroke-width="4"/>
      <path d="M 232 246 A 64 64 0 0 1 232 374" fill="none" stroke="#ffffff" stroke-width="4"/>
      <line x1="46" y1="104" x2="122" y2="104" stroke="#ffffff" stroke-width="4"/>
      <line x1="46" y1="516" x2="122" y2="516" stroke="#ffffff" stroke-width="4"/>
      <path d="M 122 104 A 208 206 0 0 1 122 516" fill="none" stroke="#ffffff" stroke-width="4"/>
      <line x1="76" y1="278" x2="76" y2="342" stroke="#ffffff" stroke-width="5"/>
      <circle cx="94" cy="310" r="11" fill="none" stroke="#ff6b35" stroke-width="4"/>
      <!-- 右半場禁區、罰球圈、三分線 -->
      <rect x="768" y="218" width="186" height="184" fill="#2d6396" fill-opacity="0.72" stroke="#ffffff" stroke-width="4"/>
      <path d="M 768 246 A 64 64 0 0 0 768 374" fill="none" stroke="#ffffff" stroke-width="4"/>
      <line x1="878" y1="104" x2="954" y2="104" stroke="#ffffff" stroke-width="4"/>
      <line x1="878" y1="516" x2="954" y2="516" stroke="#ffffff" stroke-width="4"/>
      <path d="M 878 104 A 208 206 0 0 0 878 516" fill="none" stroke="#ffffff" stroke-width="4"/>
      <line x1="924" y1="278" x2="924" y2="342" stroke="#ffffff" stroke-width="5"/>
      <circle cx="906" cy="310" r="11" fill="none" stroke="#ff6b35" stroke-width="4"/>
    `,
    defaultTokens: [
      { id: 'r1', type: 'player', team: 'red', label: '1', x: 350, y: 310 },
      { id: 'r2', type: 'player', team: 'red', label: '2', x: 280, y: 150 },
      { id: 'r3', type: 'player', team: 'red', label: '3', x: 280, y: 470 },
      { id: 'r4', type: 'player', team: 'red', label: '4', x: 185, y: 215 },
      { id: 'r5', type: 'player', team: 'red', label: '5', x: 185, y: 405 },
      { id: 'b1', type: 'player', team: 'blue', label: '1', x: 650, y: 310 },
      { id: 'b2', type: 'player', team: 'blue', label: '2', x: 720, y: 150 },
      { id: 'b3', type: 'player', team: 'blue', label: '3', x: 720, y: 470 },
      { id: 'b4', type: 'player', team: 'blue', label: '4', x: 815, y: 215 },
      { id: 'b5', type: 'player', team: 'blue', label: '5', x: 815, y: 405 },
      { id: 'ball', type: 'ball', label: '球', x: 500, y: 310 },
    ],
  },
  {
    id: 'volleyball',
    name: '排球',
    emoji: '🏐',
    ballEmoji: '🏐',
    ballColor: '#facc15',
    bg: '#1f5e6e',
    description: '含中網、3公尺攻擊線與 1–6 號輪轉站位',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#184a57"/>
      <!-- 球場橘黃木色 -->
      <rect x="100" y="90" width="800" height="440" fill="#d98e46" stroke="#ffffff" stroke-width="5"/>
      <!-- 前排攻擊區微深色 -->
      <rect x="366" y="90" width="134" height="440" fill="#c47835"/>
      <rect x="500" y="90" width="134" height="440" fill="#c47835"/>
      <!-- 3公尺攻擊線 -->
      <line x1="366" y1="90" x2="366" y2="530" stroke="#ffffff" stroke-width="4"/>
      <line x1="634" y1="90" x2="634" y2="530" stroke="#ffffff" stroke-width="4"/>
      <!-- 中網 -->
      <line x1="500" y1="64" x2="500" y2="556" stroke="#ffffff" stroke-width="8"/>
      <line x1="500" y1="64" x2="500" y2="556" stroke="#184a57" stroke-width="3" stroke-dasharray="10 8"/>
      <!-- 網柱 -->
      <circle cx="500" cy="64" r="9" fill="#ffd43b" stroke="#184a57" stroke-width="2"/>
      <circle cx="500" cy="556" r="9" fill="#ffd43b" stroke="#184a57" stroke-width="2"/>
      <!-- 區域號淡浮水印 -->
      <text x="433" y="160" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">4</text>
      <text x="433" y="318" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">3</text>
      <text x="433" y="476" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">2</text>
      <text x="233" y="160" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">5</text>
      <text x="233" y="318" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">6</text>
      <text x="233" y="476" text-anchor="middle" fill="rgba(255,255,255,0.28)" font-size="24" font-weight="700">1</text>
    `,
    defaultTokens: [
      { id: 'r1', type: 'player', team: 'red', label: '1', x: 210, y: 450 },
      { id: 'r2', type: 'player', team: 'red', label: '2', x: 425, y: 450 },
      { id: 'r3', type: 'player', team: 'red', label: '3', x: 425, y: 310 },
      { id: 'r4', type: 'player', team: 'red', label: '4', x: 425, y: 170 },
      { id: 'r5', type: 'player', team: 'red', label: '5', x: 210, y: 170 },
      { id: 'r6', type: 'player', team: 'red', label: '6', x: 210, y: 310 },
      { id: 'b1', type: 'player', team: 'blue', label: '1', x: 790, y: 170 },
      { id: 'b2', type: 'player', team: 'blue', label: '2', x: 575, y: 170 },
      { id: 'b3', type: 'player', team: 'blue', label: '3', x: 575, y: 310 },
      { id: 'b4', type: 'player', team: 'blue', label: '4', x: 575, y: 450 },
      { id: 'b5', type: 'player', team: 'blue', label: '5', x: 790, y: 450 },
      { id: 'b6', type: 'player', team: 'blue', label: '6', x: 790, y: 310 },
      { id: 'ball', type: 'ball', label: '球', x: 462, y: 290 },
    ],
  },
  {
    id: 'badminton',
    name: '羽球',
    emoji: '🏸',
    ballEmoji: '🏸',
    ballColor: '#f8fafc',
    bg: '#145239',
    description: '單雙打邊線、發球區與前發球線',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#103d2c"/>
      <rect x="80" y="90" width="840" height="440" fill="#1f7a53" stroke="#ffffff" stroke-width="4.5"/>
      <!-- 單打邊線 -->
      <line x1="80" y1="132" x2="920" y2="132" stroke="#ffffff" stroke-width="3.5"/>
      <line x1="80" y1="488" x2="920" y2="488" stroke="#ffffff" stroke-width="3.5"/>
      <!-- 雙打後發球線 -->
      <line x1="138" y1="90" x2="138" y2="530" stroke="#ffffff" stroke-width="3.5"/>
      <line x1="862" y1="90" x2="862" y2="530" stroke="#ffffff" stroke-width="3.5"/>
      <!-- 前發球線 -->
      <line x1="372" y1="90" x2="372" y2="530" stroke="#ffffff" stroke-width="3.5"/>
      <line x1="628" y1="90" x2="628" y2="530" stroke="#ffffff" stroke-width="3.5"/>
      <!-- 左右發球中線 -->
      <line x1="80" y1="310" x2="372" y2="310" stroke="#ffffff" stroke-width="3.5"/>
      <line x1="628" y1="310" x2="920" y2="310" stroke="#ffffff" stroke-width="3.5"/>
      <!-- 中網 -->
      <line x1="500" y1="74" x2="500" y2="546" stroke="#ffd43b" stroke-width="6"/>
    `,
    defaultTokens: [
      { id: 'r1', type: 'player', team: 'red', label: '前', x: 340, y: 310 },
      { id: 'r2', type: 'player', team: 'red', label: '後', x: 195, y: 310 },
      { id: 'b1', type: 'player', team: 'blue', label: '左', x: 700, y: 215 },
      { id: 'b2', type: 'player', team: 'blue', label: '右', x: 700, y: 405 },
      { id: 'ball', type: 'ball', label: '球', x: 382, y: 280 },
    ],
  },
  {
    id: 'teeball',
    name: '樂樂棒球',
    emoji: '⚾',
    ballEmoji: '⚾',
    ballColor: '#ffffff',
    bg: '#1c5c34',
    description: '台灣國小必教！含本壘、一二三壘、內野紅土與外野草地',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#174a2b"/>
      <!-- 外野大扇形草地 -->
      <path d="M 500 568 L 95 163 A 572 572 0 0 1 905 163 Z" fill="#2d7a47" stroke="#ffffff" stroke-width="4.5"/>
      <!-- 內野紅土扇區 -->
      <path d="M 500 568 L 285 353 A 304 304 0 0 1 715 353 Z" fill="#b97848"/>
      <!-- 內野鑽石草地 -->
      <polygon points="500,520 645,375 500,230 355,375" fill="#32874f" stroke="#ffffff" stroke-width="3.5"/>
      <!-- 邊線延長 -->
      <line x1="500" y1="548" x2="95" y2="163" stroke="#ffffff" stroke-width="4"/>
      <line x1="500" y1="548" x2="905" y2="163" stroke="#ffffff" stroke-width="4"/>
      <!-- 投手區 -->
      <circle cx="500" cy="375" r="26" fill="#b97848" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="486" y="372" width="28" height="6" fill="#ffffff"/>
      <!-- 本壘區與一二三壘包 -->
      <circle cx="500" cy="542" r="32" fill="#b97848"/>
      <polygon points="500,554 512,542 512,530 488,530 488,542" fill="#ffffff"/>
      <rect x="635" y="365" width="20" height="20" transform="rotate(45 645 375)" fill="#ffffff"/>
      <rect x="490" y="220" width="20" height="20" transform="rotate(45 500 230)" fill="#ffffff"/>
      <rect x="345" y="365" width="20" height="20" transform="rotate(45 355 375)" fill="#ffffff"/>
      <!-- 壘包文字提示 -->
      <text x="688" y="382" fill="rgba(255,255,255,0.75)" font-size="16" font-weight="700">一壘</text>
      <text x="500" y="204" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-size="16" font-weight="700">二壘</text>
      <text x="312" y="382" text-anchor="end" fill="rgba(255,255,255,0.75)" font-size="16" font-weight="700">三壘</text>
      <text x="500" y="596" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-size="16" font-weight="700">本壘 / 打擊座</text>
    `,
    defaultTokens: [
      // 守方藍隊（9人）
      { id: 'b1', type: 'player', team: 'blue', label: '投', x: 500, y: 375 },
      { id: 'b2', type: 'player', team: 'blue', label: '捕', x: 500, y: 575 },
      { id: 'b3', type: 'player', team: 'blue', label: '一', x: 645, y: 345 },
      { id: 'b4', type: 'player', team: 'blue', label: '二', x: 585, y: 245 },
      { id: 'b5', type: 'player', team: 'blue', label: '游', x: 415, y: 245 },
      { id: 'b6', type: 'player', team: 'blue', label: '三', x: 355, y: 345 },
      { id: 'b7', type: 'player', team: 'blue', label: '左', x: 295, y: 155 },
      { id: 'b8', type: 'player', team: 'blue', label: '中', x: 500, y: 105 },
      { id: 'b9', type: 'player', team: 'blue', label: '右', x: 705, y: 155 },
      // 攻方紅隊（打者＋跑者）
      { id: 'r1', type: 'player', team: 'red', label: '打', x: 468, y: 538 },
      { id: 'r2', type: 'player', team: 'red', label: '跑', x: 660, y: 392 },
      { id: 'ball', type: 'ball', label: '球', x: 500, y: 530 },
    ],
  },
  {
    id: 'soccer',
    name: '五人制足球',
    emoji: '⚽',
    ballEmoji: '⚽',
    ballColor: '#ffffff',
    bg: '#1c6b3a',
    description: '國小五人制／八人制足球場、球門與禁區',
    svg: `
      <rect x="0" y="0" width="1000" height="620" fill="#174f2c"/>
      <!-- 雙色草皮條紋 -->
      <rect x="52" y="54" width="896" height="512" fill="#237a43"/>
      <rect x="164" y="54" width="112" height="512" fill="#28874b"/>
      <rect x="388" y="54" width="112" height="512" fill="#28874b"/>
      <rect x="612" y="54" width="112" height="512" fill="#28874b"/>
      <rect x="836" y="54" width="112" height="512" fill="#28874b"/>
      <!-- 球場外框 -->
      <rect x="52" y="54" width="896" height="512" fill="none" stroke="#ffffff" stroke-width="5"/>
      <!-- 中線與中圈 -->
      <line x1="500" y1="54" x2="500" y2="566" stroke="#ffffff" stroke-width="4"/>
      <circle cx="500" cy="310" r="72" fill="none" stroke="#ffffff" stroke-width="4"/>
      <circle cx="500" cy="310" r="6" fill="#ffffff"/>
      <!-- 左禁區與球門 -->
      <path d="M 52 175 L 145 175 A 135 135 0 0 1 145 445 L 52 445" fill="none" stroke="#ffffff" stroke-width="4"/>
      <rect x="24" y="250" width="28" height="120" fill="rgba(255,255,255,0.16)" stroke="#ffffff" stroke-width="4"/>
      <circle cx="178" cy="310" r="5" fill="#ffffff"/>
      <!-- 右禁區與球門 -->
      <path d="M 948 175 L 855 175 A 135 135 0 0 0 855 445 L 948 445" fill="none" stroke="#ffffff" stroke-width="4"/>
      <rect x="948" y="250" width="28" height="120" fill="rgba(255,255,255,0.16)" stroke="#ffffff" stroke-width="4"/>
      <circle cx="822" cy="310" r="5" fill="#ffffff"/>
    `,
    defaultTokens: [
      { id: 'r1', type: 'player', team: 'red', label: 'GK', x: 96, y: 310 },
      { id: 'r2', type: 'player', team: 'red', label: '2', x: 245, y: 310 },
      { id: 'r3', type: 'player', team: 'red', label: '3', x: 365, y: 165 },
      { id: 'r4', type: 'player', team: 'red', label: '4', x: 365, y: 455 },
      { id: 'r5', type: 'player', team: 'red', label: '5', x: 465, y: 310 },
      { id: 'b1', type: 'player', team: 'blue', label: 'GK', x: 904, y: 310 },
      { id: 'b2', type: 'player', team: 'blue', label: '2', x: 755, y: 310 },
      { id: 'b3', type: 'player', team: 'blue', label: '3', x: 635, y: 165 },
      { id: 'b4', type: 'player', team: 'blue', label: '4', x: 635, y: 455 },
      { id: 'b5', type: 'player', team: 'blue', label: '5', x: 535, y: 310 },
      { id: 'ball', type: 'ball', label: '球', x: 500, y: 310 },
    ],
  },
];

export function getCourtById(id) {
  return COURTS.find((c) => c.id === id) || COURTS[0];
}

/**
 * 內建 3 個台灣國小體育課示範動態戰術（開箱即可按 ▶ 播放動畫給小朋友看）
 */
export const PRESET_PLAYS = [
  {
    id: 'preset-dodgeball-pinch',
    name: '示範：躲避球內外場夾擊',
    courtId: 'dodgeball',
    isPreset: true,
    strokes: [
      { type: 'dashed-arrow', color: '#ffd43b', width: 5, points: [{ x: 450, y: 245 }, { x: 875, y: 300 }] },
      { type: 'dashed-arrow', color: '#ff5c5c', width: 5, points: [{ x: 875, y: 300 }, { x: 690, y: 310 }] },
    ],
    frames: [
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 430, y: 235 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 430, y: 405 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 315, y: 310 },
        { id: 'r6', type: 'player', team: 'red', label: '外1', x: 890, y: 310 },
        { id: 'r7', type: 'player', team: 'red', label: '外2', x: 675, y: 86 },
        { id: 'b1', type: 'player', team: 'blue', label: '1', x: 585, y: 235 },
        { id: 'b2', type: 'player', team: 'blue', label: '2', x: 605, y: 390 },
        { id: 'b3', type: 'player', team: 'blue', label: '3', x: 690, y: 310 },
        { id: 'b4', type: 'player', team: 'blue', label: '4', x: 765, y: 255 },
        { id: 'ball', type: 'ball', label: '球', x: 455, y: 245 },
      ],
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 465, y: 250 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 455, y: 395 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 340, y: 310 },
        { id: 'r6', type: 'player', team: 'red', label: '外1', x: 880, y: 295 },
        { id: 'r7', type: 'player', team: 'red', label: '外2', x: 735, y: 86 },
        { id: 'b1', type: 'player', team: 'blue', label: '1', x: 695, y: 245 },
        { id: 'b2', type: 'player', team: 'blue', label: '2', x: 710, y: 380 },
        { id: 'b3', type: 'player', team: 'blue', label: '3', x: 755, y: 310 },
        { id: 'b4', type: 'player', team: 'blue', label: '4', x: 795, y: 290 },
        { id: 'ball', type: 'ball', label: '球', x: 865, y: 295 },
      ],
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 465, y: 250 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 455, y: 395 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 340, y: 310 },
        { id: 'r6', type: 'player', team: 'red', label: '外1', x: 865, y: 295 },
        { id: 'r7', type: 'player', team: 'red', label: '外2', x: 735, y: 86 },
        { id: 'b1', type: 'player', team: 'blue', label: '1', x: 560, y: 215 },
        { id: 'b2', type: 'player', team: 'blue', label: '2', x: 575, y: 410 },
        { id: 'b3', type: 'player', team: 'blue', label: '3', x: 650, y: 310 },
        { id: 'b4', type: 'player', team: 'blue', label: '4', x: 685, y: 270 },
        { id: 'ball', type: 'ball', label: '球', x: 685, y: 275 },
      ],
    ],
  },
  {
    id: 'preset-bball-pickroll',
    name: '示範：籃球半場擋拆切入',
    courtId: 'basketball-half',
    isPreset: true,
    strokes: [
      { type: 'arrow', color: '#ffd43b', width: 5, points: [{ x: 355, y: 245 }, { x: 455, y: 375 }] },
      { type: 'arrow', color: '#ffffff', width: 5, points: [{ x: 500, y: 468 }, { x: 390, y: 350 }, { x: 430, y: 185 }] },
      { type: 'dashed-arrow', color: '#38bdf8', width: 5, points: [{ x: 435, y: 195 }, { x: 530, y: 155 }] },
    ],
    frames: [
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 500, y: 470 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 205, y: 345 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 795, y: 345 },
        { id: 'r4', type: 'player', team: 'red', label: '4', x: 355, y: 245 },
        { id: 'b1', type: 'player', team: 'blue', label: 'D1', x: 500, y: 390 },
        { id: 'b2', type: 'player', team: 'blue', label: 'D2', x: 275, y: 300 },
        { id: 'b3', type: 'player', team: 'blue', label: 'D3', x: 720, y: 300 },
        { id: 'b4', type: 'player', team: 'blue', label: 'D4', x: 410, y: 215 },
        { id: 'ball', type: 'ball', label: '球', x: 532, y: 458 },
      ],
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 425, y: 390 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 185, y: 290 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 810, y: 290 },
        { id: 'r4', type: 'player', team: 'red', label: '4', x: 462, y: 382 },
        { id: 'b1', type: 'player', team: 'blue', label: 'D1', x: 505, y: 375 },
        { id: 'b2', type: 'player', team: 'blue', label: 'D2', x: 255, y: 270 },
        { id: 'b3', type: 'player', team: 'blue', label: 'D3', x: 735, y: 270 },
        { id: 'b4', type: 'player', team: 'blue', label: 'D4', x: 435, y: 285 },
        { id: 'ball', type: 'ball', label: '球', x: 400, y: 368 },
      ],
      [
        { id: 'r1', type: 'player', team: 'red', label: '1', x: 420, y: 205 },
        { id: 'r2', type: 'player', team: 'red', label: '2', x: 175, y: 180 },
        { id: 'r3', type: 'player', team: 'red', label: '3', x: 825, y: 180 },
        { id: 'r4', type: 'player', team: 'red', label: '4', x: 535, y: 155 },
        { id: 'b1', type: 'player', team: 'blue', label: 'D1', x: 480, y: 275 },
        { id: 'b2', type: 'player', team: 'blue', label: 'D2', x: 255, y: 195 },
        { id: 'b3', type: 'player', team: 'blue', label: 'D3', x: 735, y: 195 },
        { id: 'b4', type: 'player', team: 'blue', label: 'D4', x: 450, y: 175 },
        { id: 'ball', type: 'ball', label: '球', x: 545, y: 132 },
      ],
    ],
  },
  {
    id: 'preset-teeball-1b',
    name: '示範：樂樂棒球內野傳一壘補位',
    courtId: 'teeball',
    isPreset: true,
    strokes: [
      { type: 'dashed-arrow', color: '#ffd43b', width: 5, points: [{ x: 500, y: 526 }, { x: 422, y: 268 }] },
      { type: 'dashed-arrow', color: '#38bdf8', width: 5, points: [{ x: 422, y: 268 }, { x: 642, y: 372 }] },
      { type: 'arrow', color: '#ff5c5c', width: 5, points: [{ x: 472, y: 535 }, { x: 635, y: 385 }] },
    ],
    frames: [
      [
        { id: 'b1', type: 'player', team: 'blue', label: '投', x: 500, y: 375 },
        { id: 'b2', type: 'player', team: 'blue', label: '捕', x: 500, y: 575 },
        { id: 'b3', type: 'player', team: 'blue', label: '一', x: 645, y: 345 },
        { id: 'b4', type: 'player', team: 'blue', label: '二', x: 585, y: 245 },
        { id: 'b5', type: 'player', team: 'blue', label: '游', x: 415, y: 245 },
        { id: 'b6', type: 'player', team: 'blue', label: '三', x: 355, y: 345 },
        { id: 'b9', type: 'player', team: 'blue', label: '右', x: 710, y: 165 },
        { id: 'r1', type: 'player', team: 'red', label: '打', x: 468, y: 538 },
        { id: 'ball', type: 'ball', label: '球', x: 500, y: 530 },
      ],
      [
        { id: 'b1', type: 'player', team: 'blue', label: '投', x: 545, y: 375 },
        { id: 'b2', type: 'player', team: 'blue', label: '捕', x: 545, y: 515 },
        { id: 'b3', type: 'player', team: 'blue', label: '一', x: 645, y: 375 },
        { id: 'b4', type: 'player', team: 'blue', label: '二', x: 510, y: 235 },
        { id: 'b5', type: 'player', team: 'blue', label: '游', x: 422, y: 270 },
        { id: 'b6', type: 'player', team: 'blue', label: '三', x: 365, y: 355 },
        { id: 'b9', type: 'player', team: 'blue', label: '右', x: 725, y: 315 },
        { id: 'r1', type: 'player', team: 'red', label: '打', x: 570, y: 445 },
        { id: 'ball', type: 'ball', label: '球', x: 426, y: 275 },
      ],
      [
        { id: 'b1', type: 'player', team: 'blue', label: '投', x: 585, y: 375 },
        { id: 'b2', type: 'player', team: 'blue', label: '捕', x: 585, y: 465 },
        { id: 'b3', type: 'player', team: 'blue', label: '一', x: 645, y: 375 },
        { id: 'b4', type: 'player', team: 'blue', label: '二', x: 500, y: 232 },
        { id: 'b5', type: 'player', team: 'blue', label: '游', x: 432, y: 278 },
        { id: 'b6', type: 'player', team: 'blue', label: '三', x: 365, y: 355 },
        { id: 'b9', type: 'player', team: 'blue', label: '右', x: 720, y: 365 },
        { id: 'r1', type: 'player', team: 'red', label: '打', x: 632, y: 386 },
        { id: 'ball', type: 'ball', label: '球', x: 645, y: 372 },
      ],
    ],
  },
];
