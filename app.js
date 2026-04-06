const STORAGE_KEYS = {
  count: "water-tracker-count",
  day: "water-tracker-day"
};

const countEl = document.getElementById("count");
const statusEl = document.getElementById("status");
const addBtn = document.getElementById("addBtn");
const removeBtn = document.getElementById("removeBtn");
const resetBtn = document.getElementById("resetBtn");
const installSection = document.getElementById("installSection");
const installBtn = document.getElementById("installBtn");
let deferredInstallPrompt = null;

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readCount() {
  const raw = localStorage.getItem(STORAGE_KEYS.count);
  const parsed = Number.parseInt(raw ?? "0", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function setStatus(message) {
  statusEl.textContent = message;
}

function saveState(count) {
  localStorage.setItem(STORAGE_KEYS.count, String(count));
  localStorage.setItem(STORAGE_KEYS.day, getTodayKey());
}

function updateDisplay(count) {
  countEl.textContent = String(count);
}

function initDailyState() {
  const savedDay = localStorage.getItem(STORAGE_KEYS.day);
  const today = getTodayKey();

  if (savedDay !== today) {
    saveState(0);
    updateDisplay(0);
    setStatus("New day started. Count reset to 0.");
    return 0;
  }

  const count = readCount();
  updateDisplay(count);
  setStatus("Progress saved locally.");
  return count;
}

let count = initDailyState();

function addWater() {
  count += 1;
  saveState(count);
  updateDisplay(count);
  setStatus("Nice! Keep hydrating.");
}

function removeWater() {
  if (count > 0) {
    count -= 1;
    saveState(count);
    updateDisplay(count);
    setStatus("Removed one glass.");
    return;
  }

  setStatus("Count is already 0.");
}

function resetWater() {
  count = 0;
  saveState(count);
  updateDisplay(count);
  setStatus("Daily count reset.");
}

addBtn.addEventListener("click", addWater);
removeBtn.addEventListener("click", removeWater);
resetBtn.addEventListener("click", resetWater);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installSection.hidden = false;
  setStatus("Install is available for this app.");
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installSection.hidden = true;
  setStatus("App installed successfully.");
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    setStatus("Install prompt not available yet.");
    return;
  }

  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;

  if (outcome === "accepted") {
    setStatus("Installing app...");
  } else {
    setStatus("Install was dismissed.");
  }

  deferredInstallPrompt = null;
  installSection.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      setStatus("App ready. Works offline.");
    } catch (_error) {
      setStatus("App running without offline cache.");
    }
  });
}
