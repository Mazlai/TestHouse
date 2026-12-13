// Variables du jeu
let pickedCards = { 1: null, 2: null }; // Personnage secret de chaque joueur
let playerBoards = { 1: new Set(), 2: new Set() }; // Personnages éliminés par chaque joueur
let currentPlayer = 1;

// Cache des éléments DOM fréquemment utilisés
const domElements = {
    menu: document.getElementById('menu'),
    rules: document.getElementById('rulesContainer'),
    game: document.getElementById('gameContainer'),
    currentPlayer: document.getElementById('currentPlayer'),
    gameBoard: document.getElementById('gameBoard'),
    boardContainer: document.getElementById('boardContainer'),
    switchButton: document.getElementById('switchButton'),
    guessButton: document.getElementById('guessButton'),
    cardDialog: document.getElementById('cardDialog'),
    secretCard: document.getElementById('secretCard'),
    endDialog: document.getElementById('endDialog')
};

// Éléments propres à la pioche de chaque joueur
const pickElements = {
    1: { section: document.getElementById('player1'), cards: document.getElementById('characterCards'), name: document.getElementById('selectedCharacter1'), validate: document.getElementById('validateButton') },
    2: { section: document.getElementById('player2'), cards: document.getElementById('characterCards2'), name: document.getElementById('selectedCharacter2'), validate: document.getElementById('validateButton2') }
};

// Fonction pour mélanger un tableau
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Fonction pour créer une carte (dos d'un côté, portrait de l'autre)
function createCard(character, className) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = className;
    card.dataset.name = character.name;
    card.innerHTML = `
        <span class="card-inner">
            <span class="card-front"></span>
            <span class="card-back"><img src="${character.path}" alt=""></span>
        </span>
    `;
    return card;
}

/************************| Pioche |************************/

// Fonction pour afficher les cartes à piocher, face cachée
function displayPickCards(player) {
    const { cards, name, validate } = pickElements[player];

    cards.replaceChildren(...shuffleArray(characters).map((character) => {
        const card = createCard(character, 'card');
        card.setAttribute('aria-label', 'Carte face cachée');

        card.addEventListener('click', () => {
            if (pickedCards[player]) return;

            pickedCards[player] = character;
            card.classList.add('revealed');
            card.setAttribute('aria-label', character.name);
            cards.querySelectorAll('.card:not(.revealed)').forEach((other) => other.classList.add('hidden'));
            name.textContent = character.name;
            validate.hidden = false;
        });
        return card;
    }));
}

/************************| Plateau |************************/

// Fonction pour créer le plateau, toutes cartes visibles
function createBoard() {
    domElements.boardContainer.replaceChildren(...characters.map((character) => {
        const card = createCard(character, 'card-to-find');
        const label = document.createElement('span');
        label.className = 'card-name';
        label.textContent = character.name;
        card.querySelector('.card-back').appendChild(label);

        card.addEventListener('click', () => {
            const eliminated = playerBoards[currentPlayer];
            if (!eliminated.delete(character.name)) eliminated.add(character.name);
            updateBoard();
        });
        return card;
    }));
}

// Fonction pour afficher le plateau du joueur dont c'est le tour
function updateBoard() {
    const eliminated = playerBoards[currentPlayer];
    domElements.currentPlayer.textContent = `Tour du joueur ${currentPlayer}`;

    domElements.boardContainer.querySelectorAll('.card-to-find').forEach((card) => {
        const isSecret = eliminated.has(card.dataset.name);
        card.classList.toggle('secret', isSecret);
        card.setAttribute('aria-pressed', String(isSecret));
    });

    // On ne peut deviner que s'il reste un seul personnage
    domElements.guessButton.hidden = characters.length - eliminated.size !== 1;
}

// Fonction pour montrer sa carte secrète au joueur, d'abord face cachée
function openSecretCard() {
    const character = pickedCards[currentPlayer];
    domElements.secretCard.classList.remove('revealed');
    document.getElementById('cardDialogTitle').textContent = `Joueur ${currentPlayer}, retournez votre carte`;
    document.getElementById('secretImage').src = character.path;
    document.getElementById('secretName').textContent = character.name;
    domElements.cardDialog.showModal();
}

// Fonction pour tenter la devinette avec le dernier personnage restant
function guess() {
    const opponent = currentPlayer === 1 ? 2 : 1;
    const guessed = characters.find((character) => !playerBoards[currentPlayer].has(character.name));
    const correct = pickedCards[opponent];

    if (guessed.name === correct.name) {
        confetti();
        endGame(`Le joueur ${currentPlayer} gagne !`, `C'était bien ${correct.name}.`);
    } else {
        endGame(`Raté ! Le joueur ${opponent} gagne.`, `Ce n'était pas ${guessed.name}, mais ${correct.name}.`);
    }
}

// Fonction pour afficher le résultat de la partie
function endGame(title, text) {
    document.getElementById('endTitle').textContent = title;
    document.getElementById('endText').textContent = text;
    domElements.endDialog.showModal();
}

// Fonction pour démarrer (ou redémarrer) une partie
function startGame() {
    pickedCards = { 1: null, 2: null };
    playerBoards = { 1: new Set(), 2: new Set() };
    currentPlayer = 1;

    [1, 2].forEach((player) => {
        displayPickCards(player);
        pickElements[player].name.textContent = '';
        pickElements[player].validate.hidden = true;
        pickElements[player].section.hidden = player !== 1;
    });

    domElements.menu.hidden = true;
    domElements.gameBoard.hidden = true;
    domElements.game.hidden = false;
}

/************************| Écouteurs d'événements |************************/

document.getElementById('playButton').addEventListener('click', startGame);

document.getElementById('rulesButton').addEventListener('click', () => {
    domElements.rules.hidden = false;
    domElements.menu.hidden = true;
});

document.getElementById('backToMenu').addEventListener('click', () => {
    domElements.rules.hidden = true;
    domElements.menu.hidden = false;
});

// Le joueur 1 a pioché : au joueur 2
pickElements[1].validate.addEventListener('click', () => {
    pickElements[1].section.hidden = true;
    pickElements[2].section.hidden = false;
});

// Le joueur 2 a pioché : la partie commence
pickElements[2].validate.addEventListener('click', () => {
    pickElements[2].section.hidden = true;
    createBoard();
    updateBoard();
    domElements.gameBoard.hidden = false;
});

// Fin du tour : possible même sans avoir éliminé de carte
domElements.switchButton.addEventListener('click', (event) => {
    // Un double-clic ne doit pas faire passer deux tours
    if (event.detail > 1) return;

    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updateBoard();
});

domElements.guessButton.addEventListener('click', guess);
document.getElementById('revealCardButton').addEventListener('click', openSecretCard);
domElements.secretCard.addEventListener('click', () => domElements.secretCard.classList.toggle('revealed'));

// À la fermeture, on retire le personnage : il ne doit pas réapparaître au tour suivant
domElements.cardDialog.addEventListener('close', () => domElements.secretCard.classList.remove('revealed'));

// Fin de partie : on ne ferme la fenêtre qu'en choisissant quoi faire
domElements.endDialog.addEventListener('cancel', (event) => event.preventDefault());
document.getElementById('replayButton').addEventListener('click', () => {
    domElements.endDialog.close();
    startGame();
});
