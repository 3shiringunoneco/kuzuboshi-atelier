const el = {
  dayCount: document.getElementById('day-count'),
  apCurrent: document.getElementById('ap-current'),
  apMax: document.getElementById('ap-max'),
  apDots: document.getElementById('ap-dots'),
  goldAmount: document.getElementById('current-gold'),
  debtRemaining: document.getElementById('debt-remaining'),
  debtBar: document.getElementById('debt-progress-bar'),
  dialogueText: document.getElementById('dialogue-text'),
  kuzuboshiPortrait: document.getElementById('kuzuboshi-portrait'),
  inventoryCount: document.getElementById('inventory-count'),
  inventoryList: document.getElementById('inventory-list'),
  cauldronTitle: document.querySelector('#cauldron-panel .section-title span:first-child'),
  cauldronSizeLabel: document.getElementById('cauldron-size-label'),
  cauldronGrid: document.getElementById('cauldron-grid'),
  potionLiquid: document.querySelector('.potion-swatch-liquid'),
  predictionResult: document.getElementById('prediction-result'),
  shelfCountLabel: document.getElementById('shelf-capacity'),
  shelfList: document.getElementById('shelf-list'),
  btnUpgradeCauldron: document.getElementById('btn-upgrade-cauldron'),
  btnUpgradeShelf: document.getElementById('btn-upgrade-shelf'),
  btnUpgradeAp: document.getElementById('btn-upgrade-ap'),
  btnUpgradeBasket: document.getElementById('btn-upgrade-basket'),
  costUpgradeBasket: document.getElementById('basket-upgrade-cost'),
  costUpgradeCauldron: document.getElementById('cauldron-upgrade-cost'),
  costUpgradeShelf: document.getElementById('shelf-upgrade-cost'),
  costUpgradeAp: document.getElementById('ap-upgrade-cost'),
  costRepayExtra: document.getElementById('repay-extra-cost'),
  cauldronUpgradeTitle: document.getElementById('cauldron-upgrade-title'),
  cauldronUpgradeDescription: document.getElementById('cauldron-upgrade-description'),
  shelfUpgradeTitle: document.getElementById('shelf-upgrade-title'),
  shelfUpgradeDescription: document.getElementById('shelf-upgrade-description'),
  basketUpgradeTitle: document.getElementById('basket-upgrade-title'),
  basketUpgradeDescription: document.getElementById('basket-upgrade-description'),
  apUpgradeTitle: document.getElementById('ap-upgrade-title'),
  apUpgradeDescription: document.getElementById('ap-upgrade-description'),
  btnRepayExtra: document.getElementById('btn-repay-extra'),
  questBox: document.getElementById('quest-box'),
  resultModal: document.getElementById('result-modal')
};
let selectedHerbId = null;
let kuzuboshiIsBlinking = false;
let kuzuboshiIsTalking = false;
let kuzuboshiMouthOpen = false;
let kuzuboshiMouthOActive = false;
let kuzuboshiMouthOTimer = null;
let kuzuboshiBlinkFrame = 0;
let dialogueTypingTimer = null;
let kuzuboshiIdleDialogueTimer = null;
let dialogueFullText = '';
let dialogueIsTyping = false;
let kuzuboshiBlinkTimer = null;
let kuzuboshiExpression = 'auto';
let kuzuboshiSweatFrame = 'sweat01';
let kuzuboshiExpressionTimers = [];

// 表情画像を先に読み込んで、切り替え時の読み込み遅延を防ぐ。
const kuzuboshiPortraitFiles = [
  'idle', 'blink01', 'blink02',
  'talk', 'talk_blink01', 'talk_blink02',
  'o', 'wide', 'sweat01', 'sweat02', 'sweat03'
];
const kuzuboshiPortraitImages = {};
kuzuboshiPortraitFiles.forEach(name => {
  const image = new Image();
  image.src = new URL('kuzuboshi/kuzuboshi_' + name + '.png', document.baseURI).href;
  kuzuboshiPortraitImages[name] = image;
});

function renderKuzuboshiPortrait() {
  const portrait = el.kuzuboshiPortrait;
  if (!portrait) return;

  let file = 'idle';
  if (kuzuboshiExpression === 'o' || kuzuboshiExpression === 'wide') {
    file = kuzuboshiExpression;
  } else if (kuzuboshiExpression === 'sweat') {
    file = kuzuboshiSweatFrame;
  } else if (kuzuboshiExpression === 'soft' || kuzuboshiExpression === 'idle') {
    // 待機セリフを含め、話している間は口パクを優先する。
    // 目元の表情固定より、talk / o の口の切り替えを優先して発話を見せる。
    if (kuzuboshiIsTalking) {
      file = kuzuboshiMouthOActive ? 'o' : kuzuboshiMouthOpen ? 'talk' : 'idle';
    } else {
      file = kuzuboshiExpression === 'soft' ? 'blink02' : 'idle';
    }
  } else if (kuzuboshiIsTalking) {
    if (kuzuboshiBlinkFrame === 2) file = 'talk_blink01';
    else if (kuzuboshiBlinkFrame === 1) file = 'talk_blink02';
    else file = kuzuboshiMouthOActive ? 'o' : kuzuboshiMouthOpen ? 'talk' : 'idle';
  } else {
    file = kuzuboshiBlinkFrame === 2 ? 'blink01'
      : kuzuboshiBlinkFrame === 1 ? 'blink02' : 'idle';
  }

  const nextSrc = kuzuboshiPortraitImages[file].src;
  if (portrait.src !== nextSrc) portrait.src = nextSrc;
}

function setKuzuboshiMood(talking = false) {
  kuzuboshiIsTalking = talking;
  if (!talking) {
    kuzuboshiMouthOpen = false;
    kuzuboshiMouthOActive = false;
    if (kuzuboshiMouthOTimer) clearTimeout(kuzuboshiMouthOTimer);
    kuzuboshiMouthOTimer = null;
  }
  renderKuzuboshiPortrait();
}

function finishDialogueTyping() {
  if (dialogueTypingTimer) clearTimeout(dialogueTypingTimer);
  dialogueTypingTimer = null;
  if (el.dialogueText) el.dialogueText.textContent = dialogueFullText;
  dialogueIsTyping = false;
  setKuzuboshiMood(false);
  clearKuzuboshiExpressionTimers();
  kuzuboshiExpression = 'auto';
  renderKuzuboshiPortrait();
  scheduleKuzuboshiIdleDialogue();
}

