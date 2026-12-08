const el = {
  dayCount: document.getElementById('day-count'),
  apCurrent: document.getElementById('ap-current'),
  apMax: document.getElementById('ap-max'),
  apDots: document.getElementById('ap-dots'),
  goldAmount: document.getElementById('current-gold'),
  debtRemaining: document.getElementById('debt-remaining'),
  debtBar: document.getElementById('debt-progress-bar'),
  dialogueText: document.getElementById('dialogue-text'),
  inventoryCount: document.getElementById('inventory-count'),
  inventoryList: document.getElementById('inventory-list'),
  cauldronTitle: document.querySelector('#cauldron-panel .section-title span:first-child'),
  cauldronSizeLabel: document.getElementById('cauldron-size-label'),
  cauldronGrid: document.getElementById('cauldron-grid'),
  comboPreview: document.getElementById('combo-preview'),
  qualityPreview: document.getElementById('quality-preview'),
  shelfCountLabel: document.getElementById('shelf-capacity'),
  shelfList: document.getElementById('shelf-list'),
  costUpgradeCauldron: document.getElementById('cauldron-upgrade-cost'),
  costUpgradeShelf: document.getElementById('shelf-upgrade-cost'),
  costUpgradeAp: document.getElementById('ap-upgrade-cost'),
  costRepayExtra: document.getElementById('repay-extra-cost'),
  resultModal: document.getElementById('result-modal')
};
function say(category) {
  const list = DIALOGUES[category];
  if (!list || list.length === 0 || !el.dialogueText) return;
  el.dialogueText.textContent = list[Math.floor(Math.random() * list.length)];
}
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
  state.inventory.forEach(herb => {
    const card = document.createElement('div');
    card.className = 'herb-item';
    card.dataset.herbId = herb.id;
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
    card.addEventListener('pointerdown', (e) => startDrag(e, herb, card));
    el.inventoryList.appendChild(card);
  });
}
function getBatchCount() { return state.cauldronSize === 3 ? 1 : state.cauldronSize === 4 ? 2 : 3; }
function renderCauldron() {
  const size = state.cauldronSize;
  el.cauldronTitle.innerHTML = '<span class="star-deco">✦</span> 錬金釜（1回 ' + getBatchCount() + '個完成）';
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
      }
      el.cauldronGrid.appendChild(cell);
    }
  }
  updateCraftPreview();
}
function renderShelf() {
  el.shelfCountLabel.textContent = state.shelf.length + ' / ' + state.shelfCapacity + ' 枠';
  el.shelfList.innerHTML = '';
  for (let i = 0; i < state.shelfCapacity; i++) {
    const potion = state.shelf[i];
    const slot = document.createElement('div');
    if (potion) {
      slot.className = 'shelf-slot';
      const infoDiv = document.createElement('div');
      infoDiv.className = 'potion-info';
      const nameDiv = document.createElement('div');
      nameDiv.className = 'potion-name';
      nameDiv.textContent = '✦ ' + potion.name;
      infoDiv.appendChild(nameDiv);
      const metaDiv = document.createElement('div');
      metaDiv.className = 'potion-meta';
      metaDiv.textContent = '品質：' + potion.qualityLabel + (potion.isUnsold ? ' [売れ残り]' : '');
      infoDiv.appendChild(metaDiv);
      const priceDiv = document.createElement('div');
      priceDiv.className = 'potion-price';
      priceDiv.textContent = potion.price.toLocaleString() + ' G';
      slot.appendChild(infoDiv);
      slot.appendChild(priceDiv);
    } else {
      slot.className = 'shelf-slot empty';
      slot.textContent = '— 空きスロット —';
    }
    el.shelfList.appendChild(slot);
  }
  el.costUpgradeCauldron.textContent = state.cauldronSize >= 5 ? 'MAX' : state.cauldronUpgradeCost.toLocaleString() + ' G';
  el.costUpgradeShelf.textContent = state.shelfCapacity >= 10 ? 'MAX' : state.shelfUpgradeCost.toLocaleString() + ' G';
  el.costUpgradeAp.textContent = state.maxAp >= 5 ? 'MAX' : state.apUpgradeCost.toLocaleString() + ' G';
  const repayAmount = Math.min(10000, state.debt);
  el.costRepayExtra.textContent = state.debt <= 0 ? '完済済' : repayAmount.toLocaleString() + ' G';
}
function renderAll() { renderHeader(); renderInventory(); renderCauldron(); renderShelf(); }

