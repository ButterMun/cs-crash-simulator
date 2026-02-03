const inventoryData = [
  {
    id: 1,
    name: "AK-47 | Neon Noir",
    rarity: "Запрещённое (в учебнике)",
    minWin: 1.4,
  },
  {
    id: 2,
    name: "M4A1-S | Printstream",
    rarity: "Тайно (на бумаге)",
    minWin: 2.2,
  },
  {
    id: 3,
    name: "AWP | Asiimov",
    rarity: "Засекреченное (в мечтах)",
    minWin: 3.4,
  },
  {
    id: 4,
    name: "Glock-18 | Vogue",
    rarity: "Запрещённое (в коде)",
    minWin: 1.2,
  },
  {
    id: 5,
    name: "Karambit | Doppler",
    rarity: "Легендарное (не трогать)",
    minWin: 4.5,
  },
  {
    id: 6,
    name: "Desert Eagle | Blaze",
    rarity: "Тайно (слайд №7)",
    minWin: 2.8,
  },
];

const roastMessages = [
  "Твой риск-менеджмент сейчас как Wi-Fi в метро.",
  "Множитель растёт, а уверенность всё ещё на демо-режиме.",
  "Ставка сделана. Мама, я в симуляции!",
  "Если бы FOMO было валютой, ты бы уже купил драгон-лор.",
  "Это не азарт, это учебное приключение.",
  "Психология игрока: нажать «забрать» на 1.01x.",
];

const feedMessages = [
  "Скин поставлен. Формально ты инвестор.",
  "Steam API подключён (ну почти).",
  "Рандом сказал «подумай ещё раз».",
  "Легенда гласит: чем больше X, тем более мемный скин.",
  "Раунд начался. Дыхание в квадрате.",
];

const state = {
  connected: false,
  selectedSkin: null,
  betPlaced: false,
  crashRunning: false,
  crashValue: 1.0,
  targetMultiplier: 2.5,
  roasts: true,
  crashInterval: null,
};

const inventoryEl = document.getElementById("inventory");
const selectedSkinEl = document.getElementById("selectedSkin");
const crashValueEl = document.getElementById("crashValue");
const crashLogEl = document.getElementById("crashLog");
const statusEl = document.getElementById("status");
const betResultEl = document.getElementById("betResult");
const feedEl = document.getElementById("feed");
const crashPulseEl = document.getElementById("crashPulse");

const connectSteamBtn = document.getElementById("connectSteam");
const toggleRoastBtn = document.getElementById("toggleRoast");
const startRoundBtn = document.getElementById("startRound");
const cashOutBtn = document.getElementById("cashOut");
const placeBetBtn = document.getElementById("placeBet");
const resetBtn = document.getElementById("reset");
const targetMultiplierInput = document.getElementById("targetMultiplier");

const updateFeed = (message) => {
  const item = document.createElement("div");
  item.className = "feed__item";
  item.innerHTML = `<span>•</span> ${message}`;
  feedEl.prepend(item);

  if (feedEl.children.length > 6) {
    feedEl.removeChild(feedEl.lastElementChild);
  }
};

const renderInventory = () => {
  inventoryEl.innerHTML = "";
  inventoryData.forEach((skin) => {
    const item = document.createElement("div");
    item.className = "inventory__item";
    if (state.selectedSkin && state.selectedSkin.id === skin.id) {
      item.classList.add("active");
    }
    item.innerHTML = `
      <div class="inventory__title">${skin.name}</div>
      <div class="inventory__rarity">${skin.rarity}</div>
      <div class="inventory__rarity">Минимум победы: ${skin.minWin.toFixed(1)}x</div>
    `;
    item.addEventListener("click", () => selectSkin(skin));
    inventoryEl.appendChild(item);
  });
};

const selectSkin = (skin) => {
  state.selectedSkin = skin;
  selectedSkinEl.textContent = `Выбрано: ${skin.name} (${skin.rarity})`;
  betResultEl.textContent = "Скин выбран. Теперь сделайте ставку.";
  renderInventory();
};

const resetSimulation = () => {
  stopCrash();
  state.selectedSkin = null;
  state.betPlaced = false;
  state.crashRunning = false;
  state.crashValue = 1.0;
  crashValueEl.textContent = "1.00x";
  selectedSkinEl.textContent = "Выберите скин";
  betResultEl.textContent = "Сделайте ставку, чтобы начать.";
  crashLogEl.textContent = "";
  updateFeed("Симулятор очищен. Новая попытка, новые мемы.");
  renderInventory();
};

