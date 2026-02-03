const skinNames = [
  "AK-47 | Neon Noir",
  "M4A1-S | Printstream",
  "AWP | Asiimov",
  "Glock-18 | Vogue",
  "Desert Eagle | Blaze",
  "USP-S | Cortex",
  "P250 | See Ya Later",
  "FAMAS | Commemoration",
  "Galil AR | Eco",
  "MP9 | Starlight",
  "MAC-10 | Disco Tech",
  "SSG 08 | Dragonfire",
  "AUG | Chameleon",
  "Five-SeveN | Angry Mob",
  "CZ75-Auto | Xiangliu",
  "Nova | Hyper Beast",
  "XM1014 | Incinegator",
  "MAG-7 | Justice",
  "P90 | Shapewood",
  "MP7 | Bloodsport",
  "M4A4 | Neo-Noir",
  "AK-47 | Redline",
  "AWP | Hyper Beast",
  "USP-S | Kill Confirmed",
  "Karambit | Doppler",
  "Butterfly Knife | Fade",
  "Bayonet | Marble Fade",
  "Flip Knife | Autotronic",
  "Gut Knife | Freehand",
  "Falchion Knife | Tiger",
];

const rarityPool = [
  "Промышленное",
  "Армейское",
  "Запрещённое",
  "Засекреченное",
  "Тайное",
  "Контрабанда",
];

const generateSkins = (count = 60) => {
  const skins = [];
  for (let i = 0; i < count; i += 1) {
    const name = skinNames[i % skinNames.length];
    const rarity = rarityPool[i % rarityPool.length];
    const price = Number((1 + i * 0.65 + Math.random() * 1.2).toFixed(2));
    skins.push({
      id: i + 1,
      name,
      rarity: `${rarity} (симуляция)`,
      price,
    });
  }
  return skins;
};

const inventoryData = generateSkins();

const botNames = [
  "PixelRaccoon",
  "NoScopeNadia",
  "FlashbangFan",
  "LagWizard",
  "SprayControl",
  "HeadshotHen",
  "ClutchKing",
  "EcoWarrior",
  "UtilityGoblin",
  "TiltProof",
];

const chatPhrases = [
  "я просто наблюдаю, это учебный симулятор.",
  "выхожу на 1.8x, потому что люблю стабильность.",
  "кто ставит на 3x? я пас.",
  "скин за $1, жду $2. всё честно.",
  "в этом раунде я бот-анализатор, без эмоций.",
  "рандом снова проверяет моральную устойчивость.",
  "не повторяйте это дома, это только UI.",
  "кто-то сказал «краш медленный», я успеваю подумать.",
];

const state = {
  selectedSkin: null,
  betPlaced: false,
  crashRunning: false,
  crashValue: 1.0,
  targetMultiplier: 2.0,
  currentRound: 1,
  crashPoint: 0,
  nextRoundIn: 4,
  betCount: 0,
  crashInterval: null,
  countdownInterval: null,
  roundTimeout: null,
};

const inventoryEl = document.getElementById("inventory");
const selectedSkinEl = document.getElementById("selectedSkin");
const crashValueEl = document.getElementById("crashValue");
const crashLogEl = document.getElementById("crashLog");
const betResultEl = document.getElementById("betResult");
const betSummaryEl = document.getElementById("betSummary");
const crashPulseEl = document.getElementById("crashPulse");
const nextRoundEl = document.getElementById("nextRound");
const crashTargetEl = document.getElementById("crashTarget");
const betCountEl = document.getElementById("betCount");
const botsEl = document.getElementById("bots");
const chatEl = document.getElementById("chat");

const cashOutBtn = document.getElementById("cashOut");
const placeBetBtn = document.getElementById("placeBet");
const resetBtn = document.getElementById("reset");
const targetMultiplierInput = document.getElementById("targetMultiplier");

const botState = botNames.map((name, index) => ({
  id: index + 1,
  name,
  balance: Number((Math.random() * 120 + 20).toFixed(2)),
  lastBets: [],
}));

