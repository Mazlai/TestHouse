class P4 {
  constructor(selector, player1Image, player2Image) {
    this.col = 7;
    this.row = 6;
    this.selector = selector;
    this.player1Image = player1Image;
    this.player2Image = player2Image;
    this.player = 'un';

    this.createGrid();
    this.addEventListeners();
    this.updatePlayerTurn();
  }

  // Crée la grille Puissance 4
  createGrid() {
    const board = document.querySelector(this.selector);
    board.innerHTML = '';

    // Adresses complètes : elles restent valables depuis la feuille de style
    const asUrl = path => `url("${new URL(path, document.baseURI).href}")`;
    board.style.setProperty('--player1-image', asUrl(this.player1Image));
    board.style.setProperty('--player2-image', asUrl(this.player2Image));

    for (let row = 0; row < this.row; row++) {
      const newRow = document.createElement('div');
      newRow.classList.add('row');
      for (let col = 0; col < this.col; col++) {
        const newCol = document.createElement('div');
        newCol.classList.add('col', 'empty');
        newCol.dataset.col = col;
        newCol.dataset.row = row;
        newCol.style.setProperty('--drop', row + 1); // Hauteur de chute du jeton

        const token = document.createElement('span');
        token.className = 'token';
        newCol.appendChild(token);

        newRow.appendChild(newCol);
      }
      board.appendChild(newRow);
    }
  }

  // Met à jour le joueur actuel
  updatePlayerTurn() {
    const isFirst = this.player === 'un';
    const token = document.createElement('img');
    token.src = isFirst ? this.player1Image : this.player2Image;
    token.alt = '';
    document.getElementById('player-turn').replaceChildren(token, `Au tour du joueur ${isFirst ? 1 : 2}`);
  }

  // Vérifie s'il reste des cases vides
  checkIfEmptyColumnsExist() {
    return document.querySelector(`${this.selector} .col.empty`) !== null;
  }

  // Première case libre d'une colonne, en partant du bas
  lastEmptyCell(col) {
    const cells = [...document.querySelectorAll(`${this.selector} .col[data-col="${col}"]`)];
    return cells.reverse().find(cell => cell.classList.contains('empty')) || null;
  }

  // Écoute les événements
  addEventListeners() {
    const board = document.querySelector(this.selector);

    // Affiche le jeton du joueur actuel lorsqu'il passe la souris sur la colonne
    this.handleMouseEnter = (event) => {
      const colElement = event.target.closest('.col');
      const cell = colElement && this.lastEmptyCell(colElement.dataset.col);
      if (cell) cell.classList.add(`p${this.player}`);
    };

    // Supprime l'aperçu lorsqu'il quitte la colonne
    this.handleMouseLeave = () => {
      document.querySelectorAll('.col.pun, .col.pdeux').forEach(cell => {
        cell.classList.remove('pun', 'pdeux');
      });
    };

    // Place le jeton du joueur actuel lorsqu'il clique sur la colonne
    this.handleEvent = (event) => {
      const colElement = event.target.closest('.col');
      const cell = colElement && this.lastEmptyCell(colElement.dataset.col);
      if (!cell) return;

      cell.classList.remove('empty', 'pun', 'pdeux');
      cell.classList.add(this.player);
      cell.dataset.player = this.player;

      const winner = this.player;
      const line = this.checkWin(parseInt(cell.dataset.row), parseInt(cell.dataset.col));

      this.player = (this.player === 'un') ? 'deux' : 'un';
      this.updatePlayerTurn();

      if (line) {
        // Il y a un gagnant
        line.forEach(winCell => winCell.classList.add('win'));
        confetti();

        // Retrouve le jeton du gagnant par le chemin de son image pour jouer son son de victoire
        const winnerImage = winner === 'un' ? this.player1Image : this.player2Image;
        const winningToken = images.find(img => img.src === winnerImage);
        if (winningToken && winningToken.victoire) {
          new Audio(winningToken.victoire).play().catch(() => {});
        }

        this.endGame(`Le joueur ${winner === 'un' ? 1 : 2} a gagné !`);
      } else if (!this.checkIfEmptyColumnsExist()) {
        // Il n'y a plus de cases vides, c'est une égalité
        this.endGame('Égalité !');
      }
    };

    board.addEventListener('mouseenter', this.handleMouseEnter, true);
    board.addEventListener('mouseleave', this.handleMouseLeave, true);
    board.addEventListener('click', this.handleEvent);
  }

  // Affiche le résultat et bloque la grille
  endGame(message) {
    const victoryMessage = document.getElementById('victory-message');
    victoryMessage.textContent = message;
    victoryMessage.hidden = false;
    document.getElementById('player-turn').hidden = true;
    document.getElementById('game').classList.add('disabled-div');
    document.querySelector('.after-win').hidden = false;
  }

  // Fonction pour supprimer les écouteurs d'événements
  removeEventListeners() {
    const board = document.querySelector(this.selector);
    board.removeEventListener('click', this.handleEvent);
    board.removeEventListener('mouseenter', this.handleMouseEnter, true);
    board.removeEventListener('mouseleave', this.handleMouseLeave, true);
  }

  // Fonction pour réinitialiser la grille et les écouteurs d'événements
  resetGame() {
    this.removeEventListeners();
    this.createGrid();
  }

  // Renvoie les cases alignées si le dernier jeton posé fait gagner, sinon null
  checkWin(row, col) {
    const getCell = (i, j) => document.querySelector(`${this.selector} .col[data-row="${i}"][data-col="${j}"]`);

    // Cases du joueur qui se suivent dans une direction
    const follow = (di, dj) => {
      const cells = [];
      let cell = getCell(row + di, col + dj);
      while (cell && cell.dataset.player === this.player) {
        cells.push(cell);
        cell = getCell(row + di * (cells.length + 1), col + dj * (cells.length + 1));
      }
      return cells;
    };

    // Verticale, horizontale et les deux diagonales
    for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const line = [getCell(row, col), ...follow(di, dj), ...follow(-di, -dj)];
      if (line.length >= 4) return line;
    }
    return null;
  }
}