const stopCrash = () => {
  if (state.crashInterval) {
    clearInterval(state.crashInterval);
    state.crashInterval = null;
  }
};

const startCrash = () => {
  if (!state.betPlaced || !state.selectedSkin) {
    betResultEl.textContent = "Сначала выберите скин и поставьте его.";
    return;
  }

  if (state.crashRunning) {
    return;
  }

  state.crashRunning = true;
  state.crashValue = 1.0;
  crashLogEl.textContent = "Раунд запущен. Множитель растёт...";
  updateFeed("Раунд стартовал. Удачи, пилот! ✨");
  crashPulseEl.style.animationDuration = "1.2s";

  const crashPoint = Number((Math.random() * 4 + 1.1).toFixed(2));
  state.crashInterval = setInterval(() => {
    state.crashValue = Number((state.crashValue + 0.03 + Math.random() * 0.05).toFixed(2));
    crashValueEl.textContent = `${state.crashValue.toFixed(2)}x`;

    if (state.crashValue >= crashPoint) {
      stopCrash();
      state.crashRunning = false;
      crashLogEl.textContent = `Бум! Краш на ${crashPoint.toFixed(2)}x. Скин улетел в учебный космос.`;
      betResultEl.textContent = "Вы не успели забрать. Это всего лишь демка — не переживайте.";
      updateFeed("Краш. Скин улетел в учебный космос.");
      state.betPlaced = false;
      crashPulseEl.style.animationDuration = "2.2s";
    }
  }, 120);
};

const cashOut = () => {
  if (!state.crashRunning) {
    betResultEl.textContent = "Раунд ещё не идёт.";
    return;
  }

  stopCrash();
  state.crashRunning = false;
  const won = state.crashValue >= state.targetMultiplier;
  const multiplier = state.crashValue.toFixed(2);

  if (won) {
    betResultEl.textContent = `Победа! На ${multiplier}x вы получаете ${rewardSkin()} 🎉`;
    updateFeed(`Забрали на ${multiplier}x. Красава!`);
  } else {
    betResultEl.textContent = `Забрали на ${multiplier}x. Скин остался у вас, но потенциал был выше.`;
    updateFeed(`Забрали на ${multiplier}x. Скромно, но безопасно.`);
  }

  crashLogEl.textContent = `Вы забрали на ${multiplier}x. Раунд завершён.`;
  state.betPlaced = false;
  crashPulseEl.style.animationDuration = "2.2s";
};

const rewardSkin = () => {
  const tiers = [
    "Graffiti | Meme Lord",
    "P250 | Pixel Pop",
    "USP-S | Circuit",
    "AK-47 | Chromatic",
    "AWP | Dreamwave",
    "Butterfly Knife | Prism",
  ];
  const index = Math.min(tiers.length - 1, Math.floor(state.crashValue / 1.5));
  return tiers[index];
};

const placeBet = () => {
  if (!state.selectedSkin) {
    betResultEl.textContent = "Сначала выберите скин из инвентаря.";
    return;
  }

  state.betPlaced = true;
  state.targetMultiplier = Number(targetMultiplierInput.value);
  betResultEl.textContent = `Скин ${state.selectedSkin.name} поставлен. Цель — ${state.targetMultiplier.toFixed(
    2
  )}x.`;
  updateFeed("Ставка принята. Ваша очередь поиграть с судьбой.");

  if (state.roasts) {
    betResultEl.textContent += ` ${roastMessages[Math.floor(Math.random() * roastMessages.length)]}`;
  }
};

connectSteamBtn.addEventListener("click", () => {
  state.connected = !state.connected;
  statusEl.textContent = state.connected
    ? "Steam API: подключён (симуляция, без реальных данных)"
    : "Steam API: не подключен (симуляция)";
  updateFeed(state.connected ? "Подключение установлено. Фейковый инвентарь готов." : "Отключение. Возвращаемся в оффлайн.");
});

toggleRoastBtn.addEventListener("click", () => {
  state.roasts = !state.roasts;
  toggleRoastBtn.textContent = state.roasts ? "Выключить рофлы" : "Включить рофлы";
  updateFeed(state.roasts ? "Рофлы активированы. Осторожно." : "Режим серьёзности включён.");
});

startRoundBtn.addEventListener("click", startCrash);

cashOutBtn.addEventListener("click", cashOut);

placeBetBtn.addEventListener("click", placeBet);

resetBtn.addEventListener("click", resetSimulation);

targetMultiplierInput.addEventListener("change", (event) => {
  state.targetMultiplier = Number(event.target.value);
});

renderInventory();
updateFeed(feedMessages[Math.floor(Math.random() * feedMessages.length)]);
