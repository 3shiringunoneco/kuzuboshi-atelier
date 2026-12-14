let opIndex = 0;
const opOverlay = document.getElementById('opening-overlay');
const opSpeakerEl = document.getElementById('op-speaker-name');
const opTextEl = document.getElementById('op-text');
const opHintEl = document.getElementById('op-hint');
function startOpening() { opIndex = 0; opOverlay.style.display = 'flex'; renderOpeningStep(); }
function renderOpeningStep() {
  const step = OPENING_SCRIPT[opIndex];
  opSpeakerEl.textContent = step.speaker;
  opTextEl.textContent = step.text;
  opHintEl.textContent = (opIndex === OPENING_SCRIPT.length - 1) ? 'タップしてアトリエを始める ✦' : 'タップして次へ ▾ (' + (opIndex + 1) + '/' + OPENING_SCRIPT.length + ')';
}
opOverlay.addEventListener('click', (e) => {
  if (e.target.id === 'btn-skip-op') return;
  opIndex++;
  if (opIndex >= OPENING_SCRIPT.length) opOverlay.style.display = 'none';
  else renderOpeningStep();
});
document.getElementById('btn-skip-op').addEventListener('click', () => { opOverlay.style.display = 'none'; });
let edIndex = 0;
const edOverlay = document.getElementById('ending-overlay');
const edSpeakerEl = document.getElementById('ed-speaker-name');
const edTextEl = document.getElementById('ed-text');
const edHintEl = document.getElementById('ed-hint');
const edSummaryEl = document.getElementById('ed-clear-summary');
const edButtonsEl = document.getElementById('ed-end-buttons');
function startEnding() {
  if (state.hasSeenEnding) return;
  state.hasSeenEnding = true;
  saveGame();
  edIndex = 0;
  edSummaryEl.style.display = 'none';
  edButtonsEl.style.display = 'none';
  document.getElementById('ed-footer-hint').style.display = 'flex';
  edOverlay.style.display = 'flex';
  renderEndingStep();
}
function renderEndingStep() {
  const step = ENDING_SCRIPT[edIndex];
  edSpeakerEl.textContent = step.speaker;
  edTextEl.textContent = step.text;
  if (edIndex === ENDING_SCRIPT.length - 1) {
    document.getElementById('ed-footer-hint').style.display = 'none';
    edSummaryEl.style.display = 'block';
    edButtonsEl.style.display = 'flex';
    document.getElementById('ed-clear-days').textContent = state.day;
    document.getElementById('ed-clear-money').textContent = state.money.toLocaleString();
  } else {
    edHintEl.textContent = 'タップして次へ ▾ (' + (edIndex + 1) + '/' + ENDING_SCRIPT.length + ')';
  }
}
edOverlay.addEventListener('click', (e) => {
  if (e.target.tagName === 'BUTTON') return;
  if (edIndex < ENDING_SCRIPT.length - 1) { edIndex++; renderEndingStep(); }
});
document.getElementById('btn-ed-continue').addEventListener('click', () => {
  edOverlay.style.display = 'none';
  el.dialogueText.textContent = 'くずぼし「これからも『くずぼしのアトリエ』、みんなで楽しく続けていきましょうねっ！」';
});
document.getElementById('btn-ed-restart').addEventListener('click', () => {
  edOverlay.style.display = 'none';
  document.getElementById('btn-hard-reset').click();
});

