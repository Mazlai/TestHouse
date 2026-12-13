document.addEventListener('DOMContentLoaded', function() {
  /*----------| Variables |----------*/

  // Les écrans : un seul est visible à la fois
  const homePage = document.querySelector('.home');
  const modeSelectionPage = document.querySelector('.mode-selection');
  const choosePage = document.querySelector('.token-selection');
  const gamePage = document.querySelector('.all-items');
  const rulesPage = document.querySelector('.rules');
  const themeOptions = document.querySelector('.theme-options');
  const screens = [homePage, modeSelectionPage, choosePage, gamePage, rulesPage, themeOptions];

  const gameElement = document.getElementById('game');
  const playerTurn = document.getElementById('player-turn');
  const victoryMessage = document.getElementById('victory-message');
  const afterWin = document.querySelector('.after-win');

  const playerMessage = document.getElementById('player-message');
  const tokenGrid = document.getElementById('token-grid');
  const startGameButton = document.getElementById('start-game');
  const undoButton = document.getElementById('undoButton');

  const audio = document.getElementById('backgroundMusic');
  const playPauseButton = document.getElementById('playPauseButton');
  const volumeControl = document.getElementById('volumeControl');
  const themeOptionsButtons = document.querySelectorAll('.theme-option');

  let p4 = null; // Partie en cours
  let player1TokenImage = null;
  let player2TokenImage = null;

  /*----------| Fonctions |----------*/

  function showScreen(screen) {
    screens.forEach(item => { item.hidden = item !== screen; });
  }

  // Associe un bouton à une action
  function onClick(id, action) {
    document.getElementById(id).addEventListener('click', action);
  }

  function startGame(player1Image, player2Image) {
    p4 = new P4('#game', player1Image, player2Image);
    clearResult();
    showScreen(gamePage);
  }

  // Efface le résultat de la partie précédente
  function clearResult() {
    afterWin.hidden = true;
    victoryMessage.hidden = true;
    playerTurn.hidden = false;
    gameElement.classList.remove('disabled-div');
  }

  // Crée la grille des jetons à choisir
  function createTokens() {
    tokenGrid.innerHTML = '';

    images.forEach(({ src, son }) => {
      const token = document.createElement('button');
      token.type = 'button';
      token.className = 'token-selector';
      const image = document.createElement('img');
      image.src = src;
      image.alt = src.split('/').pop().replace('.webp', '').replaceAll('_', ' ');
      token.appendChild(image);
      tokenGrid.appendChild(token);

      token.addEventListener('click', function() {
        if (player1TokenImage === null) {
          player1TokenImage = src;
          token.classList.add('selected-player1');
        } else if (player2TokenImage === null && src !== player1TokenImage) {
          player2TokenImage = src;
          token.classList.add('selected-player2');
        } else {
          return;
        }
        new Audio(son).play().catch(() => {});
        updateTokenSelection();
      });
    });
  }

  // Met à jour le message et les boutons selon les jetons déjà choisis
  function updateTokenSelection() {
    if (player1TokenImage === null) {
      playerMessage.textContent = 'Joueur 1, choisissez votre jeton.';
    } else if (player2TokenImage === null) {
      playerMessage.textContent = 'Joueur 2, à vous de choisir.';
    } else {
      playerMessage.textContent = 'Les jetons sont prêts !';
    }
    undoButton.disabled = player1TokenImage === null;
    startGameButton.disabled = player2TokenImage === null;
  }

  // Remet à zéro le choix des jetons
  function resetTokenSelection() {
    document.querySelectorAll('.token-selector').forEach(token => {
      token.classList.remove('selected-player1', 'selected-player2');
    });
    player1TokenImage = null;
    player2TokenImage = null;
    updateTokenSelection();
  }

  // Change de thème et le retient pour la prochaine visite
  function changeTheme(theme) {
    document.body.dataset.theme = theme;
    themeOptionsButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
    });
    localStorage.setItem('currentTheme', theme);
  }

  function updateMusicButton() {
    playPauseButton.textContent = audio.paused ? 'Lancer la musique' : 'Couper la musique';
  }

  /*----------| Événements |----------*/

  // Navigation
  onClick('play', () => showScreen(modeSelectionPage));
  onClick('rules', () => showScreen(rulesPage));
  onClick('theme-btn', () => showScreen(themeOptions));
  onClick('return-to-home-from-mode', () => showScreen(homePage));
  onClick('return-to-home-from-rules', () => showScreen(homePage));
  onClick('return-to-home-from-themes', () => showScreen(homePage));
  onClick('return-to-home-from-token-selection', () => showScreen(homePage));

  // Modes de jeu
  onClick('mode-normal', () => startGame(images[0].src, images[1].src));

  onClick('mode-custom', () => {
    createTokens();
    resetTokenSelection();
    showScreen(choosePage);
  });

  undoButton.addEventListener('click', resetTokenSelection);
  startGameButton.addEventListener('click', () => startGame(player1TokenImage, player2TokenImage));

  // Fin de partie
  onClick('restart', () => {
    p4.createGrid();
    clearResult();
  });

  onClick('return-to-home-from-game', () => {
    p4.resetGame();
    showScreen(homePage);
  });

  // Thèmes
  themeOptionsButtons.forEach(button => {
    button.addEventListener('click', () => changeTheme(button.dataset.theme));
  });
  changeTheme(localStorage.getItem('currentTheme') || 'default');

  // Musique : elle ne se lance que si le joueur le demande
  audio.volume = volumeControl.value;
  audio.addEventListener('play', updateMusicButton);
  audio.addEventListener('pause', updateMusicButton);

  playPauseButton.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  volumeControl.addEventListener('input', () => {
    audio.volume = volumeControl.value;
  });
});
