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
  costUpgradeCauldron: document.getElementById('cauldron-upgrade-cost'),
  costUpgradeShelf: document.getElementById('shelf-upgrade-cost'),
  costUpgradeAp: document.getElementById('ap-upgrade-cost'),
  costRepayExtra: document.getElementById('repay-extra-cost'),
  flyerButton: document.getElementById('btn-distribute-flyers'),
  flyerCost: document.getElementById('flyer-cost'),
  questBox: document.getElementById('quest-box'),
  resultModal: document.getElementById('result-modal')
};
let selectedHerbId = null;
let kuzuboshiIsBlinking = false;
let kuzuboshiIsTalking = false;
let kuzuboshiMouthOpen = false;
let kuzuboshiBlinkFrame = 0;
let dialogueTypingTimer = null;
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
  } else if (kuzuboshiExpression === 'soft') {
    file = kuzuboshiIsTalking ? 'talk_blink02' : 'blink02';
  } else if (kuzuboshiExpression === 'idle') {
    file = 'idle';
  } else if (kuzuboshiIsTalking) {
    if (kuzuboshiBlinkFrame === 2) file = 'talk_blink01';
    else if (kuzuboshiBlinkFrame === 1) file = 'talk_blink02';
    else file = kuzuboshiMouthOpen ? 'talk' : 'idle';
  } else {
    file = kuzuboshiBlinkFrame === 2 ? 'blink01'
      : kuzuboshiBlinkFrame === 1 ? 'blink02' : 'idle';
  }

  const nextSrc = kuzuboshiPortraitImages[file].src;
  if (portrait.src !== nextSrc) portrait.src = nextSrc;
}

function setKuzuboshiMood(talking = false) {
  kuzuboshiIsTalking = talking;
  if (!talking) kuzuboshiMouthOpen = false;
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
}