const RESULT_SKITS = [
 {id:1, title:"今日も一日お疲れさま", chars:["くずぼし","くずのは"], lines:["今日の作業も、ひとまず終わりましたね","うん","明日の準備も済みましたし、今日はゆっくりできそうです！","その前に片付け"]},
 {id:2, title:"お掃除", chars:["くずぼし","くずのは"], lines:["今日はアトリエを少し掃除しましょうか","もう半分終わった","早いですね。私も手伝います！","じゃあ、残り半分"]},
 {id:3, title:"お昼ごはん", chars:["くずぼし","宮瀬"], condition:"miyaseHome", lines:["ししょー、お昼はまだですか？","まだ","でしたら、一緒に食べませんか？ ちょうど作ったところです！","それなら食べる"]},
 {id:4, title:"ちょっと休憩", chars:["くずぼし","くずのは"], lines:["少し休憩にしませんか？","疲れた？","少しだけ。お茶を淹れてきますね","自分の分も"]},
 {id:5, title:"師匠の帰宅", chars:["くずぼし","宮瀬","くずのは"], condition:"miyaseReturned", lines:["ししょー、お帰りなさい！ 今回は長い旅でしたね","まあ、ちょっとね","お疲れでしょうし、お茶を用意します","その前に荷物。玄関を塞いでる"]},
 {id:6, title:"道具の片付け", chars:["くずぼし","くずのは"], lines:["使った道具は、きちんと元の場所に戻しておきましょう","それ、くずぼしの分","……あれ、どうして分かったんですか？","散らかし方に見覚えがある"]},
 {id:7, title:"買い置きの補充", chars:["くずぼし","くずのは"], event:"stock", lines:["食材や日用品が、そろそろ少なくなってきましたね","買い足しておいた。400G","ありがとうございます。これでしばらく困りませんね","次は切らす前に気づいて"]},
 {id:8, title:"棚の修繕", chars:["くずぼし","くずのは"], event:"shelfRepair", lines:["この棚、少し傾いていませんか？","直しておいた。部品代は500G","助かりました。これで安心して使えます！","重いものを詰めすぎないで"]},
 {id:9, title:"お客さん", chars:["くずぼし","くずのは"], lines:["今日は新しいお客さんがいらっしゃいました！","何を買っていった？","いくつか商品を見て、気に入ったものを選んでくださいました","また来るといいね"]},
 {id:10, title:"思いがけないお礼", chars:["くずぼし","くずのは"], event:"thanks", lines:["この前のお手伝い、お礼をいただきました！","500G。思ったより多い","喜んでもらえたなら、よかったです","帳簿につけておく"]},
 {id:11, title:"商品の並べ方", chars:["くずぼし","くずのは"], lines:["商品の並べ方を少し変えてみました","前より見やすい","手に取ってもらいやすくなるといいですね！","しばらくこれで様子見"]},
 {id:12, title:"お釣りの行方", chars:["くずぼし","くずのは"], event:"refund", lines:["以前の精算分について、返金がありました","差額の300G。確認しておいた","きちんと確認しておいてよかったですね","帳簿にも反映済み"]},
 {id:13, title:"次の商品", chars:["くずぼし","宮瀬"], lines:["ししょー、次はどんな商品を作るのがよいでしょうか？","売れそうなもの","それが分かれば、悩まないんですけどね","じゃあ、悩んで"]},
 {id:14, title:"売上の確認", chars:["くずぼし","くずのは"], lines:["今日の売上、確認してもらえますか？","もう終わった","ありがとうございます。私も数字を見ておきますね","間違えないように"]},
 {id:15, title:"明日の準備", chars:["くずぼし","くずのは"], lines:["明日の分も、今のうちに用意しておきましょう！","作る数は考えて","今日は売れ行きを見ながら調整します","前回もそう言ってた"]},
 {id:16, title:"酒場のツケ", chars:["くずのは","宮瀬"], event:"tavern", lines:["おししょー、酒場のツケ","ん。いくら？","700G。忘れないうちに払って","覚えてたんだ"]},
 {id:17, title:"帳簿の確認", chars:["くずぼし","くずのは"], lines:["帳簿の確認をしておきましょうか","まとめてある","いつもありがとうございます。私も確認しますね","じゃあ、読み上げて"]},
 {id:18, title:"アトリエの借金", chars:["くずぼし","くずのは"], lines:["アトリエを買うときに借りたお金、まだ返していかないといけませんね","50万G。なかなかの額","少しずつでも、きちんと返していきましょう！","まずは今日の収支から"]},
 {id:19, title:"お金の使い道", chars:["くずぼし","宮瀬","くずのは"], lines:["必要なものと、そうでないもの。買う前に考えないといけませんね","そうだな","ししょーも、何か買うときは考えてくださいね","おししょーは買う前に考えない"]},
 {id:20, title:"余った材料の使い道", chars:["くずぼし","くずのは"], event:"leftover", lines:["余っていた材料を使った品物が売れました！","500G。無駄にならなくてよかった","使い道を考えておいてよかったです","次も頼む"]},
 {id:21, title:"道具の手入れ", chars:["くずのは","宮瀬"], event:"toolRepair", lines:["おししょー、調合道具の部品が傷んでる","交換すれば","もう買ってきた。500G","助かる"]},
 {id:22, title:"依頼の準備", chars:["くずぼし","くずのは"], condition:"questReceived", lines:["依頼に必要なものは、これで全部揃いました","忘れ物は？","大丈夫です。何度も確認しましたから！","じゃあ、その手に持ってるのは何？"]},
 {id:23, title:"調合成功！", chars:["くずぼし","宮瀬"], condition:"crafted", lines:["ししょー、調合が成功しました！","ん。見せて","今回は狙い通りにできました。嬉しいです！","よかったな"]},
 {id:24, title:"師匠のお手伝い", chars:["くずぼし","宮瀬"], event:"masterThanks", lines:["ししょーのお手伝いをしたら、お礼をいただきました！","700G。アトリエに入れといて","いいんですか？ ししょーが受け取ったものなのに","俺は別にいらないし"]},
 {id:25, title:"調合の後片付け", chars:["くずぼし","くずのは"], condition:"crafted", lines:["調合が終わりました。あとは片付けですね","道具はこっちに","ありがとうございます。瓶も洗っておきますね","それは空になってから"]},
 {id:26, title:"依頼品の確認", chars:["くずぼし","宮瀬"], condition:"questDelivered", lines:["依頼品が完成しました。確認をお願いします","問題ないな","よかったです。これなら安心して渡せます！","じゃあ、行ってきな"]},
 {id:27, title:"今日は売れ行き好調！", chars:["くずぼし","くずのは"], condition:"strongSales", lines:["今日はずいぶん売れましたね！","棚がほとんど空になった","こんなに気に入ってもらえるなんて嬉しいです！","明日の分も作るんでしょ"]},
 {id:28, title:"残った商品の行き先", chars:["くずぼし","くずのは"], condition:"unsold", lines:["今日は思ったより残っちゃいましたね……","数を作りすぎた","明日は少し数を減らしてみましょうか","その分、今日は自分が片付ける"]},
 {id:29, title:"次の依頼もお願いします！", chars:["くずぼし","くずのは"], condition:"questDelivered", lines:["今回の依頼も無事に終わりました！","お疲れ","依頼主さん、喜んでくれるといいですね","次の依頼も来てる"]},
 {id:30, title:"エリキシル剤の調合", chars:["くずぼし","宮瀬"], condition:"elixir", lines:["ししょー！ エリキシル剤が完成しました！","……本当にできたのか","はい！ ずっと目標にしていたので、嬉しいです！","大したもんだ。よくやったな"]}
];
const RANDOM_RESULT_SKIT_IDS = [1,2,4,6,9,11,13,14,15,17,18,19];
const EXTRA_EVENT_DEFS = [
 {id:"stock",amount:-400,skit:7,label:"買い置きの補充"},
 {id:"shelfRepair",amount:-500,skit:8,label:"棚の修繕"},
 {id:"thanks",amount:500,skit:10,label:"思いがけないお礼"},
 {id:"refund",amount:300,skit:12,label:"お釣りの行方"},
 {id:"tavern",amount:-700,skit:16,label:"酒場のツケ"},
 {id:"leftover",amount:500,skit:20,label:"余った材料の使い道"},
 {id:"toolRepair",amount:-500,skit:21,label:"道具の手入れ"},
 {id:"masterThanks",amount:700,skit:24,label:"師匠のお手伝い"}
];
function ensureExtraSystems() {
 if (!Number.isFinite(state.miyaseAwayDays)) state.miyaseAwayDays = 0;
 if (typeof state.miyaseHome !== "boolean") state.miyaseHome = true;
 if (!Number.isFinite(state.extraEventCooldown)) state.extraEventCooldown = 0;
 if (!Array.isArray(state.recentResultSkits)) state.recentResultSkits = [];
 if (!Number.isFinite(state.questReceivedDay)) state.questReceivedDay = 0;
 if (!Number.isFinite(state.craftedToday)) state.craftedToday = 0;
 if (!Number.isFinite(state.questDeliveredToday)) state.questDeliveredToday = 0;
}
function updateMiyaseDailyState() {
 ensureExtraSystems();
 state.miyaseReturnedToday = false;
 state.miyaseLeftToday = false;
 if (state.miyaseAwayDays > 0) {
   state.miyaseAwayDays--;
   if (state.miyaseAwayDays === 0) { state.miyaseHome = true; state.miyaseReturnedToday = true; }
 } else if (state.miyaseHome && Math.random() < 0.12) {
   state.miyaseHome = false;
   state.miyaseAwayDays = 3 + Math.floor(Math.random() * 3);
   state.miyaseLeftToday = true;
 }
}
function chooseExtraEvent() {
 ensureExtraSystems();
 if (state.extraEventCooldown > 0) { state.extraEventCooldown--; return null; }
 if (Math.random() >= 0.10) return null;
 state.extraEventCooldown = 3;
 const miyaseRequired = new Set(['tavern','toolRepair','masterThanks']);
 const choices = EXTRA_EVENT_DEFS.filter(e => e.id !== state.lastExtraEvent && (state.miyaseHome || !miyaseRequired.has(e.id)));
 const event = choices[Math.floor(Math.random() * choices.length)];
 state.lastExtraEvent = event.id;
 return event;
}
function renderResultSkit(skit, titleEl, textEl) {
 titleEl.textContent = skit.title || "";
 textEl.replaceChildren();
 const speakers = skit.chars;
 skit.lines.forEach((line, i) => {
   const speaker = skit.speakers ? skit.speakers[i] : speakers[i % speakers.length];
   const row = document.createElement("div");
   const name = document.createElement("span");
   name.className = "result-skit-speaker " + ({
     "くずぼし": "speaker-kuzuboshi",
     "くずのは": "speaker-kuzunoha",
     "宮瀬": "speaker-miyase"
   }[speaker] || "");
   name.textContent = speaker;
   const dialogue = document.createElement("span");
   dialogue.textContent = "「" + line + "」";
   row.append(name, dialogue);
   textEl.appendChild(row);
 });
}
function chooseResultSkit(context) {
 ensureExtraSystems();
 let candidates = RESULT_SKITS.filter(s => {
   if (s.event) return context.event && context.event.id === s.event;
   if (s.condition === "miyaseHome") return state.miyaseHome;
   if (s.condition === "miyaseReturned") return state.miyaseReturnedToday;
   if (s.condition === "questReceived") return state.questReceivedDay === state.day;
   if (s.condition === "crafted") return state.craftedToday > 0;
   if (s.condition === "questDelivered") return state.questDeliveredToday > 0;
   if (s.condition === "strongSales") return context.totalSales >= 3000;
   if (s.condition === "unsold") return context.unsoldCount > 0;
   if (s.condition === "elixir") return context.elixirCraftedToday === true;
   return !s.condition;
 });
 if (!state.miyaseHome) candidates = candidates.filter(s => !s.chars.includes("宮瀬"));
 if (context.event) candidates = candidates.filter(s => s.event === context.event.id);
 else candidates = candidates.filter(s => !s.event);
 if (state.miyaseReturnedToday || state.miyaseLeftToday) {
   const statusLines = state.miyaseReturnedToday
    ? [{id:1001,chars:["くずぼし"],lines:["ししょーが帰ってきました！ アトリエがまた賑やかになりますね！"]}]
    : [{id:1002,chars:["くずぼし"],lines:["ししょーは今日から3〜5日ほどお出かけだそうです。"]}];
   candidates = statusLines;
 }
 const fresh = candidates.filter(s => !state.recentResultSkits.includes(s.id));
 if (fresh.length) candidates = fresh;
 if (!candidates.length) candidates = RESULT_SKITS.filter(s => RANDOM_RESULT_SKIT_IDS.includes(s.id) && (!s.chars.includes("宮瀬") || state.miyaseHome));
 if (!candidates.length) return null;
 const selected = candidates[Math.floor(Math.random() * candidates.length)];
 state.recentResultSkits.push(selected.id);
 state.recentResultSkits = state.recentResultSkits.slice(-5);
 return selected;
}

