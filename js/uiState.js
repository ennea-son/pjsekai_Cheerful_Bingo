/* 表示だけを担当するモジュール。生成・保存処理は既存JSで管理します。 */
const $ = id => document.getElementById(id);
const put = (id, text) => { const el = $(id); if (el) el.textContent = text; };

const centerLabels = { "FREE": "FREE", "任意の曲": "自分で選ぶ", "ランダム": "ランダム", "なし": "なし" };
let lastSource = null;

export function syncCreationUI({ size, mode, center, centerSong, selected, allSongs, ready, generated }) {
  const even = size && size % 2 === 0;
  const skipCenter = !!size && (even || mode === "random");
  const centerDone = skipCenter || !!(center && (center !== "任意の曲" || centerSong));
  const required = size ? size ** 2 - (center === "FREE" && !skipCenter ? 1 : 0) : 0;
  const count = selected.length;
  const missing = Math.max(0, required - count);
  const stage = !size ? "size" : !mode ? "mode" : !centerDone ? "center" : "songs";
  const done = { size: !!size, mode: !!mode, center: !!mode && centerDone && !skipCenter, songs: !!generated };
  const activeStage = generated ? null : stage;
  const accessible = { size: true, mode: !!size, center: mode === "manual" && !even && !!size, songs: !!size && !!mode && centerDone };
  const statusNames = { size: "サイズ", mode: "選び方", center: "中央マス", songs: "曲選択・生成" };

  for (const li of $("workflow").querySelectorAll("li")) {
    const key = li.dataset.stage;
    const skipped = key === "center" && !!mode && skipCenter;
    const complete = done[key];
    const current = key === activeStage;
    li.classList.toggle("is-current", current);
    li.classList.toggle("is-done", complete);
    li.classList.toggle("is-skipped", skipped);
    const btn = li.querySelector("button");
    btn.disabled = !accessible[key];
    btn.dataset.target = key === "songs" ? (mode === "random" ? "randomGenerateStep" : "songSelectStep") :
      key === "center" && center === "任意の曲" && !centerSong ? "centerSongSelector" :
      ({ size: "step1", mode: "songModeStep", center: "step2" }[key]);
    btn.setAttribute("aria-label", statusNames[key] + (skipped ? "：省略" : complete ? "：完了" : current ? "：現在の工程" : ""));
    if (current) btn.setAttribute("aria-current", "step");
    else btn.removeAttribute("aria-current");
    li.querySelector(".workflow-dot").textContent = skipped ? "–" : complete ? "✓" : ({ size: "1", mode: "2", center: "3", songs: skipCenter ? "3" : "4" }[key]);
    li.querySelector(".workflow-status").textContent = skipped ? "省略" : complete ? "完了" : current ? "選択中" : "";
  }

  for (const btn of document.querySelectorAll("#bingoSizeSelector button, #songModeSelector button, #centerOptionSelector button")) {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("selected")));
  }
  const modeLabel = mode === "manual" ? "自分で選ぶ" : mode === "random" ? "全ランダム" : "未選択";
  const centerLabel = mode === "random" ? "ランダム" : even ? "なし" : centerLabels[center] || "未選択";
  put("sizeState", size ? size + "×" + size : "");
  put("modeState", mode ? modeLabel : "");
  put("centerState", center && !skipCenter ? centerLabels[center] : "");
  put("summarySize", size ? size + "×" + size + "（" + size ** 2 + "マス）" : "未選択");
  put("summaryMode", modeLabel);
  put("summaryCenter", centerLabel);
  put("songStepIndex", skipCenter ? "3" : "4");
  put("randomRequiredCount", required + "曲");
  put("requiredCount", required);
  put("selectedListCount", count + "曲");
  put("selectedCount", count);
  $("songProgress").max = Math.max(1, required);
  $("songProgress").value = Math.min(count, required);
  const status = $("selectionStatus");
  status.textContent = count > required && required ? "候補から抽選" : missing ? "あと " + missing + "曲" : required ? "準備完了" : "選択中";
  status.className = "status-pill" + (required && count >= required ? " success" : "");
  put("requiredCountText", !size ? "カードのサイズを選択してください。" : count > required
    ? "必要数を超えた曲は、選択した候補の中からランダムで抽選されます。"
    : missing ? "あと " + missing + " 曲で必要数に到達します。" : "必要な曲数が揃いました。ランダムに配置します。");
  put("generateHint", !ready ? ($("dataError").hidden ? "楽曲データを読み込んでいます。" : "楽曲データの読み込みに失敗しました。再読み込みしてください。") : missing
    ? "不足する " + missing + " 曲は、生成時にランダムで補えます。"
    : "選んだ曲からカードを作成します。");
  put("generateBingoBtn", missing && size ? "不足分をランダムで補って生成" : "ビンゴを生成");
  put("centerSelectedDisplay", centerSong ? "中央の曲： " + centerSong.title : "中央の曲が未選択です。");
  $("centerSelectedDisplay").classList.toggle("is-selected", !!centerSong);
  put("nextAction", generated ? "カードが完成しました。チェックや画像保存ができます。"
    : stage === "size" ? "まずはカードサイズを選択してください。"
    : stage === "mode" ? "続いて、曲の選び方を選択してください。"
    : stage === "center" ? (center === "任意の曲" ? "中央に配置する曲を1曲選んでください。" : "中央マスの設定を選んでください。")
    : mode === "random" ? "全ランダムで生成するボタンを押してください。"
    : missing ? "曲を選択してください。不足分はランダムでも補えます。"
    : "準備完了です。ビンゴを生成してください。");
  if (ready && lastSource !== allSongs) {
    put("heroSongCount", allSongs.length.toLocaleString("ja-JP") + "曲の楽曲から選べる");
    lastSource = allSongs;
  }
}

export function setupWorkflowNavigation(scrollToStep) {
  $("workflow").addEventListener("click", e => {
    const button = e.target.closest("button[data-target]");
    if (!button || button.disabled) return;
    const target = $(button.dataset.target);
    if (target && getComputedStyle(target).display !== "none") scrollToStep(target);
  });
}

const unitColors = {
  "VirtualSinger": "#159b94", "VIRTUAL SINGER": "#159b94", "バチャシン": "#159b94",
  "Leo/need": "#4d7fd3", "MORE MORE JUMP!": "#6f9f35",
  "Vivid BAD SQUAD": "#c94e87", "ワンダーランズ×ショウタイム": "#e09b28",
  "25時、ナイトコードで。": "#8a66ae"
};
export function decorateUnitCell(td, unit) {
  const tag = document.createElement("span");
  tag.className = "unit-tag";
  tag.style.setProperty("--unit-color", unitColors[unit] || "#95a9ae");
  tag.textContent = unit || "その他";
  td.replaceChildren(tag);
}

export function showResultCount(tbody, count, labelId) {
  put(labelId, count.toLocaleString("ja-JP") + "曲を表示");
  if (count) return;
  const row = tbody.insertRow();
  const cell = row.insertCell();
  cell.colSpan = 3;
  cell.className = "empty-result";
  cell.textContent = "条件に一致する曲がありません。絞り込みを変更してください。";
}