// セリフの内容から既存画像の表情を選ぶ。該当しない説明文は通常表情(auto)にする。
function getKuzuboshiLineExpression(text) {
  const line = String(text);

  // 個別指定：セリフの意味に合わせて既存画像を選ぶ
  // 調合中の待機セリフ：内容に合わせて既存表情を割り当てる
  if (line.includes('あと少し入りそうですね')) return 'auto';
  if (line.includes('きれいに詰められると気持ちいいですね')) return 'soft';
  if (line.includes('この組み合わせ、どんなお薬になるんでしょう')) return 'soft';
  if (line.includes('うーん……なかなか悩ましいですね')) return 'idle';
  if (line.includes('もう少しで完成しそうですね！')) return 'wide';
  if (line.includes('薬草の中のお星さまは、つなげるとよいみたいです！')) return 'wide';
  if (line.includes('うーん、じっくり考えましょう！')) return 'idle';
  if (line.includes('お茶でも淹れてきましょうか')) return 'soft';
  if (line.includes('そういえば、お昼ご飯は何にしましょう')) return 'soft';
  if (line.includes('んぅ……ちょっと眠くなってきました')) return 'wakeSoft';
  if (line.includes('ししょー、今頃どこで何をしているんでしょうね')) return 'soft';
  if (line.includes('くずのはちゃん、何かお手伝いしてくれないかなあ')) return 'idle';
  if (line.includes('クッキーとマフィンだったら')) return 'soft';
  if (line.includes('星屑の欠片をくっつけるといいみたいです')) return 'wide';
  if (line.includes('あっ、ししょーに聞きたいことがあるんだった')) return 'idle';
  if (line.includes('……おなかがすいてきました',
  '窓から見える星、昨日より少し多い気がします',
  'ししょーが帰ってきたら、お茶を淹れてあげましょう',
  'くずのはちゃん、今日もお仕事が早いですねえ',
  'マフィンの焼ける匂いって、幸せな気持ちになりますよね',
  'このアトリエにも、少しずつ思い出が増えてきました',
  'いつか、ししょーよりすごい薬を作れたりするでしょうか……！')) return 'soft';

  if (line.includes('んぅ……あ、もう朝ですか？')) return 'wake';
  if (line.includes('ふぁぁ……おはようございます……。')) return 'wakeSoft';
  if (line.includes('くずぼしの秘薬')) return 'sweat';
  if (line.includes('くずのはちゃんに見られたら')) return 'sweat';
  if (line.includes('調子に乗って、いろいろな薬草を入れすぎ')) return 'sweat';
  if (line.includes('相反する薬草を入れすぎ')) return 'sweat';
  if (line.includes('控えめな出来ですね')) return 'sweat';
  if (line.includes('くたくたです')) return 'sweat';
  if (line.includes('つかれちゃったなあ')) return 'sweat';
  if (line.includes('もううごけません')) return 'sweat';
  if (line.includes('もう動けません')) return 'sweat';
  if (line.includes('おさいふからっぽ')) return 'sweat';
  if (line.includes('お金が足りません')) return 'sweat';
  if (line.includes('塗り薬なので食べないようにしてくださいね！')) return 'sweat';

  // 明るい発見・はしゃいだ喜び
  if (line.includes('きれいな薬草を見つけました！')) return 'wide';
  if (line.includes('ぐるこーん！')) return 'wide';
  if (line.includes('お守り代わりに携帯される聖水')) return 'wide';
  if (line.includes('今までの調合とは、まるで違う感覚でした！')) return 'wide';
  if (line.includes('エリキシル剤！ ししょーが帰ってきたら報告しましょう！')) return 'wide';
  if (/できたーっ|でっきたー|大成功！|やったー！|依頼達成ですっ|しっかりお役に立てましたね|伝説のエリキシル剤|幻のエリキシル剤/.test(line)) return 'wide';

  // うっとり・想像を楽しむ表情（既存の半開き目画像）
  if (line.includes('不思議な色になりました！')) return 'soft';
  if (line.includes('きらきらした雫みたいですね。')) return 'soft';
  if (line.includes('お花見に行きたくなりますね。')) return 'soft';
  if (line.includes('身も心も回復するお茶会')) return 'soft';
  if (line.includes('匂いは草っぽい、見た目はマシュマロ')) return 'soft';
  if (line.includes('液体のもやもやが天使さんっぽくないですか？')) return 'soft';
  if (line.includes('じゅるり')) return 'soft';
  if (/ちゃんとお薬ですね|いい感じにまとまり|このくらいで十分|ばっちり完成|きれいにまとまり|とっても上手|えへへ|成長を見せつけるチャンス/.test(line)) return 'soft';

  // 通常顔にする個別指定
  if (line.includes('今日はお天気がいいので、森の奥まで採取に行きましょう！')) return 'idle';
  if (line.includes('なんだか甘酸っぱそうな見た目ですね。')) return 'idle';
  if (line.includes('……おいしそー。え？ 飲み物みたいですけど、ちゃんとポーションですよ……！')) return 'idle';
  if (line.includes('しゅわしゅわとした泡と、ライムっぽい苦み')) return 'idle';
  if (line.includes('効能は普通の回復薬なんですが')) return 'idle';
  if (line.includes('よーし、準備万端です！')) return 'idle';
  if (line.includes('効果はわかりません')) return 'idle';
  if (line.includes('効果の保証はない')) return 'idle';
  if (line.includes('回復薬なのか、バフやデバフ')) return 'idle';
  if (line.includes('ししょーが休肝日に飲んでいる')) return 'idle';
  if (line.includes('今日はもうここまでにしましょう。')) return 'idle';

  // その他の焦り・金銭不足
  if (/えっ、よく考えたら高い|生活できるんでしょうか|馬車馬のように働かなきゃ|おさいふ|借金|返済/.test(line)) return 'sweat';

  return 'auto';
}
function clearKuzuboshiExpressionTimers() {
  kuzuboshiExpressionTimers.forEach(timer => clearTimeout(timer));
  kuzuboshiExpressionTimers = [];
}