function drawAttrFromBag(allowLight = true) {
  if (!allowLight) {
    const basics = ['fire', 'water', 'wind'];
    return basics[Math.floor(Math.random() * basics.length)];
  }
  if (!state.attrBag || state.attrBag.length === 0) {
    const freshBag = ['fire', 'fire', 'fire', 'water', 'water', 'water', 'wind', 'wind', 'wind', 'light'];
    for (let i = freshBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [freshBag[i], freshBag[j]] = [freshBag[j], freshBag[i]];
    }
    state.attrBag = freshBag;
  }
  return state.attrBag.pop();
}
function generateRandomShape(maxBlocks, forceSmall = false) {
  const minBlocks = 1;
  const upperBlocks = forceSmall ? 2 : maxBlocks;
  const blockCount = Math.floor(Math.random() * (upperBlocks - minBlocks + 1)) + minBlocks;
  const cells = [{ r: 0, c: 0 }];
  const dirs = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }, { dr: -1, dc: -1 }, { dr: -1, dc: 1 }, { dr: 1, dc: -1 }, { dr: 1, dc: 1 }];
  let guard = 0;
  while (cells.length < blockCount && guard < 100) {
    guard++;
    const base = cells[Math.floor(Math.random() * cells.length)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    const nr = base.r + dir.dr;
    const nc = base.c + dir.dc;
    const exists = cells.some(cell => cell.r === nr && cell.c === nc);
    const maxSpan = state.cauldronSize >= 4 ? 4 : 3;
    const minR = Math.min(nr, ...cells.map(c => c.r));
    const maxR = Math.max(nr, ...cells.map(c => c.r));
    const minC = Math.min(nc, ...cells.map(c => c.c));
    const maxC = Math.max(nc, ...cells.map(c => c.c));
    if (!exists && (maxR - minR < maxSpan) && (maxC - minC < maxSpan)) cells.push({ r: nr, c: nc });
  }
  const minRow = Math.min(...cells.map(c => c.r));
  const maxRow = Math.max(...cells.map(c => c.r));
  const minCol = Math.min(...cells.map(c => c.c));
  const maxCol = Math.max(...cells.map(c => c.c));
  const rows = maxRow - minRow + 1;
  const cols = maxCol - minCol + 1;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
  cells.forEach(cell => { grid[cell.r - minRow][cell.c - minCol] = 1; });
  return grid;
}
function createRandomHerb(allowLight = true, forceSmall = false) {
  const attr = drawAttrFromBag(allowLight);
  const maxBlocks = state.cauldronSize === 3 ? 4 : state.cauldronSize === 4 ? 5 : 6;
  return { id: 'herb-' + (herbIdCounter++), attr, shape: generateRandomShape(maxBlocks, forceSmall) };
}
function getOccupiedBoard() {
  const size = state.cauldronSize;
  const board = Array.from({ length: size }, () => Array(size).fill(null));
  state.placedHerbs.forEach(item => {
    const { herb, row, col } = item;
    for (let r = 0; r < herb.shape.length; r++) {
      for (let c = 0; c < herb.shape[r].length; c++) {
        if (herb.shape[r][c] === 1 && board[row + r] && board[row + r][col + c] !== undefined) {
          board[row + r][col + c] = { attr: herb.attr, herbId: herb.id };
        }
      }
    }
  });
  return board;
}
function canPlace(herb, startRow, startCol) {
  const size = state.cauldronSize;
  const board = getOccupiedBoard();
  for (let r = 0; r < herb.shape.length; r++) {
    for (let c = 0; c < herb.shape[r].length; c++) {
      if (herb.shape[r][c] === 1) {
        const tr = startRow + r, tc = startCol + c;
        if (tr < 0 || tr >= size || tc < 0 || tc >= size) return false;
        if (board[tr][tc] !== null) return false;
      }
    }
  }
  return true;
}
function removePlacedHerb(herbId) {
  const targetIndex = state.placedHerbs.findIndex(item => item.herb.id === herbId);
  if (targetIndex === -1) return;
  const removed = state.placedHerbs.splice(targetIndex, 1)[0];
  state.inventory.push(removed.herb);
  saveGame(); renderInventory(); renderCauldron();
}
function evaluateCauldron() {
  const pieces = state.placedHerbs.length;
  const totalCells = state.cauldronSize * state.cauldronSize;
  let filledCells = 0;
  const attrCounts = { fire: 0, water: 0, wind: 0, light: 0 };
  state.placedHerbs.forEach(item => {
    item.herb.shape.forEach(row => row.forEach(v => {
      if (v === 1) {
        filledCells++;
        if (attrCounts[item.herb.attr] !== undefined) attrCounts[item.herb.attr]++;
      }
    }));
  });
  const sortedAttrs = Object.keys(attrCounts).filter(attr => attrCounts[attr] > 0).sort();
  const comboKey = sortedAttrs.join('+');
  const isFullPerfect = filledCells === totalCells;
  let recipe = null;

  if (sortedAttrs.length === 2) {
    const [a, b] = sortedAttrs;
    const dominant = attrCounts[a] === attrCounts[b] ? 'equal' : (attrCounts[a] > attrCounts[b] ? a : b);
    recipe = RECIPES[comboKey + ':' + dominant] || null;
  } else if (sortedAttrs.length === 3) {
    recipe = RECIPES[comboKey] || RECIPES.failure;
  } else if (sortedAttrs.length === 4) {
    const counts = Object.values(attrCounts).sort((a, b) => a - b);
    const balanced25 = state.cauldronSize === 5 && isFullPerfect &&
      counts[0] === 6 && counts[1] === 6 && counts[2] === 6 && counts[3] === 7;
    recipe = balanced25 ? RECIPES[comboKey] : RECIPES.failure;
  }

  let qualityLabel = '—', priceMult = 1.0, sellRate = 0.70, qualityClass = '';
  const emptyCells = totalCells - filledCells;
  if (pieces > 0) {
    if (isFullPerfect) {
      qualityLabel = '✦極上・満タン完璧✦'; priceMult = 1.8; sellRate = 0.98; qualityClass = 'quality-high';
    } else if (emptyCells <= 2) {
      qualityLabel = '✦最高品質✦'; priceMult = 1.25; sellRate = 0.85; qualityClass = 'quality-high';
    } else if (filledCells >= Math.ceil(totalCells * 0.5)) {
      qualityLabel = '良品'; priceMult = 1.0; sellRate = 0.70;
    } else if (filledCells >= 4) {
      qualityLabel = '並品'; priceMult = 0.80; sellRate = 0.58;
    } else {
      qualityLabel = '試作品（小盛）'; priceMult = 0.55; sellRate = 0.45;
    }
  }
  const finalPrice = recipe ? Math.round((recipe.basePrice * priceMult) / 10) * 10 : 0;
  return { pieces, filledCells, totalCells, isFullPerfect, sortedAttrs, recipe, qualityLabel, sellRate, qualityClass, finalPrice };
}
document.getElementById('btn-gather').addEventListener('click', () => {
  if (state.ap <= 0) { say('warnAp'); return; }
  state.ap -= 1;
  const count = Math.floor(Math.random() * 3) + 4;
  state.inventory.push(createRandomHerb(true, true));
  for (let i = 1; i < count; i++) state.inventory.push(createRandomHerb(true, false));
  say('gather'); saveGame(); renderHeader(); renderInventory();
});

