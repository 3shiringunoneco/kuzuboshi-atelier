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
  if (!Array.isArray(state.discoveredRarePotions)) state.discoveredRarePotions = [];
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
    const rareCount = Array.isArray(state.discoveredRarePotions) ? state.discoveredRarePotions.length : 0;
    const rareCountEl = document.getElementById('ed-clear-rare-count');
    if (rareCountEl) rareCountEl.textContent = rareCount + '/' + RARE_POTION_NAMES.length;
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
  startDialogueTyping('これからもアトリエ、楽しく続けていきましょうねっ！');
});
document.getElementById('btn-ed-restart').addEventListener('click', () => {
  edOverlay.style.display = 'none';
  document.getElementById('btn-hard-reset').click();
});

const RESULT_SKITS = [
 {id:1,title:"今日も一日",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし","くずのは"],lines:["閉店作業ひとまず終わりましたね","あとはご飯と寝るだけ","今日の夜はなにしようかなー","マフィン焼いてほしい"]},
 {id:2,title:"お掃除",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし"],lines:["今日はアトリエを少し掃除しましょうか","もう半分終わった","早いですね……！私も手伝います！"]},
 {id:3,title:"お昼ごはん",chars:["くずぼし","宮瀬"],speakers:["くずぼし","宮瀬","くずぼし","宮瀬"],lines:["ししょー、お昼はまだですか？","腹は減ってない","今日はくずぼし特製シチューですよ","食べる"]},
 {id:4,title:"ちょっと休憩",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし","くずのは"],lines:["少し休憩にしませんか？","疲れた？","おいしーいお茶を淹れてきますね","自分も休む"]},
 {id:5,title:"師匠の帰宅01",chars:["くずぼし","宮瀬","くずのは"],speakers:["くずぼし","宮瀬","くずのは"],lines:["ししょー、お帰りなさい！ 今回は長い旅でしたね","まあ、1回死んだからな","……1回で済んだならマシか"]},
 {id:6,title:"あれ",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし"],lines:["あれ？　あれはどこに……","あれ？","……あれ、あれって何でしたっけ"]},
 {id:7,title:"買い置きの補充",chars:["くずぼし","くずのは"],event:"stock",speakers:["くずぼし","くずのは","くずぼし"],lines:["食材や日用品が、そろそろ少なくなってきましたね","買い足しておいた。400 G使った","早い！　さすがくずのはちゃん！"]},
 {id:8,title:"棚の修繕",chars:["くずぼし","くずのは"],event:"shelfRepair",speakers:["くずぼし","くずのは","くずぼし"],lines:["この棚、壊れてたのに直ってますね","直しておいた。部品代は500 G","早い！　さすがくずのはちゃん！"]},
 {id:9,title:"お客さん",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし","くずのは"],lines:["今日は新しいお客さんが来ましたよ！","見たことない客だった","えへへ、評判が広まっているんでしょうか","常連になるといい"]},
 {id:10,title:"思いがけないお礼",chars:["くずぼし","くずのは"],event:"thanks",speakers:["くずぼし","くずのは","くずぼし"],lines:["拾い物のお届けしたら、お礼をいただきました！","500 G。お金もらったのか？","喜んでもらえただけでも十分だったんですけどね"]},
 {id:11,title:"商品の並べ方",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし"],lines:["商品の並べ方を少し変えてみました","前より見やすい","手に取ってもらいやすくなるといいですね"]},
 {id:12,title:"出てきたお金",chars:["くずぼし","くずのは"],event:"refund",speakers:["くずぼし","くずのは","くずぼし"],lines:["レジの下にコインが……！","300 G。3枚も落ちてた","覚えがないです……"]},
 {id:13,title:"次の商品",chars:["くずぼし","宮瀬"],speakers:["くずぼし","宮瀬","くずぼし"],lines:["ししょー、次はどんなお薬を作るのがよいでしょうか？","飲むと休日が増えるもの","それは無理ですね"]},
 {id:14,title:"売上の確認",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし"],lines:["今日の売上、確認してもらえますか？","もう終わった","はやい……！"]},
 {id:15,title:"調合の準備の準備",chars:["くずのは","くずぼし"],speakers:["くずのは","くずぼし","くずのは"],lines:["明日の瓶の在庫がもうない","瓶の調合しますか","瓶の材料の在庫もない"]},
 {id:16,title:"酒場のツケ",chars:["くずのは","宮瀬"],event:"tavern",speakers:["くずのは","宮瀬","くずのは","宮瀬"],lines:["おししょー、酒場のツケがきた","いくら？","700 G","……売上から払うか"]},
 {id:17,title:"師匠の帰宅02",chars:["宮瀬","くずぼし","くずのは"],speakers:["宮瀬","くずぼし","くずのは"],lines:["……散々だった","運んでくれたのが常連さんでよかったです","次は自力で戻れ"]},
 {id:18,title:"アトリエの借金",chars:["くずぼし","くずのは"],speakers:["くずぼし","くずのは","くずぼし"],lines:["50万G、遠いですね","天井を見ていても終わらない","あの天井の節目、顔に見えますね"]},
 {id:19,title:"お金の使い道",chars:["くずぼし","宮瀬","くずのは"],speakers:["くずぼし","宮瀬","くずのは"],lines:["ししょー、何か買うときは考えてくださいね","そうだな、努力する","まず考える努力して"]},
 {id:20,title:"余った材料の使い道",chars:["くずぼし","くずのは"],event:"leftover",speakers:["くずぼし","くずのは","くずぼし"],lines:["レジ横の余った材料詰め合わせが売れました！","500 G。無駄にならなくてよかった","またつめつめしましょう！"]},
 {id:21,title:"道具の手入れ",chars:["宮瀬","くずのは"],event:"toolRepair",speakers:["宮瀬","くずのは","宮瀬"],lines:["ん、調合道具の部品が飛んでるな","代わりのやつ買ってきた。500 G","早"]},
 {id:22,title:"依頼の準備",chars:["くずぼし","くずのは"],condition:"questReceived",speakers:["くずぼし","くずのは","くずぼし","くずのは"],lines:["依頼に必要なもの全部揃いました！","忘れ物は？","大丈夫です、何度も確認しましたから","じゃあ、その手に持ってるのは何？"]},
 {id:23,title:"調合成功！",chars:["くずぼし","宮瀬"],condition:"crafted",speakers:["くずぼし","宮瀬","くずぼし","宮瀬"],lines:["ししょー、調合が成功しました！","ちょっと見せて","今回は狙い通りにできました。嬉しいです……！","今回は"]},
 {id:24,title:"師匠のお手伝い",chars:["くずぼし","宮瀬"],event:"masterThanks",speakers:["くずぼし","宮瀬","くずぼし"],lines:["ししょーのお手伝いをしたら、お小遣い700 Gいただきました！","アトリエで拾った金だけどな","……ん？"]},
 {id:25,title:"調合の後片付け",chars:["くずぼし","くずのは"],condition:"crafted",speakers:["くずぼし","くずのは","くずぼし"],lines:["調合完了！　あとは片付けですね","道具はこっちに","今日のご飯は何にしようかなー"]},
 {id:26,title:"依頼品の確認",chars:["くずぼし","宮瀬"],condition:"questDelivered",speakers:["くずぼし","宮瀬","くずぼし","宮瀬"],lines:["依頼品が完成しました。ししょー、どうですか？","及第点、問題ないな","褒めてもらえた！","及第点って言ってるだろ"]},
 {id:27,title:"今日は売れ行き好調！",chars:["くずぼし","くずのは"],condition:"strongSales",speakers:["くずぼし","くずのは","くずぼし","くずのは"],lines:["今日は飛ぶように売れましたね","棚がほとんど空になった","明日はのんびりやりたいです","馬車馬のように働くって言ってたのに"]},
 {id:28,title:"残った商品の行き先",chars:["くずぼし","くずのは"],condition:"unsold",speakers:["くずぼし","くずのは","くずぼし"],lines:["今日は思ったより残っちゃいましたね……","客足が伸びなかった","明日は少し数を減らしてみましょうか"]},
 {id:29,title:"次の依頼もお願いします！",chars:["くずぼし","くずのは"],condition:"questDelivered",speakers:["くずぼし","くずのは","くずぼし"],lines:["今回の依頼も無事完了です！","次の依頼も来てる","同じ依頼主さん……？"]},
 {id:30,title:"エリキシル剤の調合",chars:["くずぼし","宮瀬"],condition:"elixir",speakers:["くずぼし","宮瀬","くずぼし","宮瀬"],lines:["ししょー！ エリキシル剤が完成しました！","成長したな","わーい！　ちゃんとレシピも覚えましたよ！","よかったな、次は休日を作ってくれ"]}
];
const RANDOM_RESULT_SKIT_IDS = [1,2,3,4,5,6,9,11,13,14,15,17,18,19];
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
 if (!Number.isFinite(state.extraEventCooldown)) state.extraEventCooldown = 0;
 if (!Array.isArray(state.recentResultSkits)) state.recentResultSkits = [];
 if (!Number.isFinite(state.questReceivedDay)) state.questReceivedDay = 0;
 if (!Number.isFinite(state.craftedToday)) state.craftedToday = 0;
 if (!Number.isFinite(state.questDeliveredToday)) state.questDeliveredToday = 0;
 if (!Array.isArray(state.discoveredRarePotions)) state.discoveredRarePotions = [];
}
const RARE_POTION_NAMES = ['スピカドロップ', 'アップルパイ', 'にせミルク', '星降る夜の帷', '特製エリキシル'];
function recordRarePotionDiscovery(potionName) {
 if (!RARE_POTION_NAMES.includes(potionName)) return;
 if (!Array.isArray(state.discoveredRarePotions)) state.discoveredRarePotions = [];
 if (!state.discoveredRarePotions.includes(potionName)) state.discoveredRarePotions.push(potionName);
}
function chooseExtraEvent() {
 ensureExtraSystems();
 if (state.extraEventCooldown > 0) { state.extraEventCooldown--; return null; }
 if (Math.random() >= 0.10) return null;
 state.extraEventCooldown = 3;
 const choices = EXTRA_EVENT_DEFS.filter(e => e.id !== state.lastExtraEvent);
 const event = choices[Math.floor(Math.random() * choices.length)];
 state.lastExtraEvent = event.id;
 return event;
}
let resultSkitTypingTimer = null;
function renderResultSkit(skit, titleEl, textEl) {
 if (resultSkitTypingTimer) clearTimeout(resultSkitTypingTimer);
 resultSkitTypingTimer = null;
 titleEl.textContent = skit.title || "";
 textEl.replaceChildren();
 const speakers = skit.chars;
 const dialogueEntries = skit.lines.map((line, i) => {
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
   dialogue.textContent = "";
   row.append(name, dialogue);
   textEl.appendChild(row);
   return { line: String(line), dialogue };
 });
 const punctuation = /^[、。，．！？!?…‥」』）)】]$/;
 let lineIndex = 0;
 let charIndex = 0;
 const typeNextCharacter = () => {
   if (lineIndex >= dialogueEntries.length) {
     resultSkitTypingTimer = null;
     return;
   }
   const entry = dialogueEntries[lineIndex];
   if (charIndex < entry.line.length) {
     const character = entry.line.charAt(charIndex);
     entry.dialogue.textContent += (charIndex === 0 ? "「" : "") + character;
     charIndex += 1;
     const delay = punctuation.test(character) ? 230 : 85;
     resultSkitTypingTimer = setTimeout(typeNextCharacter, delay);
     return;
   }
   entry.dialogue.textContent += "」";
   lineIndex += 1;
   charIndex = 0;
   if (lineIndex < dialogueEntries.length) {
     resultSkitTypingTimer = setTimeout(typeNextCharacter, 320);
   } else {
     resultSkitTypingTimer = null;
   }
 };
 if (dialogueEntries.length) typeNextCharacter();
}
function chooseResultSkit(context) {
 ensureExtraSystems();
 let candidates = RESULT_SKITS.filter(s => {
   if (s.event) return context.event && context.event.id === s.event;
   if (s.condition === "questReceived") return state.questReceivedDay === state.day;
   if (s.condition === "crafted") return state.craftedToday > 0;
   if (s.condition === "questDelivered") return state.questDeliveredToday > 0;
   if (s.condition === "strongSales") return context.totalSales >= 3000;
   if (s.condition === "unsold") return context.unsoldCount > 0;
   if (s.condition === "elixir") return context.elixirCraftedToday === true;
   return !s.condition;
 });
 if (context.event) candidates = candidates.filter(s => s.event === context.event.id);
 else candidates = candidates.filter(s => !s.event);
 const fresh = candidates.filter(s => !state.recentResultSkits.includes(s.id));
 if (fresh.length) candidates = fresh;
 if (!candidates.length) candidates = RESULT_SKITS.filter(s => RANDOM_RESULT_SKIT_IDS.includes(s.id));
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
function generateRandomShape(maxBlocks, forceSmall = false, forceSingle = false) {
  const minBlocks = 1;
  let blockCount;
  if (forceSingle) {
    // 白素材は隠しポーションの「白1マス」条件に使いやすいよう、必ず1マスにする。
    blockCount = 1;
  } else if (forceSmall) {
    // 採取時の最初の1個は、これまでどおり1〜2マスにする。
    blockCount = Math.floor(Math.random() * 2) + 1;
  } else {
    // 釜の拡張後も配置を組み立てやすいよう、小さな素材の割合を少し増やす。
    const sizeWeights = state.cauldronSize >= 5
      ? [{ min: 1, max: 2, weight: 25 }, { min: 3, max: 4, weight: 35 }, { min: 5, max: 5, weight: 20 }, { min: 6, max: 6, weight: 20 }]
      : state.cauldronSize >= 4
        ? [{ min: 1, max: 2, weight: 35 }, { min: 3, max: 4, weight: 40 }, { min: 5, max: 5, weight: 25 }]
        : [{ min: 1, max: 2, weight: 45 }, { min: 3, max: 4, weight: 55 }];
    let roll = Math.random() * sizeWeights.reduce((sum, band) => sum + band.weight, 0);
    const selectedBand = sizeWeights.find(band => {
      roll -= band.weight;
      return roll < 0;
    }) || sizeWeights[sizeWeights.length - 1];
    const bandMax = Math.min(selectedBand.max, maxBlocks);
    blockCount = Math.floor(Math.random() * (bandMax - selectedBand.min + 1)) + selectedBand.min;
  }
  // マス数に応じて、許容する斜め隣接（角接触）の数を調整する。
  const maxCornerContacts = blockCount <= 3 ? 0
    : blockCount <= 5 ? 1
    : blockCount <= 7 ? 2
    : 3;
  const dirs = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }, { dr: -1, dc: -1 }, { dr: -1, dc: 1 }, { dr: 1, dc: -1 }, { dr: 1, dc: 1 }];
  let fallbackGrid = null;

  // マス数は最初に確定し、形状だけを最大30回まで作り直す。
  // これにより、形状の再抽選でマス数の出現バランスが変わらない。
  for (let attempt = 0; attempt < 30; attempt++) {
    const cells = [{ r: 0, c: 0 }];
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
    if (cells.length !== blockCount) continue;

    let cornerContacts = 0;
    const occupied = new Set(cells.map(cell => cell.r + ',' + cell.c));
    cells.forEach(cell => {
      if (occupied.has((cell.r + 1) + ',' + (cell.c - 1))) cornerContacts++;
      if (occupied.has((cell.r + 1) + ',' + (cell.c + 1))) cornerContacts++;
    });

    const minRow = Math.min(...cells.map(c => c.r));
    const maxRow = Math.max(...cells.map(c => c.r));
    const minCol = Math.min(...cells.map(c => c.c));
    const maxCol = Math.max(...cells.map(c => c.c));
    const rows = maxRow - minRow + 1;
    const cols = maxCol - minCol + 1;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    cells.forEach(cell => { grid[cell.r - minRow][cell.c - minCol] = 1; });
    fallbackGrid = grid;

    if (cornerContacts <= maxCornerContacts) return grid;
  }

  // 条件を満たす形が見つからない場合も、生成を止めず最後の候補を返す。
  return fallbackGrid || [[1]];
}
function generateStardustShard(shape) {
  const roll = Math.random();
  const count = roll < 0.5 ? 0 : roll < 0.9 ? 1 : 2;
  if (count === 0) return [];
  const cells = [];
  shape.forEach((row, r) => row.forEach((value, c) => {
    if (value === 1) cells.push({ r, c });
  }));
  // 同じマスに重複して配置しないよう、選んだマスを取り除く。
  const shards = [];
  for (let i = 0; i < Math.min(count, cells.length); i++) {
    const index = Math.floor(Math.random() * cells.length);
    shards.push(cells.splice(index, 1)[0]);
  }
  return shards;
}
function createRandomHerb(allowLight = true, forceSmall = false) {
  const attr = drawAttrFromBag(allowLight);
  const maxBlocks = state.cauldronSize === 3 ? 4 : state.cauldronSize === 4 ? 5 : 6;
  const shape = generateRandomShape(maxBlocks, forceSmall, false);
  return { id: 'herb-' + (herbIdCounter++), attr, shape, shard: generateStardustShard(shape) };
}
function createHerbWithAttr(attr, forceSmall = false) {
  const maxBlocks = state.cauldronSize === 3 ? 4 : state.cauldronSize === 4 ? 5 : 6;
  const shape = generateRandomShape(maxBlocks, forceSmall, false);
  return { id: 'herb-' + (herbIdCounter++), attr, shape, shard: generateStardustShard(shape) };
}
function getOccupiedBoard() {
  const size = state.cauldronSize;
  const board = Array.from({ length: size }, () => Array(size).fill(null));
  state.placedHerbs.forEach(item => {
    const { herb, row, col } = item;
    for (let r = 0; r < herb.shape.length; r++) {
      for (let c = 0; c < herb.shape[r].length; c++) {
        if (herb.shape[r][c] === 1 && board[row + r] && board[row + r][col + c] !== undefined) {
          const shardList = Array.isArray(herb.shard) ? herb.shard : (herb.shard ? [herb.shard] : []);
          board[row + r][col + c] = { attr: herb.attr, herbId: herb.id, hasShard: shardList.some(shard => shard.r === r && shard.c === c) };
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
  // 保存データ・レシピとの互換性を保ちつつ、集計と価格計算はCMYW表記に統一する。
  const legacyAttrToColor = { water: 'C', fire: 'M', wind: 'Y', light: 'W' };
  const colorToLegacyAttr = { C: 'water', M: 'fire', Y: 'wind', W: 'light' };
  const colorCounts = { C: 0, M: 0, Y: 0, W: 0 };
  state.placedHerbs.forEach(item => {
    item.herb.shape.forEach(row => row.forEach(v => {
      if (v === 1) {
        filledCells++;
        const color = legacyAttrToColor[item.herb.attr];
        if (color && colorCounts[color] !== undefined) colorCounts[color]++;
      }
    }));
  });
  // レシピキーは既存の内部属性名を維持する。
  const sortedAttrs = Object.keys(colorCounts)
    .filter(color => colorCounts[color] > 0)
    .map(color => colorToLegacyAttr[color])
    .sort();
  const comboKey = sortedAttrs.join('+');
  const isFullPerfect = filledCells === totalCells;
  let recipe = null;

  // 星屑の欠片が上下左右につながっている最大グループの大きさを調べる。
  const shardBoard = getOccupiedBoard();
  const visitedShards = new Set();
  let largestShardGroup = 0;
  for (let r = 0; r < shardBoard.length; r++) {
    for (let c = 0; c < shardBoard[r].length; c++) {
      if (!shardBoard[r][c]?.hasShard || visitedShards.has(r + ',' + c)) continue;
      const queue = [{ r, c }];
      visitedShards.add(r + ',' + c);
      let groupSize = 0;
      while (queue.length) {
        const cell = queue.shift();
        groupSize++;
        [{ r: cell.r - 1, c: cell.c }, { r: cell.r + 1, c: cell.c }, { r: cell.r, c: cell.c - 1 }, { r: cell.r, c: cell.c + 1 }].forEach(next => {
          const key = next.r + ',' + next.c;
          if (next.r < 0 || next.r >= shardBoard.length || next.c < 0 || next.c >= shardBoard.length || visitedShards.has(key)) return;
          if (shardBoard[next.r][next.c]?.hasShard) {
            visitedShards.add(key);
            queue.push(next);
          }
        });
      }
      largestShardGroup = Math.max(largestShardGroup, groupSize);
    }
  }

  // 既存の特製エリキシルを維持したうえで、特殊ポーションを優先判定する。
  const counts = Object.values(colorCounts).sort((a, b) => a - b);
  const balanced25 = sortedAttrs.length === 4 && state.cauldronSize === 5 && isFullPerfect &&
    counts[0] === 6 && counts[1] === 6 && counts[2] === 6 && counts[3] === 7;
  if (balanced25) {
    recipe = RECIPES[comboKey];
  } else if (largestShardGroup >= 7 && colorCounts.C > colorCounts.M && colorCounts.C > colorCounts.Y && colorCounts.C > colorCounts.W) {
    recipe = { name: '星降る夜の帷', isSpecial: true, specialColor: 'starryNight' };
  } else if (largestShardGroup >= 5) {
    recipe = { name: 'スピカドロップ', isSpecial: true, specialColor: 'spica' };
  } else if (colorCounts.W === 1 && colorCounts.M > 0 && colorCounts.C === 0 && colorCounts.Y === 0 && filledCells === totalCells) {
    recipe = { name: 'アップルパイ', isSpecial: true, displayType: 'applePie' };
  } else if (colorCounts.Y === 1 && colorCounts.W > 0 && colorCounts.C === 0 && colorCounts.M === 0 && filledCells === totalCells) {
    recipe = { name: 'にせミルク', isSpecial: true };
  } else if (sortedAttrs.length === 2) {
    const [a, b] = sortedAttrs;
    const colorA = legacyAttrToColor[a], colorB = legacyAttrToColor[b];
    const dominant = Math.abs(colorCounts[colorA] - colorCounts[colorB]) <= 1 ? 'equal' : (colorCounts[colorA] > colorCounts[colorB] ? a : b);
    recipe = RECIPES[comboKey + ':' + dominant] || null;
  } else if (sortedAttrs.length === 3) {
    recipe = RECIPES[comboKey] || RECIPES.failure;
  } else if (sortedAttrs.length === 4) {
    recipe = RECIPES.failure;
  }

  let qualityLabel = '—', priceMult = 1.0, sellRate = 0.70, qualityClass = '';
  if (pieces > 0) {
    const usageRate = filledCells / totalCells;
    let qualityRank = 1;
    if (usageRate >= 0.90) qualityRank = 5;
    else if (usageRate >= 0.75) qualityRank = 4;
    else if (usageRate >= 0.50) qualityRank = 3;
    else if (usageRate >= 0.30) qualityRank = 2;

    // 釜レベルごとの品質上限：Lv.1=良品、Lv.2=高品質、Lv.3=極上
    const maxQualityRank = state.cauldronSize === 3 ? 3 : state.cauldronSize === 4 ? 4 : 5;
    qualityRank = Math.min(qualityRank, maxQualityRank);

    const qualitySettings = {
      1: { label: '試作品', priceMult: 0.75, sellRate: 0.45, className: '' },
      2: { label: '並品', priceMult: 1.00, sellRate: 0.58, className: '' },
      3: { label: '良品', priceMult: 1.25, sellRate: 0.70, className: '' },
      4: { label: '高品質', priceMult: 1.50, sellRate: 0.85, className: 'quality-high' },
      5: { label: '極上', priceMult: 2.00, sellRate: 0.98, className: 'quality-high' }
    };
    const quality = qualitySettings[qualityRank];
    qualityLabel = quality.label;
    priceMult = quality.priceMult;
    sellRate = quality.sellRate;
    qualityClass = quality.className;
  }

  // 星屑の欠片：上下左右で隣接する欠片の組み合わせ1組につき250G。
  let shardPairs = 0;
  for (let r = 0; r < shardBoard.length; r++) {
    for (let c = 0; c < shardBoard[r].length; c++) {
      if (!shardBoard[r][c] || !shardBoard[r][c].hasShard) continue;
      if (c + 1 < shardBoard[r].length && shardBoard[r][c + 1] && shardBoard[r][c + 1].hasShard) shardPairs++;
      if (r + 1 < shardBoard.length && shardBoard[r + 1][c] && shardBoard[r + 1][c].hasShard) shardPairs++;
    }
  }
  const stardustBonus = shardPairs * 250;
  // 素材価値：C/M/Yは1マス300G、Wは1マス400G。通常ポーションには品質倍率を適用する。
  const materialValue = (colorCounts.C + colorCounts.M + colorCounts.Y) * 300 + colorCounts.W * 400;
  // 星屑の欠片ボーナスは、既存のポーション価格に加算する。
  const basePrice = recipe ? (recipe.isFailure || recipe.isElixir ? recipe.basePrice : Math.round((materialValue * priceMult) / 10) * 10) : 0;
  const finalPrice = recipe ? basePrice + stardustBonus : 0;
  return { pieces, filledCells, totalCells, isFullPerfect, sortedAttrs, recipe, qualityLabel, sellRate, qualityClass, materialValue, stardustBonus, finalPrice };
}
document.getElementById('btn-gather').addEventListener('click', () => {
  if (state.ap <= 0) { say('warnAp'); return; }
  state.ap -= 1;
  const count = Math.floor(Math.random() * 3) + 4 + Math.max(0, (state.basketLevel || 1) - 1);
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
  // 1個目は必ず完成。棚に2枠以上空きがある場合のみ、釜レベルに応じて2個目を抽選する。
  const extraPotionChance = info.recipe.isElixir ? 0 : (state.cauldronSize === 3 ? 0 : state.cauldronSize === 4 ? 0.20 : 0.35);
  const makeCount = 1 + (freeSlots >= 2 && Math.random() < extraPotionChance ? 1 : 0);
  for (let i = 0; i < makeCount; i++) {
    state.shelf.push({ id: 'pot-' + (potionIdCounter++), name: info.recipe.name, qualityLabel: info.qualityLabel, price: info.finalPrice, sellRate: info.sellRate, isUnsold: false, color: getPlacedPotionColor(), displayType: info.recipe.displayType || null });
  }
  recordRarePotionDiscovery(info.recipe.name);
  state.placedHerbs.length = 0;
  state.craftedToday = (state.craftedToday || 0) + 1;
  if (info.recipe.isElixir) state.elixirCraftedToday = true;
  const craftDialogueByQuality = {
    '試作品': 'craftPrototype',
    '並品': 'craftStandard',
    '良品': 'craftGood',
    '高品質': 'craftHigh',
    '極上': 'craftPerfect'
  };
  const craftLines = info.recipe.isFailure
    ? (DIALOGUES.potion['物体X'] || ['うーん……これは失敗ですね。'])
    : info.recipe.isSpecial
      ? [
          ...(DIALOGUES.specialPotionCommon || []),
          ...(DIALOGUES.potion[info.recipe.name] || [])
        ]
      : [
          ...(DIALOGUES.potion[info.recipe.name] || []),
          ...(DIALOGUES[craftDialogueByQuality[info.qualityLabel]] || []),
          ...(DIALOGUES.craftCommon || [])
        ];
  const selectedCraftLine = craftLines[Math.floor(Math.random() * craftLines.length)];
  if (selectedCraftLine) startDialogueTyping(selectedCraftLine);
  saveGame(); renderHeader(); renderCauldron(); renderShelf(); renderQuest();
});
document.getElementById('btn-upgrade-cauldron').addEventListener('click', () => {
  if (state.cauldronSize >= 5) return;
  if (state.money < state.cauldronUpgradeCost) { say('warnMoney'); return; }
  if (state.placedHerbs.length > 0) { state.placedHerbs.forEach(item => state.inventory.push(item.herb)); state.placedHerbs.length = 0; }
  state.money -= state.cauldronUpgradeCost; state.cauldronSize += 1;
  state.cauldronUpgradeCost = state.cauldronSize >= 5 ? 0 : 30000;
  say('upgrade'); saveGame(); renderAll();
});
document.getElementById('btn-upgrade-shelf').addEventListener('click', () => {
  if (state.shelfCapacity >= 8) return;
  if (state.money < state.shelfUpgradeCost) { say('warnMoney'); return; }
  state.money -= state.shelfUpgradeCost; state.shelfCapacity += 2;
  state.shelfUpgradeCost = state.shelfCapacity >= 8 ? 0 : 16000;
  say('upgrade'); saveGame(); renderHeader(); renderShelf();
});
document.getElementById('btn-upgrade-basket').addEventListener('click', () => {
  const level = state.basketLevel || 1;
  const costs = { 1: 8000, 2: 16000 };
  if (level >= 3) return;
  if (state.money < costs[level]) { say('warnMoney'); return; }
  state.money -= costs[level];
  state.basketLevel = level + 1;
  say('upgrade'); saveGame(); renderHeader(); renderShelf();
});
document.getElementById('btn-upgrade-ap').addEventListener('click', () => {
  if (state.maxAp >= 5) return;
  if (state.money < state.apUpgradeCost) { say('warnMoney'); return; }
  state.money -= state.apUpgradeCost; state.maxAp += 1; state.ap += 1;
  state.apUpgradeCost = state.maxAp >= 5 ? 0 : 24000;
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
  const debtPaid = Math.floor(Math.max(0, grossIncome) * 0.5);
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
  if (questIncomeEl) questIncomeEl.textContent = '＋ ' + questIncome.toLocaleString() + ' G';
  document.getElementById('result-debt-paid').textContent = '− ' + debtPaid.toLocaleString() + ' G';
  document.getElementById('result-living-cost').textContent = '− ' + DAILY_LIVING_COST.toLocaleString() + ' G';
  const extraRow = document.getElementById('result-extra-event');
  if (extraRow) { extraRow.textContent = extraEvent ? extraEvent.label + '：' + (extraAmount > 0 ? '＋ ' : extraAmount < 0 ? '− ' : '') + Math.abs(extraAmount).toLocaleString() + ' G' : 'なし'; extraRow.parentElement.style.display = extraEvent ? 'flex' : 'none'; }
  const netEl = document.getElementById('result-net-income');
  if (deficit > 0) { netEl.textContent = '− ' + Math.abs(netChange).toLocaleString() + ' G（不足 ' + deficit.toLocaleString() + ' Gを借金加算）'; netEl.style.color = '#9E4747'; }
  else if (netChange >= 0) { netEl.textContent = '＋ ' + netChange.toLocaleString() + ' G'; netEl.style.color = 'var(--accent-ultramarine)'; }
  else { netEl.textContent = '− ' + Math.abs(netChange).toLocaleString() + ' G'; netEl.style.color = '#9E4747'; }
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
  saveGame(); renderHeader(); renderShelf(); playSE('result');
  const summaryViewport = document.getElementById('result-summary-viewport');
  if (summaryViewport) summaryViewport.scrollTop = 0;
  el.resultModal.style.display = 'flex';
});
document.getElementById('btn-next-day').addEventListener('click', () => {
  el.resultModal.style.display = 'none';
  const summaryViewport = document.getElementById('result-summary-viewport');
  if (summaryViewport) summaryViewport.scrollTop = 0;
  state.day += 1; state.ap = state.maxAp;

  state.quests = (state.quests || []).filter(q => q.status !== 'delivered' && (q.isSpecial || state.day <= q.expiresDay));
  if (!Number.isFinite(state.nextQuestDay)) state.nextQuestDay = state.day;
  let normalQuestArrived = false;
  if (state.quests.length < 3) {
    const roll = Math.random();
    let generated = null;
    if (state.day <= 13) {
      if (roll < 0.50) generated = generateNormalQuestByType();
      else if (roll < 0.75) generated = generateUrgentQuest();
    } else {
      if (roll < 0.50) generated = generateNormalQuestByType();
      else if (roll < 0.75) generated = generateUrgentQuest();
      else generated = generateDifficultQuest();
    }
    if (generated) {
      state.questReceivedDay = state.day;
      normalQuestArrived = true;
    }
  }
  processSpecialQuestSchedule();
  saveGame(); renderHeader(); renderQuest();
  if (state.debt <= 0) startEnding();
  else if (state.specialQuestArrivalClient) startDialogueTyping(SPECIAL_QUEST_DIALOGUES[state.specialQuestArrivalClient]);
  else if (normalQuestArrived) startDialogueTyping('依頼が届きましたよ！');
  else say('newDay');
});
document.getElementById('btn-hard-reset').addEventListener('click', () => {
  if (!window.confirm('現在の進行データを消去して、1日目からやり直しますか？')) return;
  localStorage.removeItem('kuzuboshi_atelier_v2');
  state = { day: 1, ap: 3, maxAp: 3, apUpgradeCost: 12000, money: 5000, debt: 500000, hasSeenEnding: false, discoveredRarePotions: [], cauldronSize: 3, cauldronUpgradeCost: 15000, shelfCapacity: 4, shelfUpgradeCost: 8000, basketLevel: 1, attrBag: new Array(), inventory: new Array(), placedHerbs: new Array(), shelf: new Array(), quests: [], nextQuestDay: 2, questIncomeToday: 0 };
  setupInitialData(); ensureExtraSystems(); saveGame(); renderAll(); startOpening();
});
const QUEST_CLIENTS = [
  'お菓子屋の看板娘', 'お人好しの旅商人', '駆け出しの冒険者', '夢見がちな発明家', '腕自慢の若い剣士',
  '旅する薬士', '素材集めが趣味の学者', '修行中の料理人', 'のんびり屋の採取家', 'キノコに詳しい王女',
  '自称・天才発明家', '甘いもの好きの騎士', '秘密を抱えた少女', '妖精を見たという少年', '収集家の老人',
  'お宝探しが趣味の貴族', 'いつも眠そうな魔女', '方向音痴の旅人', '妙に元気な行商人', '森の奥に住む少女',
  '月明かりを待つ旅人', '星を研究する学者', '精霊と話せる女の子', '花の香りをまとう女性', '古い約束を守る老人',
  '夢を集める旅商人', '湖畔に暮らす薬士', '忘れられた庭の番人', '小さな森の妖精', '毎日が記念日の奥様',
  'お腹を空かせた騎士', '恋する見習い職人', 'キノコ嫌いの薬士', 'お昼寝好きな門番', '自信のなさそうな少年',
  'いつも失敗する発明家', '優しそうなおばあさん', 'ちょっと欲張りな商人', '酒場のマスター'
];
const DIFFICULT_QUEST_REQUESTS = [
  { line: '身体を温めたい', potions: ['ほのおトニック', 'ひだまりの霊薬'] },
  { line: '寒さに負けたくない', potions: ['ほのおトニック', 'ひだまりの霊薬'] },
  { line: '凍えずに旅したい', potions: ['ほのおトニック', 'ひだまりの霊薬'] },
  { line: '指先を温めたい', potions: ['ほのおトニック', 'ひだまりの霊薬'] },
  { line: '喉の渇きを防ぎたい', potions: ['うるおいの雫薬'] },
  { line: '砂漠を旅するんだ', potions: ['うるおいの雫薬'] },
  { line: '甘いお薬がほしい', potions: ['ゆめいろの霊薬', 'ハニーネクター'] },
  { line: '甘くておいしい薬は？', potions: ['ゆめいろの霊薬', 'ハニーネクター'] },
  { line: '肌をきらきらさせたい', potions: ['たそがれサルヴ'] },
  { line: 'メイクもできる薬は？', potions: ['たそがれサルヴ'] },
  { line: 'ふにふにした塗り心地の薬がほしい', potions: ['マシュマロ軟膏'] },
  { line: '薬草の香りですーっとしたい', potions: ['ミントサルヴ'] },
  { line: '雪のように溶ける塗り薬がほしい', potions: ['わたゆきサルヴ'] },
  { line: '暑さを忘れたい', potions: ['ひょうむの冷薬'] },
  { line: '火照りを冷ましたい', potions: ['ひょうむの冷薬'] },
  { line: '涼しく過ごしたい', potions: ['ひょうむの冷薬'] },
  { line: '火山へ向かうんだ', potions: ['ひょうむの冷薬'] },
  { line: 'なんだかすっきりしたい', potions: ['ひょうむの冷薬', 'ミントサルヴ'] },
  { line: '魔物に見つかりたくない', potions: ['あさつゆの聖水'] },
  { line: '森を安全に歩きたい', potions: ['あさつゆの聖水'] },
  { line: 'もっと速く走りたい', potions: ['はやてシロップ', 'そよかぜの秘薬'] },
  { line: '急いで町へ行きたい', potions: ['はやてシロップ', 'そよかぜの秘薬'] },
  { line: '足取りを軽くしたい', potions: ['はやてシロップ', 'そよかぜの秘薬'] },
  { line: '急ぎの用事を済ませたい', potions: ['はやてシロップ', 'そよかぜの秘薬'] },
  { line: '少しだけ早く動きたい', potions: ['そよかぜの秘薬'] },
  { line: '夜空のようなお薬が見たい', potions: ['ほしくずの秘薬', 'おつきさまの雫', '星降る夜の帷'] },
  { line: 'しゅわしゅわが好き', potions: ['ライムトニック'] },
  { line: '刺激のある薬がほしい', potions: ['ライムトニック'] },
  { line: '薬酒みたいに飲みたい', potions: ['ライムトニック', 'ハニーネクター', 'カシスドロップ'] },
  { line: '蜂蜜味のお薬がほしい', potions: ['ハニーネクター'] },
  { line: '塗り薬がほしい', potions: ['たそがれサルヴ', 'マシュマロ軟膏', 'ミントサルヴ', 'わたゆきサルヴ', 'ほしあめサルヴ'] },
  { line: '塗るお薬がほしい', potions: ['たそがれサルヴ', 'マシュマロ軟膏', 'ミントサルヴ', 'わたゆきサルヴ', 'ほしあめサルヴ'] },
  { line: '肌に塗って使いたい', potions: ['たそがれサルヴ', 'マシュマロ軟膏', 'ミントサルヴ', 'わたゆきサルヴ', 'ほしあめサルヴ'] }
];
const SPECIAL_QUEST_CLIENTS = [
  '里中　蛍', '仁部　蒼時', 'くずのは', '宮瀬　唯一', '魔王城', 'アリス'
];
const SPECIAL_QUEST_DIALOGUES = {
  '里中　蛍': '酒場のトップランカー、蛍さんから依頼が来ました！',
  '仁部　蒼時': '最近農家から転職した、仁部さんから依頼が来ました！',
  'くずのは': 'アトリエの仲間、くずのはちゃんからの依頼です。',
  '宮瀬　唯一': 'ししょーから試験を兼ねた依頼をもらいました！',
  '魔王城': '噂の魔王城、侍女さんからご依頼です！',
  'アリス': '酒場「シャンデリア」のマスター、アリスさんから依頼です！'
};
const SPECIAL_QUEST_DELIVERY_DIALOGUES = {
  '里中　蛍': ['今日も仁部さんと探検でしょうか。いってらっしゃーい！', '今日も仁部さんと探検でしょうか。お気をつけて！'],
  '仁部　蒼時': ['今日も蛍さんと探検でしょうか。いってらっしゃーい！', '今日も蛍さんと探検でしょうか。お気をつけて！'],
  'くずのは': ['依頼じゃなくても作るのになー。', 'なにに使うんでしょうか…。'],
  '宮瀬　唯一': ['上手に調合できるたかな……。', 'えへへ、褒められたんですかね？'],
  '魔王城': ['勇者を追い払うお仕事に使うんでしょうか。', '魔王侍女さん、かわいかったなー。'],
  'アリス': ['こちらこそ、いつも斡旋ありがとうございます！', 'こちらこそ、いつもご贔屓です！']
};
const SPECIAL_QUEST_CARD_LINES = {
  '里中　蛍': { requestLines: ['遺跡の探索準備で、「{name}」を1つ。', '「{name}」を遺跡の探索用に1つ。'], deliveryLines: ['品質がよくて助かります。お釣りはいりません。', 'お釣りはいりません。……仁部さん、喜ぶかな。'] },
  '仁部　蒼時': { requestLines: ['遺跡の探索準備で、「{name}」をお願いしようかな。', '「{name}」を遺跡の探索用に1つ、お願いね。'], deliveryLines: ['いつも助かるよ。これで蛍さんも安心だね。', 'くずぼし印は高品質だね。お釣りはいらないよ。'] },
  'くずのは': { requestLines: ['在庫確認も兼ねて、「{name}」を作って。', '品質チェック。「{name}」を作って。'], deliveryLines: ['必要な品質は満たしてる。ありがとう。', '品質クリア。問題ない。'] },
  '宮瀬　唯一': { requestLines: ['{name}'], deliveryLines: ['まあ及第点だな。回復薬になっただけいい。', 'ちゃんと回復薬だな。及第点だ。'] },
  '魔王城': { requestLines: ['勇者様対策に、「{name}」をご用意ください。', '「{name}」をご用意いただきたいのですが。'], deliveryLines: ['これで勇者様御一行を存分に、遠慮なく追い払えます。', 'さすが宮瀬様のお弟子様。品質十分です。'] },
  'アリス': { requestLines: ['酒場の常連さん向けに、「{name}」を一本お願いできる？', '急遽、常連さんが「{name}」を欲しいそうなの。'], deliveryLines: ['いい仕上がりね。今夜のカウンターに並べておくわ。', 'いつもありがとう。報酬を少し多めに渡すわね。'] }
};
const QUEST_QUALITIES = [
  { label: '試作品', rank: 0 },
  { label: '並品', rank: 1 },
  { label: '良品', rank: 2 },
  { label: '高品質', rank: 3 },
  { label: '極上', rank: 4 }
];
const LEGACY_QUALITY_LABELS = {
  '試作品（小盛）': '試作品',
  '最高品質': '高品質',
  '極上・満タン完璧': '極上'
};
function normalizeQualityLabel(label) {
  const normalized = String(label || '').replace(/[✦]/g, '').trim();
  return LEGACY_QUALITY_LABELS[normalized] || normalized;
}
function getQuestQualityRank(label) {
  const normalized = normalizeQualityLabel(label);
  const found = QUEST_QUALITIES.find(q => q.label === normalized);
  return found ? found.rank : 0;
}
function getQuestReward(quest, potionPrice) {
  const bonusRate = quest.isSpecial
    ? 2.00
    : quest.isDifficult
      ? 3.00
      : quest.isUrgent
        ? 1.25 : 1.20;
  // 高品質な依頼ほど高価なポーションが必要になるため、納品したポーションの価格を報酬の基準にする。
  return Math.round(potionPrice * bonusRate);
}
function getQuestQualityForCurrentCauldron() {
  // 依頼品質は良品以上。釜Lv.1=良品、Lv.2=高品質まで、Lv.3=極上まで。
  const maxRank = state.cauldronSize === 3 ? 2 : state.cauldronSize === 4 ? 3 : 4;
  const rank = 2 + Math.floor(Math.random() * (maxRank - 1));
  return QUEST_QUALITIES.find(quality => quality.rank === rank);
}
function getQuestRecipe() {
  const keys = Object.keys(RECIPES).filter(k => {
    const recipe = RECIPES[k];
    if (recipe.isElixir || recipe.isFailure) return false;
    if (state.day > 7) return true;
    const attrs = k.split(':')[0].split('+');
    return attrs.length > 0 && attrs.every(attr => ['C', 'M', 'Y'].includes(ATTR_NAMES[attr]));
  });
  return RECIPES[keys[Math.floor(Math.random() * keys.length)]];
}
function getAvailableDifficultQuestRequests() {
  return DIFFICULT_QUEST_REQUESTS.map(request => ({
    line: request.line,
    potions: request.potions.filter(name => {
      const recipeEntries = Object.entries(RECIPES).filter(([, recipe]) => recipe.name === name && !recipe.isElixir && !recipe.isFailure);
      if (!recipeEntries.length) return name === '星降る夜の帷' && state.day > 7;
      return state.day > 7 || recipeEntries.some(([key]) => key.split(':')[0].split('+').every(attr => ['C', 'M', 'Y'].includes(ATTR_NAMES[attr])));
    })
  })).filter(request => request.potions.length > 0);
}
function createQuestRecord({ client, targetName, targetNames, requestLine, deadlineDays, isDifficult = false, isUrgent = false }) {
  const requiredQuality = getQuestQualityForCurrentCauldron();
  const quest = {
    id: 'quest-' + Date.now() + '-' + Math.floor(Math.random() * 100000),
    client, targetName,
    ...(targetNames ? { targetNames } : {}),
    ...(requestLine ? { requestLine } : {}),
    qualityLabel: requiredQuality.label, qualityRank: requiredQuality.rank,
    deadlineDays, expiresDay: state.day + deadlineDays - 1,
    ...(isDifficult ? { isDifficult: true } : {}),
    ...(isUrgent ? { isUrgent: true } : {}),
    status: 'active'
  };
  state.quests.push(quest);
  return quest;
}
function generateNewQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const recipe = getQuestRecipe();
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = [1, 2, 3, 4, 5, 5, 6, 7][Math.floor(Math.random() * 8)];
  return createQuestRecord({ client, targetName: recipe.name, deadlineDays });
}
function generateNormalQuestByType() {
  const roll = Math.random();
  if (roll < 0.95) return generateNewQuest();
  if (roll < 0.975) return generatePotionHintQuest();
  return generateDifficultHintQuest();
}
function generateUrgentQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const recipe = getQuestRecipe();
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = Math.random() < 0.5 ? 1 : 2;
  return createQuestRecord({ client, targetName: recipe.name, deadlineDays, isUrgent: true });
}
function generateDifficultQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const available = getAvailableDifficultQuestRequests();
  if (!available.length) return null;
  const request = available[Math.floor(Math.random() * available.length)];
  const targetNames = request.potions;
  const targetName = targetNames[Math.floor(Math.random() * targetNames.length)];
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = 5 + Math.floor(Math.random() * 3);
  return createQuestRecord({ client, targetName, targetNames, requestLine: request.line, deadlineDays, isDifficult: true });
}
const POTION_HINT_REQUESTS = [
  { potion: 'アップルパイ', line: 'アップルパイが食べたい。' },
  { potion: 'にせミルク', line: '牧場の牛乳が飲みたい。' },
  { potion: '星降る夜の帷', line: '満天星空な夜の帷をみてみたい。' },
  { potion: 'スピカドロップ', line: '星の名前がついたお薬がほしい。' },
  { potion: '特製エリキシル', line: '完璧な回復薬が欲しい。' }
];
function generatePotionHintQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const available = POTION_HINT_REQUESTS.filter(item => Object.values(RECIPES).some(recipe => recipe.name === item.potion));
  if (!available.length) return generateNewQuest();
  const hint = available[Math.floor(Math.random() * available.length)];
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = [1, 2, 3, 4, 5, 5, 6, 7][Math.floor(Math.random() * 8)];
  return createQuestRecord({ client, targetName: hint.potion, requestLine: hint.line, deadlineDays });
}
function generateDifficultHintQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const available = getAvailableDifficultQuestRequests();
  if (!available.length) return generateDifficultQuest();
  const request = available[Math.floor(Math.random() * available.length)];
  const targetNames = request.potions;
  const targetName = targetNames[Math.floor(Math.random() * targetNames.length)];
  const client = QUEST_CLIENTS[Math.floor(Math.random() * QUEST_CLIENTS.length)];
  const deadlineDays = 5 + Math.floor(Math.random() * 3);
  return createQuestRecord({ client, targetName, targetNames, requestLine: request.line, deadlineDays, isDifficult: true });
}
function generateSpecialQuest() {
  if (!Array.isArray(state.quests)) state.quests = [];
  if (state.quests.length >= 3) return null;
  const recipe = getQuestRecipe();
  let availableClients = SPECIAL_QUEST_CLIENTS;
  if (state.day <= 7) {
    const previousClient = state.lastSpecialQuestClient
      || [...state.quests].reverse().find(q => q.isSpecial && q.client)?.client;
    const alternatives = SPECIAL_QUEST_CLIENTS.filter(name => name !== previousClient);
    if (alternatives.length) availableClients = alternatives;
  }
  const client = availableClients[Math.floor(Math.random() * availableClients.length)];
  if (state.day <= 7) state.lastSpecialQuestClient = client;
  const lines = SPECIAL_QUEST_CARD_LINES[client] || {};
  const requestLines = lines.requestLines || [];
  const deliveryLines = lines.deliveryLines || [];
  const requestLine = recipe.name;
  const deliveryLine = deliveryLines.length ? deliveryLines[Math.floor(Math.random() * deliveryLines.length)] : '';
  const requiredQuality = getQuestQualityForCurrentCauldron();
  const quest = {
    id: 'special-quest-' + Date.now() + '-' + Math.floor(Math.random() * 100000),
    client, targetName: recipe.name, requestLine, deliveryLine,
    qualityLabel: requiredQuality.label, qualityRank: requiredQuality.rank,
    deadlineDays: null, expiresDay: null, isSpecial: true,
    status: 'active'
  };
  state.quests.push(quest);
  state.specialQuestArrivalClient = client;
  return quest;
}
function processSpecialQuestSchedule() {
  if (!Number.isFinite(state.specialQuestPending)) state.specialQuestPending = 0;
  if (!Number.isFinite(state.nextSpecialQuestDay)) state.nextSpecialQuestDay = 12;
  state.specialQuestArrivalClient = null;

  if (state.day <= 7) {
    if (!generateSpecialQuest()) state.specialQuestPending++;
    return;
  }
  if (state.specialQuestPending > 0) {
    if (generateSpecialQuest()) {
      state.specialQuestPending--;
      state.nextSpecialQuestDay = state.day + 5;
    }
    return;
  }
  if (state.day < state.nextSpecialQuestDay) return;
  if (generateSpecialQuest()) state.nextSpecialQuestDay = state.day + 5;
  else state.specialQuestPending++;
}
function completeQuest(questId) {
  const quest = (state.quests || []).find(q => q.id === questId && q.status === 'active');
  if (!quest) return;
  const requiredRank = Number.isFinite(quest.qualityRank)
    ? quest.qualityRank
    : getQuestQualityRank(quest.qualityLabel);
  const acceptedNames = Array.isArray(quest.targetNames) && quest.targetNames.length
    ? quest.targetNames
    : [quest.targetName];
  const bestIdx = state.shelf.findIndex(p =>
    acceptedNames.includes(p.name.trim()) && getQuestQualityRank(p.qualityLabel) >= requiredRank
  );
  if (bestIdx === -1) return;
  const [deliveredPotion] = state.shelf.splice(bestIdx, 1);
  const reward = getQuestReward(quest, deliveredPotion.price);
  quest.status = 'delivered';
  quest.deliveredReward = reward;
  quest.deliveredPotionPrice = deliveredPotion.price;
  state.questIncomeToday = (state.questIncomeToday || 0) + reward;
  state.questDeliveredToday = (state.questDeliveredToday || 0) + 1;
  if (quest.isSpecial && SPECIAL_QUEST_DELIVERY_DIALOGUES[quest.client]) {
    const lines = SPECIAL_QUEST_DELIVERY_DIALOGUES[quest.client];
    startDialogueTyping(lines[Math.floor(Math.random() * lines.length)]);
  } else {
    say('questComplete');
  }
  saveGame(); renderHeader(); renderShelf(); renderQuest();
}
function skipQuest(questId) {
  if (!state.quests) return;
  state.quests = state.quests.filter(q => q.id !== questId);
  startDialogueTyping('この依頼は見送りますか。');
  saveGame(); renderQuest();
}
function setupInitialData() {
  state.attrBag = new Array();
  // 初期所持分は最初の3個に基本3属性を1色ずつ保証し、4個目はランダムにする。
  const startingAttrs = ['fire', 'water', 'wind'];
  for (let i = startingAttrs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [startingAttrs[i], startingAttrs[j]] = [startingAttrs[j], startingAttrs[i]];
  }
  state.inventory = [
    createHerbWithAttr(startingAttrs[0], true),
    createHerbWithAttr(startingAttrs[1], false),
    createHerbWithAttr(startingAttrs[2], false),
    createRandomHerb(false, false)
  ];
  state.shelf = new Array();
  state.placedHerbs = new Array();
  state.quests = [];
  state.questIncomeToday = 0;
  state.specialQuestPending = 0;
  state.nextSpecialQuestDay = 12;
  processSpecialQuestSchedule();
}
const SAVE_KEY = 'kuzuboshi_atelier_v2';
const SAVE_VERSION = 2;
const AUTO_BACKUP_KEY = 'kuzuboshi_atelier_auto_backups_v1';
const AUTO_BACKUP_LIMIT = 5;

function readAutoBackups() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUTO_BACKUP_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.data === 'string') : [];
  } catch (error) {
    console.warn('自動バックアップ一覧を読み込めませんでした。', error);
    return [];
  }
}

function createAutoBackup(saveText) {
  try {
    const backups = readAutoBackups();
    backups.push({ savedAt: new Date().toISOString(), data: saveText });
    const latest = backups.slice(-AUTO_BACKUP_LIMIT);
    localStorage.setItem(AUTO_BACKUP_KEY, JSON.stringify(latest));
    updateBackupStatus();
    return true;
  } catch (error) {
    // 自動バックアップの失敗で通常のセーブやゲーム進行を妨げない。
    console.warn('自動バックアップを作成できませんでした。', error);
    updateBackupStatus();
    return false;
  }
}

function updateBackupStatus() {
  const status = document.getElementById('backup-status');
  if (!status) return;
  const backups = readAutoBackups();
  if (!backups.length) {
    status.textContent = '自動バックアップ：まだありません';
    return;
  }
  const latest = new Date(backups[backups.length - 1].savedAt);
  const dateText = Number.isNaN(latest.getTime()) ? '保存済み' : latest.toLocaleString('ja-JP');
  status.textContent = '自動バックアップ：' + backups.length + '/' + AUTO_BACKUP_LIMIT + '世代（最新 ' + dateText + '）';
}

function downloadManualBackup() {
  try {
    const saveText = JSON.stringify({ backupFormat: 1, game: JSON.parse(JSON.stringify(state)) }, null, 2);
    const blob = new Blob([saveText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.href = url;
    link.download = 'くずぼしのアトリエ_backup_' + stamp + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('バックアップファイルを作成できませんでした。', error);
    window.alert('バックアップファイルを作成できませんでした。');
  }
}

function saveGame() {
  try {
    state.saveVersion = SAVE_VERSION;
    const saveText = JSON.stringify(state);
    localStorage.setItem(SAVE_KEY, saveText);
    createAutoBackup(saveText);
    return true;
  } catch (error) {
    console.error('セーブデータを保存できませんでした。', error);
    return false;
  }
}

function migrateSaveData(data) {
  const version = Number.isFinite(data.saveVersion) ? data.saveVersion : 0;

  // 旧形式の保存データだけに適用する移行処理。
  if (version < 1 && !data.balanceUpdateV1) {
    if (Array.isArray(data.shelf)) {
      data.shelf.forEach(potion => {
        if (potion.originalPrice && potion.originalPrice > potion.price) potion.price = potion.originalPrice;
        delete potion.originalPrice;
      });
    }
    data.attrBag = [];
    data.balanceUpdateV1 = true;
  }

  if (!Array.isArray(data.quests)) {
    data.quests = data.currentQuest ? [{
      ...data.currentQuest,
      id: 'legacy-' + data.day,
      basePrice: (Object.values(RECIPES).find(recipe => recipe.name === data.currentQuest.targetName) || {}).basePrice || 1000,
      qualityLabel: '試作品',
      qualityRank: 0,
      deadlineDays: 5,
      expiresDay: data.day + 4,
      status: 'active'
    }] : [];
    delete data.currentQuest;
  }

  // 旧依頼の報酬方式だけを移行する。依頼品質は保存値を維持する。
  if (version < 2) {
    data.quests.forEach(quest => {
      if (quest.status !== 'active') return;
      delete quest.basePrice;
      delete quest.reward;
    });
  }

  data.saveVersion = SAVE_VERSION;
  return data;
}

function validateSaveData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('セーブデータの形式が正しくありません。');

  const arrayDefaults = {
    attrBag: [], inventory: [], placedHerbs: [], shelf: [], quests: [], discoveredRarePotions: [], recentResultSkits: []
  };
  Object.entries(arrayDefaults).forEach(([key, fallback]) => {
    if (!Array.isArray(data[key])) data[key] = fallback.slice();
  });

  const numericDefaults = {
    day: 1, ap: 3, maxAp: 3, money: 5000, debt: 500000, cauldronSize: 3,
    shelfCapacity: 4, basketLevel: 1, questIncomeToday: 0, specialQuestPending: 0
  };
  Object.entries(numericDefaults).forEach(([key, fallback]) => {
    if (!Number.isFinite(data[key])) data[key] = fallback;
  });

  data.day = Math.max(1, Math.floor(data.day));
  data.cauldronSize = Math.max(3, Math.min(5, Math.floor(data.cauldronSize)));
  data.shelfCapacity = Math.max(1, Math.min(8, Math.floor(data.shelfCapacity)));
  data.basketLevel = Math.max(1, Math.min(3, Math.floor(data.basketLevel)));
  data.maxAp = Math.max(1, Math.floor(data.maxAp));
  data.ap = Math.max(0, Math.min(data.maxAp, Math.floor(data.ap)));
  data.money = Math.max(0, data.money);
  data.debt = Math.max(0, data.debt);

  if (!Number.isFinite(data.nextQuestDay)) data.nextQuestDay = Math.max(14, data.day + 1);
  if (!Number.isFinite(data.nextSpecialQuestDay)) data.nextSpecialQuestDay = data.day < 12 ? 12 : 12 + (Math.floor((data.day - 12) / 5) + 1) * 5;
  return data;
}

function normalizeLoadedSave(data) {
  data = migrateSaveData(data);
  data = validateSaveData(data);

  // 設備価格は進行段階から算出する表示用の値。
  data.cauldronUpgradeCost = data.cauldronSize >= 5 ? 0 : (data.cauldronSize >= 4 ? 30000 : 15000);
  data.apUpgradeCost = data.maxAp >= 5 ? 0 : (data.maxAp >= 4 ? 24000 : 12000);
  data.shelfUpgradeCost = data.shelfCapacity >= 8 ? 0 : (data.shelfCapacity >= 6 ? 16000 : 8000);

  data.attrBag = Array.isArray(data.attrBag) ? data.attrBag : [];
  data.quests.forEach(quest => {
    quest.qualityLabel = normalizeQualityLabel(quest.qualityLabel);
  });
  data.shelf.forEach(potion => {
    potion.qualityLabel = normalizeQualityLabel(potion.qualityLabel);
  });
  ensureExtraSystems();
  return data;
}

function createNewGame() {
  state = {
    day: 1, ap: 3, maxAp: 3, apUpgradeCost: 12000, money: 5000, debt: 500000,
    hasSeenEnding: false, discoveredRarePotions: [], cauldronSize: 3,
    cauldronUpgradeCost: 15000, shelfCapacity: 4, shelfUpgradeCost: 8000,
    basketLevel: 1, attrBag: [], inventory: [], placedHerbs: [], shelf: [],
    quests: [], nextQuestDay: 2, questIncomeToday: 0, saveVersion: SAVE_VERSION
  };
  setupInitialData();
  ensureExtraSystems();
}

function initGame() {
  let saved = null;
  try {
    saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      state = normalizeLoadedSave(JSON.parse(saved));
      if (state.quests.length === 0 && state.day >= 14) generateNewQuest();
    } else {
      createNewGame();
      startOpening();
    }
  } catch (error) {
    console.error('セーブデータの読み込みに失敗しました。', error);
    createNewGame();
    startOpening();
  }

  herbIdCounter = 1000;
  potionIdCounter = 1000;
  saveGame();
  updateBackupStatus();
  renderAll();
}

const manualBackupButton = document.getElementById('btn-manual-backup');
if (manualBackupButton) manualBackupButton.addEventListener('click', downloadManualBackup);

initGame();