function setKuzuboshiLineExpression(text) {
  clearKuzuboshiExpressionTimers();
  kuzuboshiExpression = getKuzuboshiLineExpression(text);

  if (kuzuboshiExpression === 'wake' || kuzuboshiExpression === 'wakeSoft') {
    const wakeSoft = kuzuboshiExpression === 'wakeSoft';
    kuzuboshiExpression = 'o';
    kuzuboshiExpressionTimers.push(setTimeout(() => {
      kuzuboshiExpression = wakeSoft ? 'soft' : 'auto';
      renderKuzuboshiPortrait();
    }, 520));
  }

  if (kuzuboshiExpression === 'sweat') {
    kuzuboshiSweatFrame = 'sweat01';
    kuzuboshiExpressionTimers.push(setTimeout(() => {
      kuzuboshiSweatFrame = 'sweat02';
      renderKuzuboshiPortrait();
    }, 650));
    kuzuboshiExpressionTimers.push(setTimeout(() => {
      kuzuboshiSweatFrame = 'sweat03';
      renderKuzuboshiPortrait();
    }, 1300));
  }
}
function startDialogueTyping(text) {
  if (dialogueTypingTimer) clearTimeout(dialogueTypingTimer);
  if (kuzuboshiIdleDialogueTimer) clearTimeout(kuzuboshiIdleDialogueTimer);
  kuzuboshiIdleDialogueTimer = null;

  const rawDialogue = String(text);
  dialogueFullText = /[。！？!?…」』]$/.test(rawDialogue) ? rawDialogue : rawDialogue + '。';
  setKuzuboshiLineExpression(dialogueFullText);
  dialogueIsTyping = true;
  let index = 0;
  el.dialogueText.textContent = '';
  setKuzuboshiMood(true);

  const punctuation = /^[、。，．！？!?…‥」』）)】]$/;
  const typeNextCharacter = () => {
    if (index >= dialogueFullText.length) {
      finishDialogueTyping();
      return;
    }

    const character = dialogueFullText.charAt(index);
    el.dialogueText.textContent += character;
    index += 1;

    const isPause = /[、。，．！？!?…‥」』）)】「『（(\\s]/.test(character);
    if (isPause) {
      kuzuboshiMouthOpen = false;
      kuzuboshiMouthOActive = false;
      if (kuzuboshiMouthOTimer) clearTimeout(kuzuboshiMouthOTimer);
      kuzuboshiMouthOTimer = null;
    } else {
      kuzuboshiMouthOpen = !kuzuboshiMouthOpen;
      kuzuboshiMouthOActive = false;
      if (kuzuboshiMouthOTimer) clearTimeout(kuzuboshiMouthOTimer);
      kuzuboshiMouthOTimer = null;

      // 通常の開閉を基本に、ときどき「o」の口を短く挟んで変化をつける。
      if (kuzuboshiMouthOpen && Math.random() < 0.22) {
        kuzuboshiMouthOActive = true;
        kuzuboshiMouthOTimer = setTimeout(() => {
          kuzuboshiMouthOActive = false;
          kuzuboshiMouthOTimer = null;
          renderKuzuboshiPortrait();
        }, 42);
      }
    }
    renderKuzuboshiPortrait();

    const delay = punctuation.test(character) ? 230 : 85;
    dialogueTypingTimer = setTimeout(typeNextCharacter, delay);
  };

  typeNextCharacter();
}

function scheduleKuzuboshiBlink() {
  if (kuzuboshiBlinkTimer) clearTimeout(kuzuboshiBlinkTimer);
  kuzuboshiBlinkTimer = setTimeout(() => {
    kuzuboshiBlinkFrame = 1;
    kuzuboshiIsBlinking = true;
    renderKuzuboshiPortrait();

    setTimeout(() => {
      kuzuboshiBlinkFrame = 2;
      renderKuzuboshiPortrait();

      setTimeout(() => {
        kuzuboshiBlinkFrame = 1;
        renderKuzuboshiPortrait();

        setTimeout(() => {
          kuzuboshiBlinkFrame = 0;
          kuzuboshiIsBlinking = false;
          renderKuzuboshiPortrait();
          scheduleKuzuboshiBlink();
        }, 100);
      }, 100);
    }, 100);
  }, 1800 + Math.random() * 1400);
}

const KUZUBOSHI_HERB_INSERT_LINES = [
  'よいしょっ。',
  'ぽとんっ。',
  '次はどれかな……',
  'えいっ。',
  '次はどれを入れましょう？',
  'いい感じですね。',
  'ぽいぽいっと。',
  'まぜまぜぽいぽいっと。',
  'ふふ、順調です！',
  'さあ、次の素材も入れましょう！',
  'ここがよさそうですね！',
  'ぴったり入りました！',
  'あれれ、思ったところと違いました……',
  'うーん、こっちの方がいいかな？'
];
const KUZUBOSHI_HERB_MOVE_LINES = [
  'もう少し調整……',
  'これは後で。',
  '別のも試してみましょうか。',
  'うまく繋がらないなあ。',
  'えっと……',
  'もういちど……'
];
let lastHerbInsertLine = '';
let lastHerbMoveLine = '';

function sayHerbPlacementLine(type) {
  if (kuzuboshiIdleDialogueTimer) clearTimeout(kuzuboshiIdleDialogueTimer);
  kuzuboshiIdleDialogueTimer = null;
  const lines = type === 'move' ? KUZUBOSHI_HERB_MOVE_LINES : KUZUBOSHI_HERB_INSERT_LINES;
  const previous = type === 'move' ? lastHerbMoveLine : lastHerbInsertLine;
  const choices = lines.filter(line => line !== previous);
  const line = choices[Math.floor(Math.random() * choices.length)];
  if (type === 'move') lastHerbMoveLine = line;
  else lastHerbInsertLine = line;
  startDialogueTyping(line);
}

const KUZUBOSHI_IDLE_LINES = [
  'あと少し入りそうですね。',
  'きれいに詰められると気持ちいいですね。',
  'この組み合わせ、どんなお薬になるんでしょう。',
  'うーん……なかなか悩ましいですね。',
  'もう少しで完成しそうですね！',
  '薬草の中のお星さまは、つなげるとよいみたいです！',
  'うーん、じっくり考えましょう！',
  'お茶でも淹れてきましょうか。',
  'そういえば、お昼ご飯は何にしましょう。',
  'んぅ……ちょっと眠くなってきました。',
  'ししょー、今頃どこで何をしているんでしょうね。',
  'くずのはちゃん、何かお手伝いしてくれないかなあ。',
  'クッキーとマフィンだったら……うーん、悩みます。',
  '星屑の欠片をくっつけるといいみたいです。',
  'あっ、ししょーに聞きたいことがあるんだった。',
  '……おなかがすいてきました。'
];

function scheduleKuzuboshiIdleDialogue() {
  if (kuzuboshiIdleDialogueTimer) clearTimeout(kuzuboshiIdleDialogueTimer);
  kuzuboshiIdleDialogueTimer = setTimeout(() => {
    kuzuboshiIdleDialogueTimer = null;
    const endingOverlay = document.getElementById('ending-overlay');
    const isBlocked = dialogueIsTyping
      || (el.resultModal && el.resultModal.style.display === 'flex')
      || (endingOverlay && endingOverlay.style.display === 'flex');
    if (isBlocked) {
      scheduleKuzuboshiIdleDialogue();
      return;
    }

    const currentText = el.dialogueText ? el.dialogueText.textContent : '';
    const choices = KUZUBOSHI_IDLE_LINES.filter(line => line !== currentText);
    const line = choices[Math.floor(Math.random() * choices.length)];
    startDialogueTyping(line);
  }, 20000);
}

