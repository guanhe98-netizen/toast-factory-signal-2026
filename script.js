const state = {
  stations: new Set(),
  choice: "",
};

const screens = [...document.querySelectorAll(".screen")];
const stationCard = document.querySelector("#stationCard");
const stationCopy = {
  source: "甄选全球优质原料，把一片吐司的基础打扎实。好吃不是玄学，是从原料开始就认真。",
  craft: "透明工厂让生产过程被看见：干净、敞亮、现代化。看得见的安心，才更容易被年轻人记住。",
  bite: "豪士藜麦吐司没有吐司边，口感松软又有嚼劲。早餐、通勤、下午三点，都能稳稳拿捏。",
};

const reports = {
  rush: {
    title: "早八赶路型好吃雷达",
    text: "你今天的早餐关键词是：快一点出门，也要好好吃。没有吐司边，边走边吃也轻松。",
  },
  focus: {
    title: "学习续航型好吃雷达",
    text: "你今天的早餐关键词是：稳。高蛋白、低热量，一片藜麦吐司给下午三点续上好状态。",
  },
  comfort: {
    title: "松软治愈型好吃雷达",
    text: "你今天的早餐关键词是：被松软接住。撕开一片，松软又有嚼劲，好吃雷达立刻响起。",
  },
};

function showScreen(name) {
  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.dataset.screen === name);
  });
}

function setEnabled(button, enabled) {
  button.disabled = !enabled;
  button.classList.toggle("is-disabled", !enabled);
}

document.addEventListener("click", (event) => {
  const next = event.target.closest("[data-next]");
  const prev = event.target.closest("[data-prev]");
  const restart = event.target.closest("[data-restart]");
  const copy = event.target.closest("[data-copy]");

  if (next && !next.disabled) showScreen(next.dataset.next);
  if (prev) showScreen(prev.dataset.prev);
  if (restart) {
    state.stations.clear();
    state.choice = "";
    document.querySelectorAll(".station, .choice").forEach((item) => item.classList.remove("is-done", "is-selected"));
    setEnabled(document.querySelector('.factory [data-next="mix"]'), false);
    setEnabled(document.querySelector('.mix [data-next="report"]'), false);
    stationCard.innerHTML = "<p>点击任意工位，查看豪士藜麦吐司的好吃证据。</p>";
    showScreen("intro");
  }
  if (copy) copyReport();
});

const scanner = document.querySelector("[data-hold-target]");
const scanButton = document.querySelector('.scan [data-next="factory"]');
let holdTimer = null;
let progressTimer = null;

function startScan() {
  let progress = 0;
  scanner.classList.add("is-holding");
  scanner.querySelector(".scan-status").textContent = "雷达扫描中 0%";
  progressTimer = setInterval(() => {
    progress = Math.min(progress + 12, 96);
    scanner.querySelector(".scan-status").textContent = `雷达扫描中 ${progress}%`;
  }, 180);
  holdTimer = setTimeout(() => {
    clearInterval(progressTimer);
    scanner.querySelector(".scan-status").textContent = "扫描成功：发现透明工厂信号";
    setEnabled(scanButton, true);
    scanner.classList.remove("is-holding");
  }, 1700);
}

function cancelScan() {
  if (!holdTimer) return;
  clearTimeout(holdTimer);
  clearInterval(progressTimer);
  holdTimer = null;
  progressTimer = null;
  if (scanButton.disabled) {
    scanner.querySelector(".scan-status").textContent = "按住 2 秒扫描透明工厂";
  }
  scanner.classList.remove("is-holding");
}

scanner.addEventListener("pointerdown", startScan);
scanner.addEventListener("pointerup", cancelScan);
scanner.addEventListener("pointerleave", cancelScan);
scanner.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") startScan();
});
scanner.addEventListener("keyup", cancelScan);

document.querySelectorAll(".station").forEach((station) => {
  station.addEventListener("click", () => {
    const key = station.dataset.station;
    state.stations.add(key);
    station.classList.add("is-done");
    stationCard.innerHTML = `<strong>${station.querySelector("strong").textContent}</strong><p>${stationCopy[key]}</p>`;
    setEnabled(document.querySelector('.factory [data-next="mix"]'), state.stations.size >= 3);
  });
});

document.querySelectorAll(".choice").forEach((choice) => {
  choice.addEventListener("click", () => {
    state.choice = choice.dataset.choice;
    document.querySelectorAll(".choice").forEach((item) => item.classList.remove("is-selected"));
    choice.classList.add("is-selected");
    setEnabled(document.querySelector('.mix [data-next="report"]'), true);
    updateReport();
  });
});

function updateReport() {
  const report = reports[state.choice] || reports.rush;
  document.querySelector("#reportTitle").textContent = "豪士豪士，好吃好吃";
  document.querySelector("#reportType").textContent = report.title;
  document.querySelector("#reportText").textContent = report.text;
}

async function copyReport() {
  updateReport();
  const text = `${document.querySelector("#reportType").textContent}：${document.querySelector("#reportText").textContent} 豪士豪士，好吃好吃！`;
  try {
    await navigator.clipboard.writeText(text);
    document.querySelector("[data-copy]").textContent = "已复制";
  } catch {
    document.querySelector("[data-copy]").textContent = "长按页面截图分享";
  }
  setTimeout(() => {
    document.querySelector("[data-copy]").textContent = "复制报告文案";
  }, 1600);
}