const updateChat = (message, author = "Система") => {
  const item = document.createElement("div");
  item.className = "chat__message";
  item.innerHTML = `<span>${author}</span>${message}`;
  chatEl.prepend(item);
  if (chatEl.children.length > 12) {
    chatEl.removeChild(chatEl.lastElementChild);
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
      <div class="inventory__price">$${skin.price.toFixed(2)}</div>
      <div class="inventory__tooltip">Цена: $${skin.price.toFixed(2)}</div>
    `;
    item.addEventListener("click", () => selectSkin(skin));
    inventoryEl.appendChild(item);
  });
};

const selectSkin = (skin) => {
  state.selectedSkin = skin;
  selectedSkinEl.textContent = `Выбрано: ${skin.name} (${skin.rarity})`;
  betResultEl.textContent = "Скин выбран. Поставьте его в раунде.";
  betSummaryEl.textContent = `Цена выбранного скина: $${skin.price.toFixed(2)}.`;
  renderInventory();
};

const stopCrash = () => {
  if (state.crashInterval) {
    clearInterval(state.crashInterval);
    state.crashInterval = null;
  }
};

const stopCountdown = () => {
  if (state.countdownInterval) {
    clearInterval(state.countdownInterval);
    state.countdownInterval = null;
  }
  if (state.roundTimeout) {
    clearTimeout(state.roundTimeout);
    state.roundTimeout = null;
  }
};

const resetSimulation = () => {
  stopCrash();
  stopCountdown();
  state.selectedSkin = null;
  state.betPlaced = false;
  state.crashRunning = false;
  state.crashValue = 1.0;
  state.currentRound = 1;
  state.betCount = 0;
  state.nextRoundIn = 4;
  crashValueEl.textContent = "1.00x";
  selectedSkinEl.textContent = "Выберите скин";
  betResultEl.textContent = "Раунд начнётся автоматически. Ставка готова.";
  betSummaryEl.textContent = "";
  crashLogEl.textContent = "Симуляция сброшена. Следующий раунд через несколько секунд.";
  updateChat("Симулятор очищен. Начинаем заново.", "Система");
  renderInventory();
  renderBots();
  startCountdown();
};

const startCountdown = () => {
  stopCountdown();
  state.nextRoundIn = 4;
  nextRoundEl.textContent = `через ${state.nextRoundIn.toFixed(1)}с`;
  state.countdownInterval = setInterval(() => {
    state.nextRoundIn = Math.max(0, state.nextRoundIn - 0.2);
    nextRoundEl.textContent = `через ${state.nextRoundIn.toFixed(1)}с`;
  }, 200);
  state.roundTimeout = setTimeout(startCrashRound, 4000);
};

const startCrashRound = () => {
  if (state.crashRunning) {
    return;
  }

  state.crashRunning = true;
  state.crashValue = 1.0;
  state.betCount = 0;
  crashLogEl.textContent = `Раунд #${state.currentRound} запущен. Множитель растёт...`;
  updateChat("Раунд стартовал. Множитель растёт.", "Система");
  crashPulseEl.style.animationDuration = "1.6s";

  state.crashPoint = Number((Math.random() * 4 + 1.6).toFixed(2));
  crashTargetEl.textContent = "???";
  simulateBots();
  state.crashInterval = setInterval(() => {
    state.crashValue = Number((state.crashValue + 0.015 + Math.random() * 0.03).toFixed(2));
    crashValueEl.textContent = `${state.crashValue.toFixed(2)}x`;

    if (state.crashValue >= state.crashPoint) {
      stopCrash();
      state.crashRunning = false;
      crashTargetEl.textContent = `${state.crashPoint.toFixed(2)}x`;
      crashLogEl.textContent = `Бум! Краш на ${state.crashPoint.toFixed(
        2
      )}x. Кто не забрал — теряет скин.`;
      if (state.betPlaced) {
        betResultEl.textContent = "Вы не успели забрать. Скин пропал (симуляция).";
      }
      updateChat("Краш. Раунд завершён.", "Система");
      state.betPlaced = false;
      state.currentRound += 1;
      crashPulseEl.style.animationDuration = "2.2s";
      startCountdown();
    }
  }, 200);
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
    const reward = rewardSkin();
    betResultEl.textContent = `Победа! На ${multiplier}x вы получаете ${reward.name} за $${reward.price.toFixed(
      2
    )} 🎉`;
    betSummaryEl.textContent = `Новый скин в учебном инвентаре: ${reward.name}.`;
    updateChat(`Забрал на ${multiplier}x и апнул скин!`, "Вы");
  } else {
    betResultEl.textContent = `Забрали на ${multiplier}x. Скин остался, но мог быть дороже.`;
    updateChat(`Забрал на ${multiplier}x. Остался при своих.`, "Вы");
  }

  crashLogEl.textContent = `Вы забрали на ${multiplier}x. Раунд завершён.`;
  state.betPlaced = false;
  state.currentRound += 1;
  crashPulseEl.style.animationDuration = "2.2s";
  startCountdown();
};