function say(category) {
  const list = DIALOGUES[category];
  if (!list || list.length === 0 || !el.dialogueText) return;
  startDialogueTyping(list[Math.floor(Math.random() * list.length)]);
}

// 画像とDOMの準備後に表情アニメーションを開始する。
window.addEventListener('load', () => {
  renderKuzuboshiPortrait();
  scheduleKuzuboshiBlink();
  scheduleKuzuboshiIdleDialogue();
}, { once: true });
function renderHeader() {
  el.dayCount.textContent = state.day;
  el.apCurrent.textContent = state.ap;
  el.apMax.textContent = state.maxAp;
  el.apDots.textContent = '✦'.repeat(state.ap) + '✧'.repeat(Math.max(0, state.maxAp - state.ap));
  el.goldAmount.textContent = state.money.toLocaleString();
  el.debtRemaining.textContent = Math.max(0, state.debt).toLocaleString();
  const paidRatio = Math.min(100, Math.max(0, ((TARGET_DEBT - state.debt) / TARGET_DEBT) * 100));
  el.debtBar.style.width = paidRatio + '%';
}
function renderInventory() {
  el.inventoryCount.textContent = state.inventory.length + '個';
  el.inventoryList.innerHTML = '';
  if (selectedHerbId && !state.inventory.some(h => h.id === selectedHerbId)) {
    selectedHerbId = null;
  }
  state.inventory.forEach(herb => {
    const card = document.createElement('div');
    card.className = 'herb-item';
    card.dataset.herbId = herb.id;
    if (selectedHerbId === herb.id) {
      card.style.border = '2px solid #2B4C7E';
      card.style.background = 'rgba(235, 243, 255, 0.95)';
    }
    const badge = document.createElement('span');
    badge.className = 'attr-badge';
    badge.dataset.attr = herb.attr;
    badge.textContent = ATTR_NAMES[herb.attr];
    card.appendChild(badge);
    const preview = document.createElement('div');
    preview.className = 'mino-preview';
    const gridDim = Math.max(3, herb.shape.length, herb.shape[0].length);
    const cellPx = gridDim === 3 ? 13 : 10;
    preview.style.gridTemplateColumns = 'repeat(' + gridDim + ', ' + cellPx + 'px)';
    preview.style.gridTemplateRows = 'repeat(' + gridDim + ', ' + cellPx + 'px)';
    for (let r = 0; r < gridDim; r++) {
      for (let c = 0; c < gridDim; c++) {
        const cell = document.createElement('div');
        cell.className = 'mino-cell';
        cell.style.width = cellPx + 'px';
        cell.style.height = cellPx + 'px';
        if (herb.shape[r] && herb.shape[r][c] === 1) {
          cell.classList.add('filled'); cell.dataset.attr = herb.attr;
          const shardList = Array.isArray(herb.shard) ? herb.shard : (herb.shard ? [herb.shard] : []);
          if (shardList.some(shard => shard.r === r && shard.c === c)) {
            const mark = document.createElement('span'); mark.className = 'stardust-mark'; mark.textContent = '✦'; cell.appendChild(mark);
          }
        }
        preview.appendChild(cell);
      }
    }
    card.appendChild(preview);
    setupHerbTouchAndDrag(card, herb);
    el.inventoryList.appendChild(card);
  });
}
function getBatchDescription() { return state.cauldronSize === 3 ? '1個確定' : state.cauldronSize === 4 ? '1個確定＋20%で2個目' : '1個確定＋35%で2個目'; }
function getPlacedPotionColor() {
  const info = evaluateCauldron();
  if (!state.placedHerbs.length) return '#FFFFFF';

  // 指定されたポーションは個別の完成色を使用する。
  const fixedPotionColors = {
    'ライムトニック': '#d1e8cd',
    'ハニーネクター': '#f9e1b6',
    'ライラック雫薬': '#dddaed'
  };
  if (info.recipe && fixedPotionColors[info.recipe.name]) return fixedPotionColors[info.recipe.name];

  // 特別な完成色はポーション名で判定する。
  if (info.recipe && info.recipe.name === '物体X') return '#606060';
  if (info.recipe && info.recipe.specialColor === 'spica') return 'linear-gradient(180deg, #D985A8 0%, #2B4C7E 100%)';
  if (info.recipe && info.recipe.specialColor === 'starryNight') return 'var(--navy-gradient)';
  if (info.recipe && info.recipe.name === '特製エリキシル') return 'linear-gradient(135deg, #8B642E 0%, #C49A4A 22%, #F3D98A 45%, #B98735 68%, #E6C36C 84%, #8B642E 100%)';

  // 薬草のCMY＋Wの構成比で通常ポーションの色を混ぜる。
  const colorByAttr = {
    C: [101, 199, 208],
    M: [217, 133, 168],
    Y: [226, 200, 95],
    W: [243, 233, 210]
  };
  const totals = { C: 0, M: 0, Y: 0, W: 0 };
  state.placedHerbs.forEach(item => {
    const color = ATTR_NAMES[item.herb.attr];
    if (totals[color] === undefined) return;
    item.herb.shape.forEach(row => row.forEach(cell => {
      if (cell === 1) totals[color]++;
    }));
  });

  const total = Object.values(totals).reduce((sum, count) => sum + count, 0);
  if (!total) return '#FFFFFF';

  const mixed = [0, 0, 0];
  Object.keys(totals).forEach(color => {
    const weight = totals[color] / total;
    colorByAttr[color].forEach((channel, index) => {
      mixed[index] += channel * weight;
    });
  });
  return 'rgb(' + mixed.map(channel => Math.round(channel)).join(',') + ')';
}
function updatePotionColorPreview() {
  if (el.potionLiquid) el.potionLiquid.style.background = getPlacedPotionColor();
}

