import { renderBingo } from "./bingo.js";
import { getSavedBingos, createSavedBingo, updateSavedBingo, deleteSavedBingo, deleteAllSavedBingos, MAX_SAVED_BINGOS, normalizeBingoName, renameSavedBingo } from "./bingoStorage.js";

/* カード表示と保存履歴。localStorage の形式・キーは変更しません。 */
export function createBingoManager({ bingoContainer, saveBingoArea, scrollToStep, setSelectedSize, onActiveChange = () => {} }) {
  const $ = id => document.getElementById(id);
  const ACTIVE_ID_KEY = "cheerfulBingo.activeId.v1";
  let activeBingoId = null;
  let activeChecked = [];
  let activeName = "";
  const resultPanel = $("resultPanel");
  const nameBar = $("bingoNameBar");
  const nameTitle = $("bingoNameTitle");
  const editNameButton = $("editBingoNameBtn");
  const deleteAllBingosBtn = $("deleteAllBingosBtn");
  const dialog = $("nameDialog");
  const nameInput = $("bingoNameInput");
  const nameError = $("nameError");
  let editingId = null;
  let editingUnsaved = false;

  function dateLabel(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "日時不明" : date.toLocaleString("ja-JP");
  }
  function rememberActiveCard() {
    try {
      if (activeBingoId) localStorage.setItem(ACTIVE_ID_KEY, activeBingoId);
      else localStorage.removeItem(ACTIVE_ID_KEY);
    } catch (error) { console.warn("表示中カードのIDを保存できませんでした", error); }
  }
  function showName(name) {
    activeName = normalizeBingoName(name);
    nameTitle.textContent = activeName || "ビンゴカード";
    nameBar.hidden = false;
  }
  function updateNameLength() {
    const length = Array.from(nameInput.value.trim()).length;
    $("nameLength").textContent = length + " / 30";
    nameError.hidden = length <= 30;
    $("confirmNameBtn").disabled = length > 30;
  }
  function editName(id, currentName) {
    editingId = id;
    editingUnsaved = id == null && !resultPanel.hidden;
    nameInput.value = normalizeBingoName(currentName);
    updateNameLength();
    dialog.showModal();
    nameInput.focus();
    nameInput.select();
  }
  nameInput.addEventListener("input", updateNameLength);
  $("cancelNameBtn").addEventListener("click", () => dialog.close());
  dialog.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    if (Array.from(nameInput.value.trim()).length > 30) return;
    const name = normalizeBingoName(nameInput.value);
    if (editingId && !renameSavedBingo(editingId, name)) return;
    if (editingId === activeBingoId || editingUnsaved) showName(name);
    dialog.close();
    renderSavedBingoList();
  });
  editNameButton.addEventListener("click", () => editName(activeBingoId, activeName));

  function updateProgress(saved) {
    const complete = activeChecked.filter(Boolean).length;
    const total = activeChecked.length;
    const percent = total ? Math.round(100 * complete / total) : 0;
    $("checkedCount").textContent = complete + " / " + total + " マス";
    $("checkedPercent").textContent = percent + "%";
    $("checkedProgress").max = Math.max(1,total);
    $("checkedProgress").value = complete;
    $("resultSaveStatus").textContent = saved ? "自動保存済み" : "未保存";
    $("resultSaveStatus").className = "status-pill " + (saved ? "success" : "warning");
  }

  function renderActive(bingoData, size, checked, name) {
    activeChecked = [...checked];
    setSelectedSize(size);
    showName(name);
    resultPanel.hidden = false;
    saveBingoArea.style.display = "block";
    renderBingo(bingoData, size, activeChecked, (index, value) => {
      activeChecked[index] = value;
      const saved = activeBingoId ? updateSavedBingo(activeBingoId, activeChecked) : false;
      updateProgress(saved);
      renderSavedBingoList();
    });
    updateProgress(!!activeBingoId);
    renderSavedBingoList();
    rememberActiveCard();
    onActiveChange(true);
  }
  function showSavedBingo(card) {
    activeBingoId = card.id;
    renderActive(card.bingoData, card.size, card.checked, card.name);
  }

  function confirmNewBingoGeneration() {
    const cards = getSavedBingos();
    if (cards.length < MAX_SAVED_BINGOS) return true;
    const oldest = [...cards].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
    return confirm(
      "保存済みのビンゴが上限の" + MAX_SAVED_BINGOS + "件に達しています。\n\n" +
      "新しく生成すると、最も古いカード（" + (normalizeBingoName(oldest.name) || "ビンゴカード") + "・" +
      oldest.size + "×" + oldest.size + "・" + dateLabel(oldest.createdAt) + "）が自動削除されます。\n" +
      "削除されたカードとチェック状況は元に戻せません。\n\n生成を続けますか？"
    );
  }
  function saveNewBingoAndShow(bingoData, size) {
    const card = createSavedBingo(bingoData, size);
    if (card) showSavedBingo(card);
    else {
      activeBingoId = null;
      renderActive(bingoData, size, bingoData.map(song => song.title === "FREE"), "");
    }
  }

  function clearActiveBingo() {
    activeBingoId = null;
    activeChecked = [];
    activeName = "";
    bingoContainer.replaceChildren();
    nameBar.hidden = true;
    resultPanel.hidden = true;
    saveBingoArea.style.display = "none";
    rememberActiveCard();
    renderSavedBingoList();
    onActiveChange(false);
  }
  deleteAllBingosBtn.addEventListener("click", () => {
    const cards = getSavedBingos();
    if (!cards.length) return;
    if (!confirm("保存済みのビンゴ" + cards.length + "件をすべて削除します。\nチェック状況も含めて削除され、元に戻すことはできません。\n\n本当にすべて削除しますか？")) return;
    if (deleteAllSavedBingos()) clearActiveBingo();
  });

  function renderSavedBingoList() {
    const list = $("savedBingoList");
    const previousScroll = list.scrollTop;
    list.replaceChildren();
    const cards = getSavedBingos();
    const count = $("savedBingoCount");
    count.textContent = cards.length + " / " + MAX_SAVED_BINGOS + "件";
    count.classList.toggle("is-full", cards.length >= MAX_SAVED_BINGOS);
    $("navSavedCount").textContent = cards.length;
    deleteAllBingosBtn.disabled = !cards.length;
    if (!cards.length) {
      const message = document.createElement("p");
      message.className = "history-empty";
      message.textContent = "保存済みのビンゴはありません。カードを作成するとここに表示されます。";
      list.append(message);
      return;
    }
    for (const card of cards) {
      const row = document.createElement("div");
      row.className = "saved-bingo-row" + (card.id === activeBingoId ? " is-active" : "");
      const completed = card.checked.filter(Boolean).length;
      const total = card.size ** 2;

      const thumb = document.createElement("div");
      thumb.className = "history-thumb";
      thumb.setAttribute("aria-hidden","true");
      thumb.style.setProperty("--size",card.size);
      for (const checked of card.checked) {
        const tile = document.createElement("i");
        if (checked) tile.className = "checked";
        thumb.append(tile);
      }

      const info = document.createElement("div");
      info.className = "history-info";
      const title = document.createElement("strong");
      title.className = "saved-bingo-title";
      title.textContent = normalizeBingoName(card.name) || "ビンゴカード";
      const meta = document.createElement("div");
      meta.className = "history-meta";
      for (const value of [card.size + "×" + card.size, dateLabel(card.createdAt), completed + "/" + total + "マス"]) {
        const item = document.createElement("span"); item.textContent = value; meta.append(item);
      }
      const progress = document.createElement("progress");
      progress.className = "history-progress";
      progress.max = total;
      progress.value = completed;
      progress.setAttribute("aria-label", "チェック進捗");
      info.append(title, meta, progress);

      const actions = document.createElement("div");
      actions.className = "history-actions";
      const load = document.createElement("button");
      load.type = "button";
      load.className = "primary-button";
      load.textContent = card.id === activeBingoId ? "表示中" : "開く";
      // 表示中でもカードへジャンプできるようにする
      load.addEventListener("click", () => {
        if (card.id !== activeBingoId) {
          const latest = getSavedBingos().find(item => item.id === card.id);
          if (latest) showSavedBingo(latest);
        }
        scrollToStep(bingoContainer);
      });
      const rename = document.createElement("button");
      rename.type = "button";
      rename.className = "secondary-button";
      rename.textContent = "名前変更";
      rename.addEventListener("click", () => {
        const latest = getSavedBingos().find(item => item.id === card.id);
        if (latest) editName(latest.id,latest.name);
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "danger-button";
      remove.textContent = "削除";
      remove.addEventListener("click", () => {
        if (!confirm("このビンゴカードを削除しますか？")) return;
        if (!deleteSavedBingo(card.id)) return;
        if (card.id === activeBingoId) clearActiveBingo();
        else renderSavedBingoList();
      });
      actions.append(load, rename, remove);
      row.append(thumb,info,actions);
      list.append(row);
    }
    list.scrollTop = previousScroll;
  }

  function restoreLastBingo() {
    const cards = getSavedBingos();
    let id = null;
    try { id = localStorage.getItem(ACTIVE_ID_KEY); } catch (error) {}
    const card = cards.find(item => item.id === id) || cards[0];
    if (card) showSavedBingo(card);
  }

  return { getActiveBingoName: () => activeName, showSavedBingo, confirmNewBingoGeneration, saveNewBingoAndShow, renderSavedBingoList, clearActiveBingo, restoreLastBingo };
}