function updateCraftPreview() {
  const info = evaluateCauldron();
  if (info.pieces === 0) {
    el.comboPreview.innerHTML = '異なる2属性以上を入れて調合';
    el.qualityPreview.innerHTML = '投入数：0個 <span style="font-size:10px; color:var(--text-sub);">（同属性重複OK・多いほど高品質）</span>';
    return;
  }
  const attrText = info.sortedAttrs.map(a => ATTR_NAMES[a]).join(' × ');
  if (info.recipe) {
    el.comboPreview.innerHTML = 'レシピ：<strong style="color:var(--accent-ultramarine);">' + info.recipe.name + '</strong>（' + attrText + '）';
  } else {
    el.comboPreview.innerHTML = '属性：' + attrText + ' <span class="quality-warn">（あと1属性以上必要）</span>';
  }
  const priceHint = info.recipe ? ' ／ 予想売価 ' + info.finalPrice.toLocaleString() + ' G' : '';
  el.qualityPreview.innerHTML = '投入 ' + info.sortedAttrs.length + '属性（' + info.filledCells + '/' + info.totalCells + 'マス）：<span class="' + info.qualityClass + '">' + info.qualityLabel + '</span>' + priceHint;
}
let dragGhost = null;
function startDrag(e, herb, sourceCard) {
  if (e.button !== undefined && e.button !== 0) return;
  const startX = e.clientX;
  const startY = e.clientY;
  let isDragging = false;
  let holdTimer = null;

  const preventContext = (ev) => ev.preventDefault();
  window.addEventListener('contextmenu', preventContext);

  const beginDrag = (currX, currY) => {
    isDragging = true;
    if (navigator.vibrate) navigator.vibrate(25);
    sourceCard.style.opacity = '0.35';
    dragGhost = sourceCard.cloneNode(true);
    dragGhost.style.position = 'fixed';
    dragGhost.style.pointerEvents = 'none';
    dragGhost.style.zIndex = '9999';
    dragGhost.style.opacity = '0.92';
    dragGhost.style.width = sourceCard.offsetWidth + 'px';
    dragGhost.style.transform = 'scale(1.15)';
    dragGhost.style.boxShadow = '0 8px 20px rgba(43, 76, 126, 0.3)';
    document.body.appendChild(dragGhost);
    dragGhost.style.left = (currX - sourceCard.offsetWidth / 2) + 'px';
    dragGhost.style.top = (currY - 60) + 'px';
    highlightTargetCells(currX, currY - 30, herb);
  };

  holdTimer = setTimeout(() => { beginDrag(startX, startY); }, 130);

  const moveGhost = (ev) => {
    const dx = Math.abs(ev.clientX - startX);
    const dy = Math.abs(ev.clientY - startY);
    if (!isDragging) {
      if (dx > 12 || dy > 12) { clearTimeout(holdTimer); cleanup(); }
      return;
    }
    if (ev.cancelable) ev.preventDefault();
    dragGhost.style.left = (ev.clientX - sourceCard.offsetWidth / 2) + 'px';
    dragGhost.style.top = (ev.clientY - 60) + 'px';
    highlightTargetCells(ev.clientX, ev.clientY - 30, herb);
  };

  const cleanup = () => {
    clearTimeout(holdTimer);
    sourceCard.style.opacity = '1';
    window.removeEventListener('contextmenu', preventContext);
    window.removeEventListener('pointermove', moveGhost);
    window.removeEventListener('pointerup', endDrag);
    window.removeEventListener('pointercancel', endDrag);
    if (dragGhost) { dragGhost.remove(); dragGhost = null; }
    clearHighlights();
  };

  const endDrag = (ev) => {
    const wasDragging = isDragging;
    cleanup();
    if (!wasDragging) return;
    const targetCell = getCellAtPoint(ev.clientX, ev.clientY - 30);
    if (targetCell) {
      const row = parseInt(targetCell.dataset.row, 10);
      const col = parseInt(targetCell.dataset.col, 10);
      if (canPlace(herb, row, col)) {
        state.inventory = state.inventory.filter(h => h.id !== herb.id);
        state.placedHerbs.push({ herb, row, col });
        saveGame();
        renderInventory();
        renderCauldron();
      }
    }
  };

  window.addEventListener('pointermove', moveGhost, { passive: false });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
}

function getCellAtPoint(x, y) {
  const elem = document.elementFromPoint(x, y);
  return elem ? elem.closest('.grid-cell') : null;
}
function clearHighlights() { document.querySelectorAll('.grid-cell').forEach(c => { c.style.outline = ''; }); }
function highlightTargetCells(x, y, herb) {
  clearHighlights();
  const cell = getCellAtPoint(x, y);
  if (!cell) return;
  const startRow = parseInt(cell.dataset.row, 10), startCol = parseInt(cell.dataset.col, 10);
  const valid = canPlace(herb, startRow, startCol);
  for (let r = 0; r < herb.shape.length; r++) {
    for (let c = 0; c < herb.shape[r].length; c++) {
      if (herb.shape[r][c] === 1) {
        const target = el.cauldronGrid.querySelector('.grid-cell[data-row="' + (startRow + r) + '"][data-col="' + (startCol + c) + '"]');
        if (target) target.style.outline = valid ? '2px solid #2B4C7E' : '2px solid #C62828';
      }
    }
  }
}