function renderCauldron() {
  const size = state.cauldronSize;
  el.cauldronTitle.innerHTML = '<span class="star-deco">✦</span> 錬金釜（' + getBatchDescription() + '）';
  el.cauldronSizeLabel.textContent = size + ' × ' + size;
  document.documentElement.style.setProperty('--grid-size', size);
  const cellPx = size === 3 ? 46 : size === 4 ? 38 : 31;
  document.documentElement.style.setProperty('--cell-size', cellPx + 'px');
  el.cauldronGrid.innerHTML = '';
  const board = getOccupiedBoard();
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      const placedData = board[r][c];
      if (placedData) {
        cell.classList.add('occupied');
        cell.dataset.attr = placedData.attr;
        if (placedData.hasShard) {
          const adjacent = [[-1,0],[1,0],[0,-1],[0,1]].some(([dr,dc]) => {
            const nr = r + dr, nc = c + dc;
            return !!(board[nr] && board[nr][nc] && board[nr][nc].hasShard);
          });
          const mark = document.createElement('span');
          mark.className = adjacent ? 'stardust-mark stardust-awakened' : 'stardust-mark';
          mark.textContent = '✦';
          cell.appendChild(mark);
        }
        cell.dataset.herbId = placedData.herbId;
        cell.title = '長押ししてドラッグで移動／タップで手持ちに戻す';
        cell.addEventListener('click', (event) => {
          if (suppressNextPlacedClick) {
            suppressNextPlacedClick = false;
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          removePlacedHerb(placedData.herbId);
        });
        const placedItem = state.placedHerbs.find(item => item.herb.id === placedData.herbId);
        if (placedItem) setupPlacedHerbTouchAndDrag(cell, placedItem);
      } else {
        cell.addEventListener('click', () => placeSelectedHerbAt(r, c));
      }
      el.cauldronGrid.appendChild(cell);
    }
  }
  const starLayer = document.createElement('div');
  starLayer.className = 'grid-star-layer';
  starLayer.setAttribute('aria-hidden', 'true');
  for (let r = 0; r <= size; r++) {
    for (let c = 0; c <= size; c++) {
      const star = document.createElement('span');
      star.className = 'grid-star';
      star.textContent = '✦';
      star.style.left = (c * cellPx) + 'px';
      star.style.top = (r * cellPx) + 'px';
      starLayer.appendChild(star);
    }
  }
  el.cauldronGrid.appendChild(starLayer);
  updatePotionColorPreview();
  updateCraftPreview();
}
function placeSelectedHerbAt(row, col) {
  if (!selectedHerbId) return;
  const herb = state.inventory.find(h => h.id === selectedHerbId);
  if (!herb) return;
  if (canPlace(herb, row, col)) {
    state.inventory = state.inventory.filter(h => h.id !== herb.id);
    state.placedHerbs.push({ herb, row, col });
    if (typeof playSE === "function") playSE("renkinon");
    selectedHerbId = null;
    saveGame(); renderInventory(); renderCauldron();
    sayHerbPlacementLine('insert');
  }
}
function renderShelf() {
  el.shelfCountLabel.textContent = state.shelf.length + ' / ' + state.shelfCapacity + ' 枠';
  el.shelfList.innerHTML = '';
  for (let i = 0; i < state.shelfCapacity; i++) {
    const potion = state.shelf[i];
    const slot = document.createElement('div');
    if (potion) {
      slot.className = 'shelf-slot' + (potion.isUnsold ? ' is-unsold' : '');
      const swatch = document.createElement('div');
      swatch.className = 'potion-swatch shelf-potion-swatch' + (potion.displayType === 'applePie' ? ' is-apple-pie' : '');
      if (potion.displayType) swatch.dataset.displayType = potion.displayType;
      swatch.setAttribute('aria-label', 'ポーションの色');
      const liquid = document.createElement('span');
      liquid.className = 'potion-swatch-liquid';
      liquid.style.background = potion.name === '特製エリキシル' ? 'linear-gradient(135deg, #8B642E 0%, #C49A4A 22%, #F3D98A 45%, #B98735 68%, #E6C36C 84%, #8B642E 100%)' : (potion.color || '#FFFFFF');
      const star = document.createElement('span');
      star.className = 'potion-swatch-star';
      star.textContent = '✦';
      swatch.append(liquid, star);
      slot.appendChild(swatch);

      const nameDiv = document.createElement('div');
      nameDiv.className = 'potion-name';
      nameDiv.textContent = potion.name;
      slot.appendChild(nameDiv);


      const qualityDiv = document.createElement('div');
      qualityDiv.className = 'potion-quality';
      const qualityScore = potion.qualityLabel === '極上' ? 5
        : potion.qualityLabel === '高品質' ? 4
        : potion.qualityLabel === '良品' ? 3
        : potion.qualityLabel === '並品' ? 2 : 1;
      qualityDiv.textContent = '✦ '.repeat(qualityScore) + '✧ '.repeat(5 - qualityScore);
      qualityDiv.setAttribute('aria-label', '品質 ' + qualityScore + ' / 5');
      slot.appendChild(qualityDiv);

      const priceDiv = document.createElement('div');
      priceDiv.className = 'potion-price';
      const currentPrice = document.createElement('span');
      currentPrice.className = 'potion-current-price';
      currentPrice.textContent = potion.price.toLocaleString() + ' G';
      priceDiv.appendChild(currentPrice);
      slot.appendChild(priceDiv);
    } else {
      slot.className = 'shelf-slot empty';
      // 空きスロットは枠のみ表示し、文言は表示しない。
    }
    el.shelfList.appendChild(slot);
  }
  const cauldronLevel = Math.max(1, state.cauldronSize - 2);
  const shelfLevel = Math.max(1, Math.floor(state.shelfCapacity / 2) - 1);
  const apLevel = Math.max(1, state.maxAp - 2);
  const basketLevel = state.basketLevel || 1;
  const basketCosts = { 1: 8000, 2: 16000 };
  const cauldronMax = state.cauldronSize >= 5;
  const shelfMax = state.shelfCapacity >= 8;
  const apMax = state.maxAp >= 5;
  const basketMax = basketLevel >= 3;

  el.cauldronUpgradeTitle.textContent = cauldronMax ? '✦ 釜の拡張 ✦' : '✦ 釜の拡張 Level ' + (cauldronLevel + 1) + ' ✦';
  el.cauldronUpgradeDescription.innerHTML = cauldronMax
    ? 'これ以上、釜を大きくすることはできません。'
    : cauldronLevel === 1
      ? '作れるポーションの品質がよくなり、<br>2つ作れる確率が上がります。'
      : '作れるポーションの品質がよくなり、<br>2つ作れる確率が上がります。';
  el.costUpgradeCauldron.textContent = cauldronMax ? 'MAX' : state.cauldronUpgradeCost.toLocaleString() + ' G';

  el.shelfUpgradeTitle.textContent = shelfMax ? '✦ 棚の拡張 ✦' : '✦ 棚の拡張 Level ' + (shelfLevel + 1) + ' ✦';
  el.shelfUpgradeDescription.textContent = shelfMax ? 'これ以上、棚を広げることはできません。' : 'ポーションを置ける場所が2つ増えます。';
  el.costUpgradeShelf.textContent = shelfMax ? 'MAX' : state.shelfUpgradeCost.toLocaleString() + ' G';

  el.basketUpgradeTitle.textContent = basketMax ? '✦ かごの拡張 ✦' : '✦ かごの拡張 Level ' + (basketLevel + 1) + ' ✦';
  el.basketUpgradeDescription.textContent = basketMax ? 'これ以上、かごを大きくすることはできません。' : '一度に採れる薬草の数が増えます。';
  el.costUpgradeBasket.textContent = basketMax ? 'MAX' : basketCosts[basketLevel].toLocaleString() + ' G';

  el.apUpgradeTitle.textContent = apMax ? '✦ 体力をつける ✦' : '✦ 体力をつける Level ' + (apLevel + 1) + ' ✦';
  el.apUpgradeDescription.textContent = apMax ? 'これ以上、一日に使えるAPは増やせません。' : '一日に使えるAPが1増えます。';
  el.costUpgradeAp.textContent = apMax ? 'MAX' : state.apUpgradeCost.toLocaleString() + ' G';

  const repayAmount = Math.min(10000, state.debt);
  el.costRepayExtra.textContent = state.debt <= 0 ? '完済済' : repayAmount.toLocaleString() + ' G';
  el.btnUpgradeCauldron.disabled = cauldronMax || state.money < state.cauldronUpgradeCost;
  el.btnUpgradeShelf.disabled = shelfMax || state.money < state.shelfUpgradeCost;
  el.btnUpgradeAp.disabled = apMax || state.money < state.apUpgradeCost;
  el.btnUpgradeBasket.disabled = basketMax || state.money < basketCosts[basketLevel];
  el.btnRepayExtra.disabled = state.debt <= 0 || state.money < repayAmount;
}
function renderAll() { renderHeader(); renderInventory(); renderCauldron(); renderShelf(); renderQuest(); }
function renderQuest() {
  const box = document.getElementById('quest-box');
  if (!box) return;
  const quests = Array.isArray(state.quests) ? state.quests : [];
  const cards = quests.map(q => {
    if (q.status === 'delivered') {
      if (q.isSpecial) {
        return '<article class="quest-card quest-receipt">'
          + '<div class="receipt-client"><span class="quest-type-star quest-type-special" aria-hidden="true">✦</span>' + (q.client || '') + '</div>'
          + (q.deliveryLine ? '<div class="receipt-dialogue">' + q.deliveryLine + '</div>' : '')
          + '<div class="receipt-rule"></div>'
          + '<div class="receipt-amount"><span>受取料金</span><strong>' + q.deliveredReward.toLocaleString() + ' G</strong></div>'
          + '</article>';
      }
      return '<article class="quest-card quest-receipt">'
        + '<div class="receipt-title">✦ 受領証 ✦</div>'
        + '<div class="receipt-rule"></div>'
        + '<div class="receipt-amount"><span>受取料金</span><strong>' + q.deliveredReward.toLocaleString() + ' G</strong></div>'
        + '</article>';
    }
    const requiredRank = Number.isFinite(q.qualityRank) ? q.qualityRank : getQuestQualityRank(q.qualityLabel);
    const requiredQualityLabel = normalizeQualityLabel(q.qualityLabel || '良品');
    const acceptedNames = Array.isArray(q.targetNames) && q.targetNames.length ? q.targetNames : [q.targetName];
    const matches = state.shelf.filter(p => acceptedNames.includes(p.name.trim()) && getQuestQualityRank(p.qualityLabel) >= requiredRank);
    const bestPotion = matches.sort((a, b) => getQuestQualityRank(b.qualityLabel) - getQuestQualityRank(a.qualityLabel))[0];
    const isUrgentQuest = !!q.isUrgent;
    const rewardDescription = q.isSpecial
      ? 'いつもの倍'
      : q.isDifficult ? 'とても多い'
      : isUrgentQuest ? '急ぎのお礼込み' : 'いつもより少し多め';
    const rewardMarkup = '<span class="quest-reward-label">報酬</span><span class="quest-reward-description">' + rewardDescription + '</span>';
    const questDescription = q.requestLine || q.targetName;
    const itemMarkup = '<div class="quest-item-name"><span class="quest-quality-note">【' + requiredQualityLabel + '】</span><span class="quest-potion-name"><strong>' + questDescription + '</strong></span></div>';
    const action = bestPotion
      ? '<button class="btn-primary quest-deliver" data-quest-id="' + q.id + '">納品</button>'
      : '<button class="btn-sub quest-skip" data-quest-id="' + q.id + '">見送る</button>';
    const questClasses = 'quest-card' + (q.isSpecial ? ' is-special' : '') + (isUrgentQuest ? ' is-urgent' : '');
    const questTypeStar = q.isSpecial
      ? '<span class="quest-type-star quest-type-special" aria-hidden="true">✦</span>'
      : isUrgentQuest
        ? '<span class="quest-type-star quest-type-urgent" aria-hidden="true">✦</span>'
        : '<span class="quest-type-star quest-type-normal" aria-hidden="true">✧</span>';
    const deadlineMarkup = q.isSpecial
      ? '<span class="quest-deadline">期限なし</span>'
      : '<span class="quest-deadline">期限 ' + Math.max(0, q.expiresDay - state.day + 1) + '日</span>';
    return '<article class="' + questClasses + '">'
      + '<div class="quest-header"><strong>' + questTypeStar + q.client + '</strong>' + deadlineMarkup + '</div>'
      + itemMarkup
      + '<div class="quest-footer"><span class="quest-reward">' + rewardMarkup + '</span>' + action + '</div>'
      + '</article>';
  });
  for (let i = quests.length; i < 3; i++) cards.push('<div class="quest-empty" aria-hidden="true"></div>');
  box.innerHTML = cards.join('');
  box.querySelectorAll('.quest-deliver').forEach(btn => btn.addEventListener('click', () => completeQuest(btn.dataset.questId)));
  box.querySelectorAll('.quest-skip').forEach(btn => btn.addEventListener('click', () => skipQuest(btn.dataset.questId)));
}
function updateCraftPreview() {
  const name = document.getElementById('prediction-name');
  const quality = document.getElementById('prediction-quality');
  const price = document.getElementById('prediction-price');
  if (!name || !quality || !price) return;
  const info = evaluateCauldron();
  name.textContent = info.recipe ? (info.recipe.isSpecial || info.recipe.isElixir ? '？？？' : info.recipe.name) : '—';
  quality.textContent = info.pieces > 0 ? info.qualityLabel : '—';
  price.textContent = info.recipe ? info.finalPrice.toLocaleString() + ' G' : '—';

  const resultClass = info.pieces === 0
    ? ''
    : info.qualityClass === 'quality-high'
      ? 'result-quality-high'
      : info.qualityLabel === '良品'
        ? 'result-quality-good'
        : 'result-quality-low';
  [name, quality, price].forEach(value => {
    value.classList.remove('result-quality-low', 'result-quality-good', 'result-quality-high');
    if (resultClass) value.classList.add(resultClass);
  });
}
let dragGhost = null;
let suppressNextPlacedClick = false;

