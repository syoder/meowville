import './style.css';
import { CAT_PROFILES, getCatProfile } from './cats';
import { Game } from './game';
import { LEVELS } from './levels';
import { formatTime, loadSaveData, recordLevelCompletion, saveSaveData } from './storage';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hud = document.getElementById('hud') as HTMLDivElement;
const hudLevel = document.getElementById('hud-level') as HTMLDivElement;
const hudCat = document.getElementById('hud-cat') as HTMLDivElement;
const hudCarry = document.getElementById('hud-carry') as HTMLDivElement;
const hudTimer = document.getElementById('hud-timer') as HTMLDivElement;
const hudYarn = document.getElementById('hud-yarn') as HTMLDivElement;

const overlay = document.getElementById('overlay') as HTMLDivElement;
const menuCard = document.getElementById('menu-card') as HTMLDivElement;
const pauseCard = document.getElementById('pause-card') as HTMLDivElement;
const winCard = document.getElementById('win-card') as HTMLDivElement;

const menuProgress = document.getElementById('menu-progress') as HTMLDivElement;
const pauseTitle = document.getElementById('pause-title') as HTMLHeadingElement;
const pauseCatSelector = document.getElementById('pause-cat-selector') as HTMLDivElement;

const winBadge = document.getElementById('win-badge') as HTMLDivElement;
const winTitle = document.getElementById('win-title') as HTMLHeadingElement;
const winBadges = document.getElementById('win-badges') as HTMLDivElement;
const winStats = document.getElementById('win-stats') as HTMLParagraphElement;

const catSelector = document.getElementById('cat-selector') as HTMLDivElement;
const levelSelector = document.getElementById('level-selector') as HTMLDivElement;

const btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
const btnCheckpoint = document.getElementById('btn-checkpoint') as HTMLButtonElement;
const btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
const btnPauseCheckpoint = document.getElementById('btn-pause-checkpoint') as HTMLButtonElement;
const btnPauseRestart = document.getElementById('btn-pause-restart') as HTMLButtonElement;
const btnPauseMenu = document.getElementById('btn-pause-menu') as HTMLButtonElement;

const btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
const btnWinReplay = document.getElementById('btn-win-replay') as HTMLButtonElement;
const btnWinMenu = document.getElementById('btn-win-menu') as HTMLButtonElement;

const saveData = loadSaveData();
let selectedCatId = getCatProfile(saveData.lastCatId).id;
let selectedLevelIdx = 0;
let inActiveRun = false;

const game = new Game(canvas, getCatProfile(selectedCatId), {
  onHudUpdate: ({ levelNumber, levelName, catName, yarnCollected, yarnTotal, timeSeconds, carryingLabel }) => {
    hudLevel.textContent = `Stage ${levelNumber}: ${levelName}`;
    hudCat.textContent = `🐱 ${catName}`;
    hudTimer.textContent = formatTime(timeSeconds);
    hudYarn.textContent = `🧶 ${yarnCollected} / ${yarnTotal}`;
    if (carryingLabel) {
      hudCarry.textContent = carryingLabel;
      hudCarry.classList.remove('hidden');
    } else {
      hudCarry.classList.add('hidden');
    }
  },
  onLevelComplete: ({
    levelId,
    levelName,
    catId,
    yarnCollected,
    yarnTotal,
    timeSeconds,
    parTimeSeconds,
    hasNextLevel,
  }) => {
    const { isNewBestTime } = recordLevelCompletion(
      saveData,
      levelId,
      catId,
      yarnCollected,
      timeSeconds
    );
    renderLevelSelector();
    renderProgressBadge();

    const isGrandFinale = !hasNextLevel;
    winBadge.textContent = isGrandFinale ? '👑 GRAND FINALE COMPLETE!' : 'PURR-FECT!';
    winTitle.textContent = isGrandFinale ? 'You Conquered Meowville!' : `${levelName} Complete!`;

    const chips: string[] = [];
    if (yarnCollected === yarnTotal) chips.push('🧶 All Yarn Found!');
    if (timeSeconds <= parTimeSeconds) chips.push(`⚡ Par Time (≤ ${parTimeSeconds}s)`);
    if (isNewBestTime) chips.push('🏆 New Best Time!');
    winBadges.innerHTML = chips.map((c) => `<span class="win-chip">${c}</span>`).join('');

    const totalCleared = LEVELS.filter((l) => saveData.levels[l.id]?.cleared).length;
    const totalYarn = LEVELS.reduce((acc, l) => acc + (saveData.levels[l.id]?.bestYarn ?? 0), 0);
    const maxYarn = LEVELS.reduce((acc, l) => acc + l.yarns.length, 0);

    winStats.textContent = isGrandFinale
      ? `Finished in ${formatTime(timeSeconds)} with ${yarnCollected}/${yarnTotal} yarn! Overall progress: ${totalCleared}/${LEVELS.length} stages · 🧶 ${totalYarn}/${maxYarn}.`
      : `Collected ${yarnCollected} / ${yarnTotal} yarn balls in ${formatTime(timeSeconds)} (Par: ${parTimeSeconds}s).`;

    btnNextLevel.classList.toggle('hidden', !hasNextLevel);
    menuCard.classList.add('hidden');
    pauseCard.classList.add('hidden');
    winCard.classList.remove('hidden');
    overlay.classList.remove('hidden');
  },
});

