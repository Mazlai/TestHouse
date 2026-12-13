// Mini-jeu « Connectez le réseau » : rejoindre la cible sans toucher d'obstacle
const GRID_SIZE = 20;
const OBSTACLE_COUNT = 60;
const START = { x: 0, y: 0 };
const TARGET = { x: GRID_SIZE - 1, y: GRID_SIZE - 1 };

const DIRECTIONS = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0]
};

const statusElement = document.getElementById('status');
const gameGrid = document.getElementById('game-grid');
const playButton = document.getElementById('play-button');
const touchPad = document.getElementById('touch-pad');

let playing = false;
let player = { ...START };
let obstacles = new Set();

const keyOf = (x, y) => `${x},${y}`;
const isInside = (x, y) => x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
const getCell = (x, y) => gameGrid.children[y * GRID_SIZE + x];

// Messages d'accueil, puis le bouton pour jouer
async function showIntro() {
    const messages = [
        'Initialisation du protocole...',
        'Vérification des systèmes en cours...',
        'Accès sécurisé confirmé.',
        'Bienvenue, utilisateur anonyme.'
    ];
    for (const message of messages) {
        statusElement.textContent = message;
        await new Promise((resolve) => setTimeout(resolve, 1100));
    }
    playButton.hidden = false;
    playButton.focus();
}

// Vérifie qu'un chemin relie le départ à la cible
function hasPath(blocked) {
    const queue = [START];
    const seen = new Set([keyOf(START.x, START.y)]);
    while (queue.length) {
        const { x, y } = queue.shift();
        if (x === TARGET.x && y === TARGET.y) return true;
        for (const [dx, dy] of Object.values(DIRECTIONS)) {
            const key = keyOf(x + dx, y + dy);
            if (isInside(x + dx, y + dy) && !blocked.has(key) && !seen.has(key)) {
                seen.add(key);
                queue.push({ x: x + dx, y: y + dy });
            }
        }
    }
    return false;
}

function generateObstacles() {
    const reserved = [keyOf(START.x, START.y), keyOf(TARGET.x, TARGET.y)];
    do {
        obstacles = new Set();
        while (obstacles.size < OBSTACLE_COUNT) {
            const key = keyOf(Math.floor(Math.random() * GRID_SIZE), Math.floor(Math.random() * GRID_SIZE));
            if (!reserved.includes(key)) obstacles.add(key);
        }
    } while (!hasPath(obstacles));
}

function startMission() {
    generateObstacles();
    player = { ...START };

    gameGrid.replaceChildren(...Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
        const cell = document.createElement('div');
        cell.className = 'cell';
        if (obstacles.has(keyOf(i % GRID_SIZE, Math.floor(i / GRID_SIZE)))) cell.classList.add('obstacle');
        return cell;
    }));
    getCell(START.x, START.y).classList.add('player');
    getCell(TARGET.x, TARGET.y).classList.add('target');

    playButton.hidden = true;
    gameGrid.hidden = false;
    touchPad.hidden = false;
    statusElement.textContent = "Connectez le réseau : tracez un chemin jusqu'à la cible !";
    playing = true;
}

function endMission(message, buttonText) {
    playing = false;
    statusElement.textContent = message;
    playButton.textContent = buttonText;
    playButton.hidden = false;
    playButton.focus();
}

function move([dx, dy]) {
    const x = player.x + dx;
    const y = player.y + dy;
    if (!playing || !isInside(x, y)) return;

    if (obstacles.has(keyOf(x, y))) {
        getCell(x, y).classList.add('crash');
        endMission('🚨 Collision ! Connexion perdue.', 'Recommencer la mission');
        return;
    }

    getCell(player.x, player.y).classList.replace('player', 'traced');
    player = { x, y };
    getCell(x, y).classList.add('player');

    if (x === TARGET.x && y === TARGET.y) {
        endMission('🎉 Réseau connecté ! Mission accomplie !', 'Rejouer');
    }
}

document.addEventListener('keydown', (event) => {
    if (!playing || !DIRECTIONS[event.key]) return;
    event.preventDefault();
    move(DIRECTIONS[event.key]);
});

touchPad.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) move(DIRECTIONS[button.dataset.key]);
});

playButton.addEventListener('click', startMission);

showIntro();