function createHerbDragGhost(herb) {
  const boardCell = el.cauldronGrid.querySelector('.grid-cell');
  const cellSize = boardCell ? boardCell.getBoundingClientRect().width : 32;
  const ghost = document.createElement('div');
  ghost.className = 'herb-drag-ghost';
  ghost.style.gridTemplateColumns = 'repeat(' + herb.shape[0].length + ', ' + cellSize + 'px)';
  ghost.style.gridTemplateRows = 'repeat(' + herb.shape.length + ', ' + cellSize + 'px)';
  ghost.style.gap = '0px';
  ghost.style.padding = '0px';
  herb.shape.forEach((row, r) => row.forEach((value, c) => {
    const cell = document.createElement('span');
    cell.className = value === 1 ? 'herb-drag-ghost-cell filled' : 'herb-drag-ghost-cell';
    cell.style.width = cellSize + 'px';
    cell.style.height = cellSize + 'px';
    if (value === 1) {
      cell.dataset.attr = herb.attr;
      const shardList = Array.isArray(herb.shard) ? herb.shard : (herb.shard ? [herb.shard] : []);
          if (shardList.some(shard => shard.r === r && shard.c === c)) {
        const mark = document.createElement('span'); mark.className = 'stardust-mark'; mark.textContent = '✦'; cell.appendChild(mark);
      }
    }
    ghost.appendChild(cell);
  }));
  document.body.appendChild(ghost);
  return ghost;
}