document.getElementById('btn-craft').addEventListener('click', () => {
  if (state.ap <= 0) { say('warnAp'); return; }
  const info = evaluateCauldron();
  if (!info.recipe) { say('warnRecipe'); return; }
  const freeSlots = state.shelfCapacity - state.shelf.length;
  if (freeSlots <= 0) { say('warnShelf'); return; }
  state.ap -= 1;
  const makeCount = Math.min(getBatchCount(), freeSlots);
  for (let i = 0; i < makeCount; i++) {
    state.shelf.push({ id: 'pot-' + (potionIdCounter++), name: info.recipe.name, qualityLabel: info.qualityLabel, price: info.finalPrice, sellRate: info.sellRate, isUnsold: false, color: getPlacedPotionColor() });
  }
  state.placedHerbs.length = 0;
  state.craftedToday = (state.craftedToday || 0) + 1;
  if (info.recipe.isElixir) { state.elixirCraftedToday = true; say('craftElixir'); }
  else if (info.isFullPerfect) say('craftPerfect');
  else say('craftGood');
  saveGame(); renderHeader(); renderCauldron(); renderShelf(); renderQuest();
});
document.getElementById('btn-upgrade-cauldron').addEventListener('click', () => {
  if (state.cauldronSize >= 5) return;
  if (state.money < state.cauldronUpgradeCost) { say('warnMoney'); return; }
  if (state.placedHerbs.length > 0) { state.placedHerbs.forEach(item => state.inventory.push(item.herb)); state.placedHerbs.length = 0; }
  state.money -= state.cauldronUpgradeCost; state.cauldronSize += 1; state.cauldronUpgradeCost *= 2;
  say('upgrade'); saveGame(); renderAll();
});
document.getElementById('btn-upgrade-shelf').addEventListener('click', () => {
  if (state.shelfCapacity >= 10) return;
  if (state.money < state.shelfUpgradeCost) { say('warnMoney'); return; }
  state.money -= state.shelfUpgradeCost; state.shelfCapacity += 2; state.shelfUpgradeCost *= 2;
  say('upgrade'); saveGame(); renderHeader(); renderShelf();
});
document.getElementById('btn-upgrade-ap').addEventListener('click', () => {
  if (state.maxAp >= 5) return;
  if (state.money < state.apUpgradeCost) { say('warnMoney'); return; }
  state.money -= state.apUpgradeCost; state.maxAp += 1; state.ap += 1; state.apUpgradeCost *= 2;
  say('upgradeAp'); saveGame(); renderHeader(); renderShelf();
});
document.getElementById('btn-repay-extra').addEventListener('click', () => {
  if (state.debt <= 0) return;
  const repayAmount = Math.min(10000, state.debt);
  if (state.money < repayAmount) { say('warnMoney'); return; }
  state.money -= repayAmount; state.debt = Math.max(0, state.debt - repayAmount);
  say('repayExtra'); saveGame(); renderHeader(); renderShelf();
  if (state.debt <= 0) startEnding();
});
document.getElementById('btn-end-day').addEventListener('click', () => {
  const sold = new Array(), unsold = new Array();
  let totalSales = 0;
  state.shelf.forEach(potion => {
    if (Math.random() < potion.sellRate) { sold.push(potion); totalSales += potion.price; }
    else { potion.isUnsold = true; unsold.push(potion); }
  });
  const questIncome = (state.questIncomeToday || 0);
  const grossIncome = totalSales + questIncome;
  const extraEvent = chooseExtraEvent();
  const extraAmount = extraEvent ? extraEvent.amount : 0;
  const debtPaid = Math.floor(grossIncome * 0.5);
  const netChange = (grossIncome - debtPaid) - DAILY_LIVING_COST + extraAmount;
  state.shelf = unsold; state.debt = Math.max(0, state.debt - debtPaid); state.money += netChange;
  let deficit = 0;
  if (state.money < 0) { deficit = Math.abs(state.money); state.debt += deficit; state.money = 0; }
  document.getElementById('result-day').textContent = state.day;
  const soldListEl = document.getElementById('sold-potion-list'), unsoldListEl = document.getElementById('unsold-potion-list');
  soldListEl.innerHTML = '';
  if (sold.length) sold.forEach(p => { const li = document.createElement('li'); li.textContent = p.name + ' ： ' + p.price.toLocaleString() + ' G'; soldListEl.appendChild(li); });
  else { const li = document.createElement('li'); li.style.color = 'var(--text-sub)'; li.textContent = '売れたものはありませんでした（0 G）'; soldListEl.appendChild(li); }
  unsoldListEl.innerHTML = '';
  if (unsold.length) unsold.forEach(p => { const li = document.createElement('li'); li.textContent = p.name + ' ： ' + p.price.toLocaleString() + ' G'; unsoldListEl.appendChild(li); });
  else { const li = document.createElement('li'); li.style.color = 'var(--text-sub)'; li.textContent = 'すべて完売しました！'; unsoldListEl.appendChild(li); }
  document.getElementById('result-total-sales').textContent = totalSales.toLocaleString() + ' G';
  const questIncomeEl = document.getElementById('result-quest-income');
  if (questIncomeEl) questIncomeEl.textContent = '+ ' + questIncome.toLocaleString() + ' G';
  document.getElementById('result-debt-paid').textContent = '- ' + debtPaid.toLocaleString() + ' G';
  document.getElementById('result-living-cost').textContent = '- ' + DAILY_LIVING_COST.toLocaleString() + ' G';
  const extraRow = document.getElementById('result-extra-event');
  if (extraRow) { extraRow.textContent = extraEvent ? extraEvent.label + '：' + (extraAmount > 0 ? '+ ' : '') + extraAmount.toLocaleString() + ' G' : 'なし'; extraRow.parentElement.style.display = extraEvent ? 'flex' : 'none'; }
  const netEl = document.getElementById('result-net-income');
  if (deficit > 0) { netEl.textContent = netChange.toLocaleString() + ' G（不足 ' + deficit.toLocaleString() + ' Gを借金加算）'; netEl.style.color = '#9E4747'; }
  else if (netChange >= 0) { netEl.textContent = '+ ' + netChange.toLocaleString() + ' G'; netEl.style.color = 'var(--accent-ultramarine)'; }
  else { netEl.textContent = netChange.toLocaleString() + ' G'; netEl.style.color = '#9E4747'; }
  const resultSkit = chooseResultSkit({event:extraEvent,totalSales,unsoldCount:unsold.length,elixirCraftedToday:state.elixirCraftedToday === true});
  const resultSkitBox = document.getElementById("result-skit-box");
  const resultSkitTitle = document.getElementById("result-skit-title");
  const resultSkitText = document.getElementById("result-skit-text");
  if (resultSkitBox && resultSkitTitle && resultSkitText) {
    resultSkitBox.style.display = resultSkit ? "block" : "none";
    if (resultSkit) renderResultSkit(resultSkit, resultSkitTitle, resultSkitText);
    else { resultSkitTitle.textContent = ""; resultSkitText.replaceChildren(); }
  }
  state.questIncomeToday = 0;
  state.craftedToday = 0; state.questDeliveredToday = 0; state.elixirCraftedToday = false;
  saveGame(); renderHeader(); renderShelf(); el.resultModal.style.display = 'flex';
});
document.getElementById('btn-next-day').addEventListener('click', () => {
  el.resultModal.style.display = 'none'; state.day += 1; state.ap = state.maxAp;
  updateMiyaseDailyState();
  state.quests = (state.quests || []).filter(q => q.status !== 'delivered' && state.day <= q.expiresDay);
  if (!Number.isFinite(state.nextQuestDay)) state.nextQuestDay = state.day;
  if (state.day >= state.nextQuestDay) {
    if (state.quests.length < 3) { generateNewQuest(); state.questReceivedDay = state.day; }
    state.nextQuestDay = state.day + 1 + Math.floor(Math.random() * 3);
  }
  saveGame(); renderHeader(); renderQuest();
  if (state.debt <= 0) startEnding(); else say('newDay');
});
document.getElementById('btn-hard-reset').addEventListener('click', () => {
  if (!window.confirm('現在の進行データを消去して、1日目からやり直しますか？')) return;
  localStorage.removeItem('kuzuboshi_atelier_v2');
  state = { day: 1, ap: 3, maxAp: 3, apUpgradeCost: 8000, money: 5000, debt: 500000, hasSeenEnding: false, cauldronSize: 3, cauldronUpgradeCost: 15000, shelfCapacity: 4, shelfUpgradeCost: 10000, attrBag: new Array(), inventory: new Array(), placedHerbs: new Array(), shelf: new Array(), quests: [], nextQuestDay: 2, questIncomeToday: 0 };
  setupInitialData(); ensureExtraSystems(); saveGame(); renderAll(); startOpening();
});
const QUEST_CLIENTS = ['駆け出しの冒険者', '酒場のマスター', '旅の商人', '魔王', '隣町の薬士', '大剣を背負った女性'];
const QUEST_QUALITIES = [
  { label: '試作品（小盛）', rank: 0 },
  { label: '並品', rank: 1 },
  { label: '良品', rank: 2 },
  { label: '最高品質', rank: 3 },
  { label: '極上・満タン完璧', rank: 4 }
];
function getQuestQualityRank(label) {
  const normalized = String(label || '').replace(/[✦]/g, '').trim();
  const found = QUEST_QUALITIES.find(q => q.label === normalized);
  return found ? found.rank : 0;
}
function getQuestReward(quest, potionQualityLabel) {
  const deadlineBonus = quest.deadlineDays <= 2 ? 0.20 : quest.deadlineDays <= 4 ? 0.10 : 0;
  const qualityBonus = Math.min(0.20, Math.max(0, getQuestQualityRank(potionQualityLabel) - quest.qualityRank) * 0.05);
  return Math.round((quest.basePrice * 1.10 * (1 + deadlineBonus + qualityBonus)) / 10) * 10;
}
function generateNewQuest() {
  if (!state.quests) state.quests = [];
  if (state.quests.length >= 3) return null;
  const keys = Object.keys(RECIPES).filter(k => !RECIPES[k].isElixir && !RECIPES[k].isFailure);
  const recipe = RECIPES[keys[Math.floor(Math.random() * keys.length)]];
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = [1, 2, 3, 4, 5, 5, 6, 7][Math.floor(Math.random() * 8)];
  const quality = QUEST_QUALITIES[Math.floor(Math.random() * QUEST_QUALITIES.length)];
  const quest = {
    id: 'quest-' + Date.now() + '-' + Math.floor(Math.random() * 100000),
    client, targetName: recipe.name, basePrice: recipe.basePrice,
    qualityLabel: quality.label, qualityRank: quality.rank,
    deadlineDays, expiresDay: state.day + deadlineDays - 1,
    status: 'active', reward: 0
  };
  // 依頼の初期報酬は要求品質ちょうどで算出し、納品時に上位品質ボーナスを加算する。
  quest.reward = getQuestReward(quest, quality.label);
  state.quests.push(quest);
  return quest;
}
function completeQuest(questId) {
  const quest = (state.quests || []).find(q => q.id === questId && q.status === 'active');
  if (!quest) return;
  let bestIdx = -1, bestReward = -1;
  state.shelf.forEach((p, i) => {
    if (p.name.trim() !== quest.targetName.trim() || getQuestQualityRank(p.qualityLabel) < quest.qualityRank) return;
    const reward = getQuestReward(quest, p.qualityLabel);
    if (reward > bestReward) { bestReward = reward; bestIdx = i; }
  });
  if (bestIdx === -1) return;
  state.shelf.splice(bestIdx, 1);
  quest.status = 'delivered';
  quest.deliveredReward = bestReward;
  state.questIncomeToday = (state.questIncomeToday || 0) + bestReward;
  state.questDeliveredToday = (state.questDeliveredToday || 0) + 1;
  say('questComplete');
  saveGame(); renderHeader(); renderShelf(); renderQuest();
}
function skipQuest(questId) {
  if (!state.quests) return;
  state.quests = state.quests.filter(q => q.id !== questId);
  el.dialogueText.textContent = 'くずのは「今回の依頼は見送り。次の依頼を待とう」';
  saveGame(); renderQuest();
}
function setupInitialData() {
  state.attrBag = new Array();
  state.inventory = [createRandomHerb(false, true), createRandomHerb(false, false), createRandomHerb(false, false), createRandomHerb(false, false)];
  state.shelf = new Array();
  state.placedHerbs = new Array();
  state.quests = [];
  state.questIncomeToday = 0;
  generateNewQuest();
  state.nextQuestDay = state.day + 1 + Math.floor(Math.random() * 3);
}
function saveGame() { localStorage.setItem('kuzuboshi_atelier_v2', JSON.stringify(state)); }
function initGame() {
  const saved = localStorage.getItem('kuzuboshi_atelier_v2');
  if (saved) {
    try {
      state = JSON.parse(saved);
      if (!state.attrBag) state.attrBag = new Array();
      if (!state.balanceUpdateV1) {
        if (Array.isArray(state.shelf)) state.shelf.forEach(potion => { if (potion.originalPrice && potion.originalPrice > potion.price) potion.price = potion.originalPrice; delete potion.originalPrice; });
        state.attrBag = [];
        state.balanceUpdateV1 = true;
      }
      if (!Array.isArray(state.quests)) {
        state.quests = state.currentQuest ? [{ ...state.currentQuest, id: 'legacy-' + state.day, basePrice: (Object.values(RECIPES).find(r => r.name === state.currentQuest.targetName) || {}).basePrice || 1000, qualityLabel: '試作品（小盛）', qualityRank: 0, deadlineDays: 5, expiresDay: state.day + 4, status: 'active' }] : [];
        delete state.currentQuest;
      }
      if (!Number.isFinite(state.nextQuestDay)) state.nextQuestDay = state.day + 1;
      if (!Number.isFinite(state.questIncomeToday)) state.questIncomeToday = 0;
      ensureExtraSystems();
      if (state.quests.length === 0) generateNewQuest();
      herbIdCounter = 1000;
      potionIdCounter = 1000;
    } catch (e) { setupInitialData(); startOpening(); }
  } else { setupInitialData(); startOpening(); }
  renderAll();
}
initGame();
