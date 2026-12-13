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
function drawAttrFromBag(allowLight = true) {
  if (!allowLight) {
    const basics = ['fire', 'water', 'wind'];
    return basics[Math.floor(Math.random() * basics.length)];
  }
  if (!state.attrBag || state.attrBag.length === 0) {
    const freshBag = ['fire', 'fire', 'water', 'water', 'wind', 'wind', 'light'];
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
  const dirs = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];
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
  if (info.recipe.isElixir) say('craftElixir');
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
    else { if (!potion.originalPrice) potion.originalPrice = potion.price; potion.isUnsold = true; potion.price = Math.max(100, Math.round((potion.price * 0.8) / 10) * 10); unsold.push(potion); }
  });
  const questIncome = (state.questIncomeToday || 0);
  const grossIncome = totalSales + questIncome;
  const debtPaid = Math.floor(grossIncome * 0.5);
  const netChange = (grossIncome - debtPaid) - DAILY_LIVING_COST;
  state.shelf = unsold; state.debt = Math.max(0, state.debt - debtPaid); state.money += netChange;
  let deficit = 0;
  if (state.money < 0) { deficit = Math.abs(state.money); state.debt += deficit; state.money = 0; }
  document.getElementById('result-day').textContent = state.day;
  const soldListEl = document.getElementById('sold-potion-list'), unsoldListEl = document.getElementById('unsold-potion-list');
  soldListEl.innerHTML = '';
  if (sold.length) sold.forEach(p => { const li = document.createElement('li'); li.textContent = p.name + ' ： ' + p.price.toLocaleString() + ' G'; soldListEl.appendChild(li); });
  else { const li = document.createElement('li'); li.style.color = 'var(--text-sub)'; li.textContent = '売れたものはありませんでした（0 G）'; soldListEl.appendChild(li); }
  unsoldListEl.innerHTML = '';
  if (unsold.length) unsold.forEach(p => { const li = document.createElement('li'); li.textContent = p.name + ' ： ' + p.price.toLocaleString() + ' G（値下）'; unsoldListEl.appendChild(li); });
  else { const li = document.createElement('li'); li.style.color = 'var(--text-sub)'; li.textContent = 'すべて完売しました！'; unsoldListEl.appendChild(li); }
  document.getElementById('result-total-sales').textContent = totalSales.toLocaleString() + ' G';
  const questIncomeEl = document.getElementById('result-quest-income');
  if (questIncomeEl) questIncomeEl.textContent = '+ ' + questIncome.toLocaleString() + ' G';
  document.getElementById('result-debt-paid').textContent = '- ' + debtPaid.toLocaleString() + ' G';
  document.getElementById('result-living-cost').textContent = '- ' + DAILY_LIVING_COST.toLocaleString() + ' G';
  const netEl = document.getElementById('result-net-income');
  if (deficit > 0) { netEl.textContent = netChange.toLocaleString() + ' G（不足 ' + deficit.toLocaleString() + ' Gを借金加算）'; netEl.style.color = '#9E4747'; }
  else if (netChange >= 0) { netEl.textContent = '+ ' + netChange.toLocaleString() + ' G'; netEl.style.color = 'var(--accent-ultramarine)'; }
  else { netEl.textContent = netChange.toLocaleString() + ' G'; netEl.style.color = '#9E4747'; }
  if (deficit > 0) say('livingShortage'); else if (netChange < 0) say('resultDeficit'); else if (unsold.length > 0) say('hasUnsold');
  state.questIncomeToday = 0;
  saveGame(); renderHeader(); renderShelf(); el.resultModal.style.display = 'flex';
});
document.getElementById('btn-next-day').addEventListener('click', () => {
  el.resultModal.style.display = 'none'; state.day += 1; state.ap = state.maxAp;
  state.quests = (state.quests || []).filter(q => q.status !== 'delivered' && state.day <= q.expiresDay);
  if (!Number.isFinite(state.nextQuestDay)) state.nextQuestDay = state.day;
  if (state.day >= state.nextQuestDay) {
    if (state.quests.length < 3) generateNewQuest();
    state.nextQuestDay = state.day + 1 + Math.floor(Math.random() * 3);
  }
  saveGame(); renderHeader(); renderQuest();
  if (state.debt <= 0) startEnding(); else say('newDay');
});
document.getElementById('btn-hard-reset').addEventListener('click', () => {
  if (!window.confirm('現在の進行データを消去して、1日目からやり直しますか？')) return;
  localStorage.removeItem('kuzuboshi_atelier_v2');
  state = { day: 1, ap: 3, maxAp: 3, apUpgradeCost: 8000, money: 5000, debt: 500000, hasSeenEnding: false, cauldronSize: 3, cauldronUpgradeCost: 15000, shelfCapacity: 4, shelfUpgradeCost: 10000, attrBag: new Array(), inventory: new Array(), placedHerbs: new Array(), shelf: new Array(), quests: [], nextQuestDay: 2, questIncomeToday: 0 };
  setupInitialData(); saveGame(); renderAll(); startOpening();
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
      if (!Array.isArray(state.quests)) {
        state.quests = state.currentQuest ? [{ ...state.currentQuest, id: 'legacy-' + state.day, basePrice: (Object.values(RECIPES).find(r => r.name === state.currentQuest.targetName) || {}).basePrice || 1000, qualityLabel: '試作品（小盛）', qualityRank: 0, deadlineDays: 5, expiresDay: state.day + 4, status: 'active' }] : [];
        delete state.currentQuest;
      }
      if (!Number.isFinite(state.nextQuestDay)) state.nextQuestDay = state.day + 1;
      if (!Number.isFinite(state.questIncomeToday)) state.questIncomeToday = 0;
      if (state.quests.length === 0) generateNewQuest();
      herbIdCounter = 1000;
      potionIdCounter = 1000;
    } catch (e) { setupInitialData(); startOpening(); }
  } else { setupInitialData(); startOpening(); }
  renderAll();
}
initGame();