function isHerbInsideCauldron(herb, startRow, startCol) {
  for (let r = 0; r < herb.shape.length; r++) {
    for (let c = 0; c < herb.shape[r].length; c++) {
      if (herb.shape[r][c] !== 1) continue;
      const row = startRow + r, col = startCol + c;
      if (row < 0 || col < 0 || row >= state.cauldronSize || col >= state.cauldronSize) return false;
    }
  }
  return true;
}

function getOverlappingPlacedHerbIds(herb, startRow, startCol, ignoreHerbId) {
  const targetCells = new Set();
  herb.shape.forEach((row, r) => row.forEach((value, c) => {
    if (value === 1) targetCells.add((startRow + r) + ',' + (startCol + c));
  }));
  const overlapping = new Set();
  state.placedHerbs.forEach(item => {
    if (item.herb.id === ignoreHerbId) return;
    item.herb.shape.forEach((row, r) => row.forEach((value, c) => {
      if (value === 1 && targetCells.has((item.row + r) + ',' + (item.col + c))) overlapping.add(item.herb.id);
    }));
  });
  return overlapping;
}

function commitHerbPlacement(herb, row, col, sourceType) {
  if (!isHerbInsideCauldron(herb, row, col)) return false;
  const overlaps = getOverlappingPlacedHerbIds(herb, row, col, sourceType === 'placed' ? herb.id : null);
  const displaced = [];
  state.placedHerbs = state.placedHerbs.filter(item => {
    if (overlaps.has(item.herb.id) || (sourceType === 'placed' && item.herb.id === herb.id)) {
      if (overlaps.has(item.herb.id)) displaced.push(item.herb);
      return false;
    }
    return true;
  });
  if (sourceType === 'inventory') state.inventory = state.inventory.filter(item => item.id !== herb.id);
  state.inventory.push(...displaced);
  state.placedHerbs.push({ herb, row, col });
  if (typeof playSE === 'function') playSE('renkinon');
  selectedHerbId = null;
  saveGame();
  renderInventory();
  renderCauldron();
  sayHerbPlacementLine(sourceType === 'placed' ? 'move' : 'insert');
  return true;
}

function setupHerbDrag(element, herb, options = {}) {
  let startX = 0, startY = 0, isDragging = false, moved = false, holdTimer = null;
  let previewStartLeft = 0, previewStartTop = 0, ghostLeft = 0, ghostTop = 0;
  const sourceType = options.sourceType || 'inventory';
  const cleanup = () => {
    clearTimeout(holdTimer);
    if (sourceType === 'inventory') element.style.opacity = '1';
    else el.cauldronGrid.querySelectorAll('.grid-cell[data-herb-id="' + herb.id + '"]').forEach(cell => { cell.style.opacity = '1'; });
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (dragGhost) { dragGhost.remove(); dragGhost = null; }
    clearHighlights();
  };
  const moveGhost = (x, y) => {
    if (!dragGhost) return;
    ghostLeft = previewStartLeft + (x - startX);
    ghostTop = previewStartTop + (y - startY);
    dragGhost.style.left = ghostLeft + 'px';
    dragGhost.style.top = ghostTop + 'px';
  };
  const getGhostTarget = () => {
    if (!dragGhost) return null;
    const gridRect = el.cauldronGrid.getBoundingClientRect();
    const cell = el.cauldronGrid.querySelector('.grid-cell');
    if (!cell) return null;
    const cellSize = cell.getBoundingClientRect().width;
    return { col: Math.round((ghostLeft - gridRect.left) / cellSize), row: Math.round((ghostTop - gridRect.top) / cellSize) };
  };
  const updatePlacementPreview = () => {
    const target = getGhostTarget();
    if (target) highlightTargetCellsAt(target.row, target.col, herb, sourceType === 'placed' ? herb.id : null);
    else clearHighlights();
  };
  const beginDrag = (x, y) => {
    isDragging = true;
    selectedHerbId = herb.id;
    if (navigator.vibrate) navigator.vibrate(20);
    if (sourceType === 'inventory') {
      element.style.opacity = '0.35';
      const preview = element.querySelector('.mino-preview');
      const rect = preview ? preview.getBoundingClientRect() : element.getBoundingClientRect();
      previewStartLeft = rect.left; previewStartTop = rect.top;
    } else {
      const rect = el.cauldronGrid.getBoundingClientRect();
      const boardCell = el.cauldronGrid.querySelector('.grid-cell');
      const cellSize = boardCell ? boardCell.getBoundingClientRect().width : 32;
      previewStartLeft = rect.left + options.placedItem.col * cellSize;
      previewStartTop = rect.top + options.placedItem.row * cellSize;
      el.cauldronGrid.querySelectorAll('.grid-cell[data-herb-id="' + herb.id + '"]').forEach(cell => { cell.style.opacity = '0.35'; });
    }
    dragGhost = createHerbDragGhost(herb);
    // 指の位置をテトリミノ全体の一番右下の頂点に合わせる。
    const ghostRect = dragGhost.getBoundingClientRect();
    previewStartLeft = x - ghostRect.width;
    previewStartTop = y - ghostRect.height;
    moveGhost(x, y);
    updatePlacementPreview();
  };
  const handleMove = (x, y, ev) => {
    if (!isDragging) {
      if (Math.abs(x - startX) > 10 || Math.abs(y - startY) > 10) { moved = true; clearTimeout(holdTimer); }
      return;
    }
    if (ev && ev.cancelable) ev.preventDefault();
    moveGhost(x, y); updatePlacementPreview();
  };
  const handleEnd = (x, y) => {
    const wasDragging = isDragging;
    const wasMoved = moved;
    if (wasDragging) moveGhost(x, y);
    const target = wasDragging ? getGhostTarget() : null;
    cleanup();
    if (sourceType === 'placed' && (wasDragging || wasMoved)) {
      // ドラッグ開始前に指が動いて長押し判定が解除された場合も、
      // ブラウザが合成するclickで配置済み素材が回収されないようにする。
      suppressNextPlacedClick = true;
      setTimeout(() => { suppressNextPlacedClick = false; }, 500);
    }
    if (wasDragging) {
      if (target && commitHerbPlacement(herb, target.row, target.col, sourceType)) return;
      selectedHerbId = null;
      renderInventory(); renderCauldron();
    } else if (!wasMoved && sourceType === 'inventory') {
      selectedHerbId = (selectedHerbId === herb.id) ? null : herb.id;
      renderInventory();
    }
  };
  const onTouchMove = ev => { const t = ev.touches[0]; handleMove(t.clientX, t.clientY, ev); };
  const onTouchEnd = ev => { const t = ev.changedTouches[0]; handleEnd(t.clientX, t.clientY); };
  const onMouseMove = ev => handleMove(ev.clientX, ev.clientY, ev);
  const onMouseUp = ev => handleEnd(ev.clientX, ev.clientY);
  element.addEventListener('touchstart', ev => {
    const t = ev.touches[0]; startX = t.clientX; startY = t.clientY; isDragging = false; moved = false;
    holdTimer = setTimeout(() => beginDrag(startX, startY), 150);
    window.addEventListener('touchmove', onTouchMove, { passive: false}); window.addEventListener('touchend', onTouchEnd);
  }, { passive: true });
  element.addEventListener('mousedown', ev => {
    if (ev.button !== 0) return;
    startX = ev.clientX; startY = ev.clientY; isDragging = false; moved = false;
    holdTimer = setTimeout(() => beginDrag(startX, startY), 120);
    window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp);
  });
}