function renderProgressBadge(): void {
  const totalCleared = LEVELS.filter((l) => saveData.levels[l.id]?.cleared).length;
  const totalYarn = LEVELS.reduce((acc, l) => acc + (saveData.levels[l.id]?.bestYarn ?? 0), 0);
  const maxYarn = LEVELS.reduce((acc, l) => acc + l.yarns.length, 0);
  menuProgress.textContent = `${totalCleared} / ${LEVELS.length} Stages · 🧶 ${totalYarn} / ${maxYarn}`;
}

function buildCatCards(container: HTMLDivElement, onPick: (id: string) => void): void {
  container.innerHTML = '';
  for (const cat of CAT_PROFILES) {
    const btn = document.createElement('button');
    btn.className = `cat-card${cat.id === selectedCatId ? ' selected' : ''}`;
    btn.innerHTML = `
      <div class="cat-header">
        <div class="cat-swatch" style="background: ${cat.swatch}"></div>
        <div>
          <div class="cat-name">${cat.name}</div>
          <div class="cat-breed">${cat.breed}</div>
        </div>
      </div>
      <div class="cat-trait">${cat.traitLabel}</div>
    `;
    btn.addEventListener('click', () => onPick(cat.id));
    container.appendChild(btn);
  }
}

function renderCatSelectors(): void {
  buildCatCards(catSelector, (id) => {
    selectedCatId = id;
    saveData.lastCatId = id;
    saveSaveData(saveData);
    renderCatSelectors();
    game.previewLevel(selectedLevelIdx, getCatProfile(selectedCatId));
  });
  buildCatCards(pauseCatSelector, (id) => {
    selectedCatId = id;
    saveData.lastCatId = id;
    saveSaveData(saveData);
    renderCatSelectors();
    game.switchProfileMidRun(getCatProfile(selectedCatId));
  });
}

function renderLevelSelector(): void {
  levelSelector.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const prog = saveData.levels[lvl.id];
    const bestYarn = prog?.bestYarn ?? 0;
    const yarnPips = '🧶'.repeat(bestYarn) + '○'.repeat(Math.max(0, lvl.yarns.length - bestYarn));
    const timeStr = prog?.bestTime != null ? formatTime(prog.bestTime) : `Par ${lvl.parTimeSeconds}s`;

    const btn = document.createElement('button');
    btn.className = `level-btn${idx === selectedLevelIdx ? ' selected' : ''}${prog?.cleared ? ' cleared' : ''}`;
    btn.innerHTML = `
      <div class="level-top">
        <span class="level-num">Stage ${lvl.number}</span>
        ${prog?.cleared ? '<span class="level-cleared-mark">🐾 Cleared</span>' : ''}
      </div>
      <div class="level-name">${lvl.name}</div>
      <div class="level-meta">
        <span>${yarnPips}</span>
        <span>${timeStr}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      selectedLevelIdx = idx;
      renderLevelSelector();
      game.previewLevel(selectedLevelIdx, getCatProfile(selectedCatId));
    });
    levelSelector.appendChild(btn);
  });
}

function startSelectedLevel(): void {
  inActiveRun = true;
  overlay.classList.add('hidden');
  menuCard.classList.add('hidden');
  pauseCard.classList.add('hidden');
  winCard.classList.add('hidden');
  hud.classList.remove('hidden');
  game.startLevel(selectedLevelIdx, getCatProfile(selectedCatId));
}

function showPause(): void {
  if (!inActiveRun || game.isWon()) return;
  game.setPaused(true);
  const lvl = LEVELS[game.getCurrentLevelIndex()];
  pauseTitle.textContent = `Stage ${lvl.number}: ${lvl.name}`;
  renderCatSelectors();
  menuCard.classList.add('hidden');
  winCard.classList.add('hidden');
  pauseCard.classList.remove('hidden');
  overlay.classList.remove('hidden');
}

function resumeRun(): void {
  if (!inActiveRun || game.isWon()) return;
  overlay.classList.add('hidden');
  pauseCard.classList.add('hidden');
  game.setPaused(false);
}

function showMenu(): void {
  inActiveRun = false;
  game.setPaused(true);
  hud.classList.add('hidden');
  pauseCard.classList.add('hidden');
  winCard.classList.add('hidden');
  menuCard.classList.remove('hidden');
  overlay.classList.remove('hidden');
  renderProgressBadge();
  renderLevelSelector();
  renderCatSelectors();
}

btnPlay.addEventListener('click', startSelectedLevel);
btnCheckpoint.addEventListener('click', () => game.resetToCheckpoint());
btnRestart.addEventListener('click', () => game.restartLevel());
btnPause.addEventListener('click', showPause);

btnResume.addEventListener('click', resumeRun);
btnPauseCheckpoint.addEventListener('click', () => {
  resumeRun();
  game.resetToCheckpoint();
});
btnPauseRestart.addEventListener('click', () => {
  resumeRun();
  game.restartLevel();
});
btnPauseMenu.addEventListener('click', showMenu);

btnWinReplay.addEventListener('click', startSelectedLevel);
btnWinMenu.addEventListener('click', showMenu);
btnNextLevel.addEventListener('click', () => {
  selectedLevelIdx = Math.min(LEVELS.length - 1, game.getCurrentLevelIndex() + 1);
  renderLevelSelector();
  startSelectedLevel();
});

btnMute.addEventListener('click', () => {
  const muted = game.audio.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (!inActiveRun || game.isWon()) return;
    if (game.isPaused()) {
      resumeRun();
    } else {
      showPause();
    }
  } else if (e.code === 'KeyM') {
    const muted = game.audio.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  }
});

renderProgressBadge();
renderCatSelectors();
renderLevelSelector();
game.startLoop();