const rewardSkin = () => {
  const basePrice = state.selectedSkin ? state.selectedSkin.price : 1;
  const newPrice = Number((basePrice * state.crashValue).toFixed(2));
  const upgradePool = inventoryData.filter((skin) => skin.price >= newPrice);
  return upgradePool.length > 0
    ? upgradePool[Math.floor(Math.random() * upgradePool.length)]
    : inventoryData[inventoryData.length - 1];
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
  betSummaryEl.textContent = `Ставка активна. Цена скина: $${state.selectedSkin.price.toFixed(2)}.`;
  updateChat("Ставка принята. Ждём краш.", "Система");
};

const renderBots = () => {
  botsEl.innerHTML = "";
  botState.forEach((bot) => {
    const card = document.createElement("div");
    card.className = "bot-card";
    const lastBets = bot.lastBets.slice(-3).map((bet) => `<div>${bet}</div>`).join("");
    card.innerHTML = `
      <div class="bot-card__row">
        <div class="bot-card__avatar">${bot.name.slice(0, 2)}</div>
        <div>
          <div>${bot.name}</div>
          <div class="bot-card__meta">Баланс: $${bot.balance.toFixed(2)}</div>
        </div>
      </div>
      <div class="bot-card__meta">Стиль: ${bot.balance > 80 ? "агрессивный" : "осторожный"}</div>
      <div class="bot-card__tooltip">
        <strong>Баланс:</strong> $${bot.balance.toFixed(2)}<br />
        <strong>Последние ставки:</strong>
        ${lastBets || "<div>тишина перед бурей</div>"}
      </div>
    `;
    botsEl.appendChild(card);
  });
};

const simulateBots = () => {
  state.betCount = 0;
  betCountEl.textContent = `${state.betCount}`;
  botState.forEach((bot) => {
    const betMultiplier = Number((1.2 + Math.random() * 2.8).toFixed(2));
    const betSkin = inventoryData[Math.floor(Math.random() * inventoryData.length)];
    const betValue = Math.min(bot.balance, Number((betSkin.price * 0.8).toFixed(2)));
    bot.balance = Math.max(0, bot.balance - betValue);
    bot.lastBets.push(`$${betValue.toFixed(2)} → ${betMultiplier.toFixed(2)}x`);
    state.betCount += 1;
    updateChat(`${bot.name} поставил ${betSkin.name} на ${betMultiplier.toFixed(2)}x`, bot.name);
  });
  betCountEl.textContent = `${state.betCount}`;
  renderBots();
};

cashOutBtn.addEventListener("click", cashOut);
placeBetBtn.addEventListener("click", placeBet);
resetBtn.addEventListener("click", resetSimulation);

targetMultiplierInput.addEventListener("change", (event) => {
  state.targetMultiplier = Number(event.target.value);
});

renderInventory();
renderBots();
startCountdown();
updateChat(chatPhrases[Math.floor(Math.random() * chatPhrases.length)], "ChatBot");