function setupHerbTouchAndDrag(card, herb) { setupHerbDrag(card, herb, { sourceType: 'inventory' }); }
function setupPlacedHerbTouchAndDrag(cell, placedItem) { setupHerbDrag(cell, placedItem.herb, { sourceType: 'placed', placedItem }); }
function getCellAtPoint(x, y) {
  const elem = document.elementFromPoint(x, y);
  return elem ? elem.closest('.grid-cell') : null;
}
function clearHighlights() {
  el.cauldronGrid.querySelectorAll('.grid-cell.placement-preview').forEach(cell => {
    cell.classList.remove('placement-preview', 'placement-preview-invalid');
    delete cell.dataset.previewAttr;
  });
}
function highlightTargetCellsAt(startRow, startCol, herb, ignoreHerbId = null) {
  clearHighlights();
  const valid = isHerbInsideCauldron(herb, startRow, startCol);
  for (let r = 0; r < herb.shape.length; r++) {
    for (let c = 0; c < herb.shape[r].length; c++) {
      if (herb.shape[r][c] !== 1) continue;
      const target = el.cauldronGrid.querySelector('.grid-cell[data-row="' + (startRow + r) + '"][data-col="' + (startCol + c) + '"]');
      if (!target) continue;
      target.classList.add('placement-preview');
      if (!valid) target.classList.add('placement-preview-invalid');
      target.dataset.previewAttr = herb.attr;
    }
  }
}


/* 効果音：BGMを引き立てる控えめな音量で再生する。 */
const atelierSE = (() => {
  const sounds = {
    click: new Audio('SE/click.mp3'),
    renkinon: new Audio('SE/renkinon.mp3'),
    chougou: new Audio('SE/chougou.mp3'),
    result: new Audio('SE/result.mp3')
  };
  Object.values(sounds).forEach(audio => { audio.preload = 'auto'; audio.volume = 0.16; });
  return sounds;
})();
let seEnabled = false;
function playSE(name) {
  if (!seEnabled) return;
  const audio = atelierSE[name];
  if (!audio) return;
  try {
    audio.pause();
    audio.currentTime = 0;
    const promise = audio.play();
    if (promise && typeof promise.catch === 'function') promise.catch(() => {});
  } catch (error) {}
}
document.addEventListener('click', event => {
  if (event.target.closest('#cauldron-grid, #btn-se-toggle')) return;
  if (event.target.closest('#btn-craft')) playSE('chougou');
  else playSE('click');
});


/* 効果音：初期状態はOFF。ボタン操作でON/OFFを切り替える。 */
(() => {
  const button = document.getElementById('btn-se-toggle');
  if (!button) return;
  const renderButton = () => {
    button.innerHTML = seEnabled
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19 6a9 9 0 0 1 0 12"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m4 4 16 16"/></svg>';
    button.setAttribute('aria-label', seEnabled ? '効果音をOFFにする' : '効果音をONにする');
    button.title = seEnabled ? '効果音をOFFにする' : '効果音をONにする';
    button.setAttribute('aria-pressed', String(seEnabled));
  };
  button.addEventListener('click', () => {
    seEnabled = !seEnabled;
    renderButton();
  });
  renderButton();
})();

/* BGM：初期状態はOFF。ボタンを押したときだけ再生する。 */
(() => {
  const button = document.getElementById('btn-bgm-toggle');
  if (!button) return;

  const bgm = new Audio('atelierBGM_2.mp3');
  bgm.loop = true;
  bgm.volume = 0.25;
  let enabled = false;

  const renderButton = () => {
    button.innerHTML = enabled
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="m4 4 16 16"/></svg>';
    button.setAttribute('aria-label', enabled ? 'BGMをOFFにする' : 'BGMをONにする');
    button.title = enabled ? 'BGMをOFFにする' : 'BGMをONにする';
    button.setAttribute('aria-pressed', String(enabled));
  };

  button.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) {
      const playPromise = bgm.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          enabled = false;
          renderButton();
        });
      }
    } else {
      bgm.pause();
      bgm.currentTime = 0;
    }
    renderButton();
  });

  renderButton();
})();