// セリフの内容から既存画像の表情を選ぶ。該当しない説明文は通常表情(auto)にする。
function getKuzuboshiLineExpression(text) {
  const line = String(text);

  // 個別指定：セリフの意味に合わせて既存画像を選ぶ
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

  setKuzuboshiLineExpression(String(text));
  dialogueFullText = String(text);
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
    kuzuboshiMouthOpen = !isPause && !kuzuboshiMouthOpen;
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

function say(category) {
  const list = DIALOGUES[category];
  if (!list || list.length === 0 || !el.dialogueText) return;
  startDialogueTyping(list[Math.floor(Math.random() * list.length)]);
}

// 画像とDOMの準備後に表情アニメーションを開始する。
window.addEventListener('load', () => {
  renderKuzuboshiPortrait();
  scheduleKuzuboshiBlink();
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
        if (herb.shape[r] && herb.shape[r][c] === 1) { cell.classList.add('filled'); cell.dataset.attr = herb.attr; }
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

  // 特別な完成色はポーション名で判定する。
  if (info.recipe && info.recipe.name === '物体X') return '#606060';
  if (info.recipe && info.recipe.name === '特製エリキシル') return 'var(--navy-gradient)';

  // 3色ポーションは指定された専用カラーを使用する。
  const threeColorPotionColors = {
    'ライラック雫薬': '#DDDAED',
    'ライムトニック': '#D1E8CD',
    'ハニーネクター': '#F9E1B6'
  };
  if (info.recipe && threeColorPotionColors[info.recipe.name]) {
    return threeColorPotionColors[info.recipe.name];
  }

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


function spawnCauldronSparkle(cellElement, colorHex) {
  if (!cellElement) return;
  const burst = document.createElement('div');
  burst.className = 'cauldron-sparkle-burst';
  burst.setAttribute('aria-hidden', 'true');
  if (colorHex) burst.style.setProperty('--sparkle-color', colorHex);
  burst.innerHTML = '<span>✦</span><span>✦</span><span>✦</span><span>✦</span>';
  cellElement.appendChild(burst);
  window.setTimeout(() => burst.remove(), 350);
}

function playPlacedHerbSparkles(herb, row, col) {
  if (!herb || !Array.isArray(herb.shape)) return;
  const placedCells = [];
  herb.shape.forEach((shapeRow, r) => {
    shapeRow.forEach((filled, c) => {
      if (filled !== 1) return;
      const cell = el.cauldronGrid.querySelector(
        '.grid-cell[data-row="' + (row + r) + '"][data-col="' + (col + c) + '"]'
      );
      if (!cell) return;
      placedCells.push(cell);
    });
  });

  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  placedCells.forEach((cell, index) => {
    const sparkleColor = getComputedStyle(cell).backgroundColor;
    if (!reduceMotion && typeof cell.animate === 'function') {
      // 新しく置かれたマスだけを少し上から落とし、着地時に小さく弾ませる。
      cell.animate([
        { transform: 'translateY(-20px) scale(0.9)', opacity: 0.55, offset: 0 },
        { transform: 'translateY(2px) scale(1.04)', opacity: 1, offset: 0.72 },
        { transform: 'translateY(0) scale(1)', opacity: 1, offset: 1 }
      ], {
        duration: 280,
        delay: index * 24,
        easing: 'cubic-bezier(0.2, 0.75, 0.3, 1)'
      });
    }
    window.setTimeout(() => spawnCauldronSparkle(cell, sparkleColor), reduceMotion ? 0 : 105 + index * 24);
  });
}

function playBrewGatherAnimation(filledCells, previewElement, potionColorHex, onComplete) {
  if (!previewElement || !filledCells || filledCells.length === 0) {
    if (onComplete) onComplete();
    return;
  }

  const targetRect = previewElement.getBoundingClientRect();
  const targetX = targetRect.left + targetRect.width / 2;
  const targetY = targetRect.top + targetRect.height / 2;
  const animations = [];

  filledCells.forEach(item => {
    if (!item.element) return;
    const startRect = item.element.getBoundingClientRect();
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const dx = targetX - startX;
    const dy = targetY - startY;
    const particle = document.createElement('span');
    particle.className = 'brew-gather-particle';
    particle.textContent = '✦';
    particle.style.left = startX + 'px';
    particle.style.top = startY + 'px';
    if (item.color) particle.style.setProperty('--particle-color', item.color);
    document.body.appendChild(particle);

    // Web Animations APIで座標を直接補間し、CSS calcの乗算に依存せず確実に移動させる。
    if (typeof particle.animate === 'function') {
      const animation = particle.animate([
        { transform: 'translate(-50%, -50%) translate(0px, 0px) scale(0.7)', opacity: 1, offset: 0 },
        { transform: 'translate(-50%, -50%) translate(' + (dx * 0.35) + 'px, ' + (dy * 0.35 - 8) + 'px) scale(1.15)', opacity: 1, offset: 0.35 },
        { transform: 'translate(-50%, -50%) translate(' + dx + 'px, ' + dy + 'px) scale(0.25)', opacity: 0, offset: 1 }
      ], {
        duration: 620,
        easing: 'cubic-bezier(0.22, 0.75, 0.25, 1)',
        fill: 'forwards'
      });
      animations.push(animation);
      animation.onfinish = () => particle.remove();
    } else {
      // 古いブラウザ向けの簡易フォールバック。
      particle.style.transition = 'transform 620ms ease, opacity 620ms ease';
      particle.style.transform = 'translate(-50%, -50%)';
      requestAnimationFrame(() => {
        particle.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(0.25)';
        particle.style.opacity = '0';
      });
      window.setTimeout(() => particle.remove(), 650);
    }
  });

  // 粒がプレビューに到着してから、既存の調合完了処理と吸収フラッシュを実行する。
  window.setTimeout(() => {
    if (onComplete) onComplete();
    if (potionColorHex) previewElement.style.setProperty('--potion-glow-color', potionColorHex);
    previewElement.classList.remove('is-absorbed');
    void previewElement.offsetWidth;
    previewElement.classList.add('is-absorbed');
    window.setTimeout(() => previewElement.classList.remove('is-absorbed'), 320);
  }, 630);
}

function renderCauldron(sparklePlacement = null) {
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
        cell.title = 'タップで手持ちに戻す';
        cell.addEventListener('click', () => removePlacedHerb(placedData.herbId));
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
      star.style.left = (c / size * 100) + '%';
      star.style.top = (r / size * 100) + '%';
      starLayer.appendChild(star);
    }
  }
  el.cauldronGrid.appendChild(starLayer);
  updatePotionColorPreview();
  updateCraftPreview();
  if (sparklePlacement) {
    playPlacedHerbSparkles(sparklePlacement.herb, sparklePlacement.row, sparklePlacement.col);
  }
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
    saveGame(); renderInventory(); renderCauldron({ herb, row, col });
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
      swatch.className = 'potion-swatch shelf-potion-swatch';
      swatch.setAttribute('aria-label', 'ポーションの色');
      const liquid = document.createElement('span');
      liquid.className = 'potion-swatch-liquid';
      liquid.style.background = potion.color || '#FFFFFF';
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
  el.costUpgradeCauldron.textContent = state.cauldronSize >= 5 ? 'MAX' : state.cauldronUpgradeCost.toLocaleString() + ' G';
  el.costUpgradeShelf.textContent = state.shelfCapacity >= 8 ? 'MAX' : state.shelfUpgradeCost.toLocaleString() + ' G';
  el.costUpgradeAp.textContent = state.maxAp >= 5 ? 'MAX' : state.apUpgradeCost.toLocaleString() + ' G';
  const repayAmount = Math.min(10000, state.debt);
  el.costRepayExtra.textContent = state.debt <= 0 ? '完済済' : repayAmount.toLocaleString() + ' G';
  el.btnUpgradeCauldron.disabled = state.cauldronSize >= 5 || state.money < state.cauldronUpgradeCost;
  el.btnUpgradeShelf.disabled = state.shelfCapacity >= 8 || state.money < state.shelfUpgradeCost;
  el.btnUpgradeAp.disabled = state.maxAp >= 5 || state.money < state.apUpgradeCost;
  if (el.flyerCost && el.flyerButton) {
    const hasUnsold = state.shelf.some(potion => potion.isUnsold);
    el.flyerCost.textContent = state.flyerBoostToday ? '配布済み' : '1,000 G';
    el.flyerButton.disabled = state.flyerBoostToday || !hasUnsold || state.money < 1000;
    el.flyerButton.title = state.flyerBoostToday ? '今日は配布済みです' : !hasUnsold ? '売れ残り商品がありません' : '売れ残り商品の売却確率が40ポイント上がります';
  }
}
function renderAll() { renderHeader(); renderInventory(); renderCauldron(); renderShelf(); renderQuest(); }
function renderQuestReceiptContents(q) {
  const deliveryLine = q.isSpecial
    ? (q.deliveryLine || ((SPECIAL_QUEST_CARD_LINES[q.client] || {}).deliveryLine || ''))
    : '';
  return (q.isSpecial ? '' : '<div class="receipt-title">✦ 受領証 ✦</div>')
    + (q.isSpecial && q.client ? '<div class="receipt-client">' + q.client + '</div>' : '')
    + '<div class="receipt-rule"></div>'
    + '<div class="receipt-amount"><span>受取料金</span><strong>' + q.deliveredReward.toLocaleString() + ' G</strong></div>'
    + (deliveryLine ? '<div class="receipt-dialogue">' + deliveryLine + '</div>' : '');
}
function renderQuest() {
  const box = document.getElementById('quest-box');
  if (!box) return;
  const quests = Array.isArray(state.quests) ? state.quests : [];
  const cards = quests.map(q => {
    if (q.status === 'delivered') {
      const deliveryLine = q.isSpecial
        ? (q.deliveryLine || ((SPECIAL_QUEST_CARD_LINES[q.client] || {}).deliveryLine || ''))
        : '';
      return '<article class="quest-card quest-receipt">'
        + renderQuestReceiptContents(q)
        + '</article>';
    }
    const matches = state.shelf.filter(p => p.name.trim() === q.targetName.trim() && getQuestQualityRank(p.qualityLabel) >= 2);
    const bestPotion = matches.sort((a, b) => getQuestQualityRank(b.qualityLabel) - getQuestQualityRank(a.qualityLabel))[0];
    const isUrgentQuest = Number.isFinite(q.deadlineDays) && q.deadlineDays <= 2;
    const bonusRate = isUrgentQuest ? 1.25 : 1.20;
    const rewardMarkup = q.isSpecial
      ? '報酬 いつもの倍'
      : bestPotion
        ? '報酬 ' + Math.round(bestPotion.price * bonusRate).toLocaleString() + ' G'
        : '報酬 ' + (isUrgentQuest ? '急ぎのお礼込み' : 'いつもより少し多め');
    const rewardNote = isUrgentQuest && !q.isSpecial && bestPotion
      ? '<span class="quest-urgent-bonus">急ぎのお礼込み</span>'
      : '';
    const itemMarkup = '<div class="quest-item-name">'
      + '<span class="quest-quality-note">【良品】</span>'
      + '<span class="quest-potion-name"><strong>' + q.targetName + '</strong></span>'
      + '</div>';
    const action = bestPotion
      ? '<button class="btn-primary quest-deliver" data-quest-id="' + q.id + '">納品</button>'
      : '<button class="btn-sub quest-skip" data-quest-id="' + q.id + '">見送る</button>';
    const questClasses = 'quest-card' + (q.isSpecial ? ' is-special' : '') + (isUrgentQuest ? ' is-urgent' : '');
    const deadlineMarkup = q.isSpecial
      ? '<span class="quest-deadline">期限なし</span>'
      : '<span class="quest-deadline">期限あと ' + Math.max(0, q.expiresDay - state.day + 1) + '日</span>';
    return '<article class="' + questClasses + '">'
      + '<div class="quest-header"><strong>' + q.client + '</strong>' + deadlineMarkup + '</div>'
      + itemMarkup
      + '<div class="quest-footer"><span class="quest-reward">' + rewardMarkup + rewardNote + '</span>' + action + '</div>'
      + '</article>';
  });
  for (let i = quests.length; i < 3; i++) cards.push('<div class="quest-empty" aria-hidden="true"></div>');
  box.innerHTML = cards.join('');
  box.querySelectorAll('.quest-deliver').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.quest-card');
    if (!card || card.classList.contains('is-slide-out')) return;
    btn.disabled = true;
    card.classList.add('is-slide-out');
    const questId = btn.dataset.questId;
    window.setTimeout(() => {
      const completed = completeQuest(questId, true);
      const quest = (state.quests || []).find(q => q.id === questId && q.status === 'delivered');
      if (!completed || !quest) {
        card.classList.remove('is-slide-out');
        btn.disabled = false;
        return;
      }
      card.className = 'quest-card quest-receipt';
      card.innerHTML = renderQuestReceiptContents(quest);
      card.classList.add('is-slide-in');
      window.setTimeout(() => card.classList.remove('is-slide-in'), 300);
    }, 250);
  }));
  box.querySelectorAll('.quest-skip').forEach(btn => btn.addEventListener('click', () => skipQuest(btn.dataset.questId)));
}
function updateCraftPreview() {
  const name = document.getElementById('prediction-name');
  const quality = document.getElementById('prediction-quality');
  const price = document.getElementById('prediction-price');
  if (!name || !quality || !price) return;
  const info = evaluateCauldron();
  name.textContent = info.recipe ? info.recipe.name : '—';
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
function createHerbDragGhost(herb) {
  const boardCell = el.cauldronGrid.querySelector('.grid-cell');
  const cellSize = boardCell ? boardCell.getBoundingClientRect().width : 32;
  const ghost = document.createElement('div');
  ghost.className = 'herb-drag-ghost';
  ghost.style.gridTemplateColumns = 'repeat(' + herb.shape[0].length + ', ' + cellSize + 'px)';
  ghost.style.gridTemplateRows = 'repeat(' + herb.shape.length + ', ' + cellSize + 'px)';
  ghost.style.gap = '0px';
  ghost.style.padding = '0px';
  herb.shape.forEach(row => row.forEach(value => {
    const cell = document.createElement('span');
    cell.className = value === 1 ? 'herb-drag-ghost-cell filled' : 'herb-drag-ghost-cell';
    cell.style.width = cellSize + 'px';
    cell.style.height = cellSize + 'px';
    if (value === 1) cell.dataset.attr = herb.attr;
    ghost.appendChild(cell);
  }));
  document.body.appendChild(ghost);
  return ghost;
}
function setupHerbTouchAndDrag(card, herb) {
  let startX = 0, startY = 0, isDragging = false, moved = false, holdTimer = null;
  let previewStartLeft = 0, previewStartTop = 0, ghostLeft = 0, ghostTop = 0;
  const cleanup = () => {
    clearTimeout(holdTimer);
    card.style.opacity = '1';
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (dragGhost) { dragGhost.remove(); dragGhost = null; }
    clearHighlights();
  };
  const moveGhost = (x, y) => {
    if (!dragGhost) return;
    // 小さいテトリミノプレビューの左上を起点に、指の移動量だけゴーストを動かす。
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
    const col = Math.round((ghostLeft - gridRect.left) / cellSize);
    const row = Math.round((ghostTop - gridRect.top) / cellSize);
    if (row < 0 || col < 0 || row >= state.cauldronSize || col >= state.cauldronSize) return null;
    return { row, col };
  };
  const updatePlacementPreview = () => {
    const target = getGhostTarget();
    if (target) highlightTargetCellsAt(target.row, target.col, herb);
    else clearHighlights();
  };
  const beginDrag = (x, y) => {
    isDragging = true;
    selectedHerbId = herb.id;
    if (navigator.vibrate) navigator.vibrate(20);
    card.style.opacity = '0.35';
    const preview = card.querySelector('.mino-preview');
    const previewRect = preview ? preview.getBoundingClientRect() : card.getBoundingClientRect();
    previewStartLeft = previewRect.left;
    previewStartTop = previewRect.top;
    dragGhost = createHerbDragGhost(herb);
    moveGhost(x, y);
    updatePlacementPreview();
  };
  const handleMove = (x, y, ev) => {
    if (!isDragging) {
      if (Math.abs(x - startX) > 10 || Math.abs(y - startY) > 10) { moved = true; clearTimeout(holdTimer); }
      return;
    }
    if (ev && ev.cancelable) ev.preventDefault();
    moveGhost(x, y);
    updatePlacementPreview();
  };
  const handleEnd = (x, y) => {
    const wasDragging = isDragging;
    const wasMoved = moved;
    if (wasDragging) moveGhost(x, y);
    const target = wasDragging ? getGhostTarget() : null;
    cleanup();
    if (wasDragging) {
      if (target && canPlace(herb, target.row, target.col)) {
        state.inventory = state.inventory.filter(h => h.id !== herb.id);
        state.placedHerbs.push({ herb, row: target.row, col: target.col });
        if (typeof playSE === "function") playSE("renkinon");
        selectedHerbId = null;
        saveGame(); renderInventory(); renderCauldron({ herb, row: target.row, col: target.col });
        return;
      }
      renderInventory();
    } else if (!wasMoved) {
      selectedHerbId = (selectedHerbId === herb.id) ? null : herb.id;
      renderInventory();
    }
  };
  const onTouchMove = (ev) => { const t = ev.touches[0]; handleMove(t.clientX, t.clientY, ev); };
  const onTouchEnd = (ev) => { const t = ev.changedTouches[0]; handleEnd(t.clientX, t.clientY); };
  const onMouseMove = (ev) => handleMove(ev.clientX, ev.clientY, ev);
  const onMouseUp = (ev) => handleEnd(ev.clientX, ev.clientY);
  card.addEventListener('touchstart', (ev) => {
    const t = ev.touches[0];
    startX = t.clientX; startY = t.clientY; isDragging = false; moved = false;
    holdTimer = setTimeout(() => beginDrag(startX, startY), 150);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
  }, { passive: true });
  card.addEventListener('mousedown', (ev) => {
    if (ev.button !== 0) return;
    startX = ev.clientX; startY = ev.clientY; isDragging = false; moved = false;
    holdTimer = setTimeout(() => beginDrag(startX, startY), 120);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });
}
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
function highlightTargetCellsAt(startRow, startCol, herb) {
  clearHighlights();
  const valid = canPlace(herb, startRow, startCol);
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
  playSE('click');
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
