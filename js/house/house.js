// La maison : déplacements, caméra, interactions et affichage.
// Les dessins viennent de sprites.js, le plan et les meubles de map.js.

const canvas = document.getElementById('world');
const g = canvas.getContext('2d');

const SPEED = 78; // Pixels du monde par seconde
const DIRECTIONS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// Cette page devient le point de retour des jeux (voir js/common/back.js)
sessionStorage.setItem('lieu', 'maison');

/*----------| Joueur |----------*/

const savedPosition = JSON.parse(sessionStorage.getItem('position') || 'null');
let lookIndex = Number(localStorage.getItem('tenue')) % LOOKS.length || 0;

// x, y : position des pieds
const player = {
    ...(savedPosition || ENTRANCE),
    sprites: makeCharacter(LOOKS[lookIndex]),
    walked: 0,
    moving: false
};

/*----------| Grenouille : elle saute au hasard dans la cuisine |----------*/

const frog = { x: 118, y: 284, from: null, to: null, progress: 0, wait: 1.5 };

function updateFrog(dt) {
    if (frog.to) {
        frog.progress = Math.min(1, frog.progress + dt / 0.45);
        frog.x = frog.from.x + (frog.to.x - frog.from.x) * frog.progress;
        frog.y = frog.from.y + (frog.to.y - frog.from.y) * frog.progress;
        if (frog.progress === 1) {
            frog.to = null;
            frog.wait = 1 + Math.random() * 2.5;
        }
        return;
    }

    frog.wait -= dt;
    if (frog.wait > 0) return;

    const angle = Math.random() * Math.PI * 2;
    const target = { x: frog.x + Math.cos(angle) * 26, y: frog.y + Math.sin(angle) * 20 };
    const inKitchen = roomAt(Math.floor(target.x / TILE), Math.floor(target.y / TILE)) === 'cuisine';
    if (inKitchen && !isBlocked(target.x, target.y)) {
        frog.from = { x: frog.x, y: frog.y };
        frog.to = target;
        frog.progress = 0;
    }
}

/*----------| Collisions |----------*/

const SOLIDS = FURNITURE.filter((item) => item.solid).map(({ x, y, solid: [dx, dy, w, h] }) => ({ x: x + dx, y: y + dy, w, h }));

const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// Vrai si des pieds posés en (x, y) touchent un mur ou un meuble
function isBlocked(x, y) {
    const feet = { x: x - 5, y: y - 5, w: 10, h: 6 };
    const onFloor = [feet.x, feet.x + feet.w].every((cornerX) => [feet.y, feet.y + feet.h].every(
        (cornerY) => roomAt(Math.floor(cornerX / TILE), Math.floor(cornerY / TILE))
    ));
    return !onFloor || SOLIDS.some((solid) => overlaps(feet, solid));
}

/*----------| Commandes |----------*/

// Les codes désignent l'emplacement des touches : KeyW/A/S/D valent ZQSD sur un clavier français
const MOVE_KEYS = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right'
};
const ACTION_KEYS = ['KeyE', 'Enter', 'Space'];

const pressed = new Set();
const stick = { x: 0, y: 0 };
let busy = false; // Vrai pendant un dialogue, le terminal ou une sortie

function setBusy(value) {
    busy = value;
    if (value) {
        pressed.clear();
        stick.x = stick.y = 0;
        player.moving = false;
    }
}

window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || terminal.isOpen) return;

    if (dialog.isOpen) {
        dialog.onKey(event);
        return;
    }
    // Un bouton ou un lien sélectionné au clavier garde ses touches habituelles
    if (event.target.closest('a, button') && ACTION_KEYS.includes(event.code)) return;

    if (MOVE_KEYS[event.code]) {
        event.preventDefault();
        if (!busy) pressed.add(MOVE_KEYS[event.code]);
    } else if (ACTION_KEYS.includes(event.code)) {
        event.preventDefault();
        if (!event.repeat) interact();
    }
});

window.addEventListener('keyup', (event) => pressed.delete(MOVE_KEYS[event.code]));
window.addEventListener('blur', () => pressed.clear());

// Joystick tactile
const joystick = document.getElementById('joystick');
const knob = joystick.firstElementChild;

function moveStick(event) {
    const box = joystick.getBoundingClientRect();
    const radius = box.width / 2;
    let x = (event.clientX - box.left - radius) / radius;
    let y = (event.clientY - box.top - radius) / radius;
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    knob.style.transform = `translate(${x * radius * 0.6}px, ${y * radius * 0.6}px)`;
    const active = length > 0.25 && !busy;
    stick.x = active ? x : 0;
    stick.y = active ? y : 0;
}

function releaseStick() {
    stick.x = stick.y = 0;
    knob.style.transform = '';
}

joystick.addEventListener('pointerdown', (event) => {
    joystick.setPointerCapture(event.pointerId);
    moveStick(event);
});
joystick.addEventListener('pointermove', (event) => {
    if (joystick.hasPointerCapture(event.pointerId)) moveStick(event);
});
joystick.addEventListener('pointerup', releaseStick);
joystick.addEventListener('pointercancel', releaseStick);

/*----------| Déplacement |----------*/

function updatePlayer(dt) {
    let dx = stick.x + pressed.has('right') - pressed.has('left');
    let dy = stick.y + pressed.has('down') - pressed.has('up');
    const length = Math.hypot(dx, dy);

    player.moving = length > 0;
    if (!player.moving) {
        player.walked = 0;
        return;
    }

    // Le personnage regarde dans la direction dominante
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx > 0 ? 'right' : 'left';
    else if (Math.abs(dy) > Math.abs(dx)) player.dir = dy > 0 ? 'down' : 'up';

    const distance = SPEED * dt * Math.min(1, length);
    dx = (dx / length) * distance;
    dy = (dy / length) * distance;

    const startX = player.x;
    const startY = player.y;
    if (dx && !isBlocked(player.x + dx, player.y)) player.x += dx;
    if (dy && !isBlocked(player.x, player.y + dy)) player.y += dy;

    // Bloqué par un coin : on glisse vers l'ouverture la plus proche, pratique pour passer les portes
    if (player.x === startX && player.y === startY) {
        for (const side of [-1, 1]) {
            if (dx && !dy && !isBlocked(player.x + dx, player.y + side * 7) && !isBlocked(player.x, player.y + side * distance)) {
                player.y += side * distance;
                break;
            }
            if (dy && !dx && !isBlocked(player.x + side * 7, player.y + dy) && !isBlocked(player.x + side * distance, player.y)) {
                player.x += side * distance;
                break;
            }
        }
    }

    player.walked += distance;

    if (player.y > EXIT.y) goOutside();
}

/*----------| Interactions |----------*/

const prompt = document.getElementById('prompt');
const promptLabel = document.getElementById('prompt-label');
const actionButton = document.getElementById('action-button');
let target = null; // Ce avec quoi le joueur peut interagir

const INTERACTIVE = FURNITURE.filter((item) => item.action).map((item) => {
    const [dx, dy, w, h] = item.zone || item.solid;
    return { action: item.action, label: item.label, area: { x: item.x + dx, y: item.y + dy, w, h } };
});

// Cherche l'objet que le joueur regarde, à portée de main
function findTarget() {
    const [dirX, dirY] = DIRECTIONS[player.dir];
    const hand = { x: player.x - 6 + dirX * 11, y: player.y - 8 + dirY * 11, w: 12, h: 12 };
    const frogTarget = { action: 'frog', label: 'Parler', area: { x: frog.x - 8, y: frog.y - 10, w: 16, h: 14 } };

    return [frogTarget, ...INTERACTIVE].find(({ area }) => overlaps(hand, area)) || null;
}

function updateTarget() {
    const found = busy ? null : findTarget();
    if (found?.action !== target?.action || found?.label !== target?.label) {
        prompt.hidden = !found;
        actionButton.disabled = !found;
        if (found) promptLabel.textContent = found.label;
    }
    target = found;
}

async function interact() {
    if (busy || !target) return;
    setBusy(true);
    const keepBusy = await ACTIONS[target.action]();
    if (!keepBusy) setBusy(false);
}

prompt.addEventListener('click', interact);
actionButton.addEventListener('click', interact);

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Une action qui renvoie true garde le jeu en pause (changement de page)
const ACTIONS = {
    async p4() {
        if (await dialog.ask('Un Puissance 4 attend sur la table. Une partie ?', 'Jouer', 'Plus tard')) return leaveTo('p4.html');
    },
    async whoami() {
        if (await dialog.ask("Des portraits, et certains sont retournés. On joue à Qui est-ce ?", 'Jouer', 'Plus tard')) return leaveTo('whoami.html');
    },
    computer() {
        return new Promise((resolve) => {
            terminal.onClose = () => resolve(false);
            terminal.startCyberSequence();
        });
    },
    microwave: () => dialog.say("L'écran clignote : ↑ ↑ ↓ ↓ ← → ← → … Les deux dernières touches sont effacées. Ça ne marche sûrement que dehors."),
    painting: () => dialog.say('Une photo de la maison. Sur le panneau, on lit « POS REIST ». Drôle de nom de rue.'),
    clock() {
        const now = new Date();
        return dialog.say(`Il est ${now.getHours()} h ${String(now.getMinutes()).padStart(2, '0')}. Le temps passe vite ici.`);
    },
    fire: () => dialog.say('Le feu crépite. Voilà d\'où vient la fumée.'),
    books: () => dialog.say(pick([
        "Un livre de cryptographie. Page cornée : « Le meilleur endroit pour cacher un mot de passe ? Sur un panneau, en pleine rue. »",
        '« Le Puissance 4 en dix leçons ». Leçon 1 : jouer au centre.',
        '« Élever une grenouille en appartement ». Le chapitre « Comment la faire taire » a été arraché.'
    ])),
    fridge: () => dialog.say('Trois yaourts et un croissant. Sur un post-it : « Ne pas toucher, la grenouille compte ».'),
    globe: () => dialog.say(pick(["Il tourne, il tourne… et s'arrête en plein océan.", "Il tourne, il tourne… et s'arrête sur une petite île. Elle flotte."])),
    window: () => dialog.say('Des nuages passent. Non, attendez : c\'est la maison qui bouge.'),
    chest: () => dialog.say("Un coffre à jouets. Vide. Quelqu'un est passé avant vous."),
    frog: () => dialog.say(pick([
        "Croâ. Dehors, tout en bas, l'année n'est pas qu'une année.",
        'Croâ. Change la couleur de la maison, et lis entre les lettres.',
        'Croâ croâ. (Elle a l\'air contente de vous voir.)'
    ])),
    async wardrobe() {
        lookIndex = (lookIndex + 1) % LOOKS.length;
        localStorage.setItem('tenue', lookIndex);
        player.sprites = makeCharacter(LOOKS[lookIndex]);
        player.dir = 'down'; // Pour admirer le résultat
    },
    async bed() {
        fade.classList.add('is-dark');
        await new Promise((resolve) => setTimeout(resolve, 1400));
        fade.classList.remove('is-dark');
        await dialog.say('Une bonne sieste. Vous voilà en pleine forme.');
    }
};

/*----------| Dialogues |----------*/

const dialog = {
    element: document.getElementById('dialog'),
    text: document.getElementById('dialog-text'),
    choices: document.getElementById('dialog-choices'),
    isOpen: false,
    typing: null,

    // Affiche un texte et attend que le joueur le ferme
    say(message) {
        return this.open(message, [{ label: 'Continuer', value: false }]);
    },

    // Pose une question ; renvoie true si le premier choix est retenu
    ask(message, yes, no) {
        return this.open(message, [{ label: yes, value: true }, { label: no, value: false }]);
    },

    open(message, options) {
        return new Promise((resolve) => {
            this.isOpen = true;
            this.element.hidden = false;
            this.choices.replaceChildren(...options.map(({ label, value }, i) => {
                const button = document.createElement('button');
                button.className = i === 0 ? 'px-btn' : 'px-btn px-btn--paper';
                button.textContent = label;
                button.addEventListener('click', () => {
                    this.close();
                    resolve(value);
                });
                return button;
            }));
            this.type(message);
            this.choices.firstElementChild.focus({ preventScroll: true });
        });
    },

    type(message) {
        let length = 0;
        this.message = message;
        this.text.textContent = '';
        this.typing = setInterval(() => {
            length += 1;
            this.text.textContent = message.slice(0, length);
            if (length >= message.length) this.finishTyping();
        }, 22);
    },

    finishTyping() {
        clearInterval(this.typing);
        this.typing = null;
        this.text.textContent = this.message;
    },

    close() {
        this.finishTyping();
        this.isOpen = false;
        this.element.hidden = true;
        document.activeElement?.blur();
    },

    // Action : finit le texte, puis valide. Flèches : change de choix. Échap : dernier choix.
    onKey(event) {
        const buttons = [...this.choices.children];
        if (event.code === 'Escape') {
            buttons.at(-1).click();
        } else if (ACTION_KEYS.includes(event.code)) {
            event.preventDefault();
            if (event.repeat) return;
            if (this.typing) this.finishTyping();
            else (buttons.find((button) => button === document.activeElement) || buttons[0]).click();
        } else if (MOVE_KEYS[event.code]) {
            event.preventDefault();
            const next = (buttons.indexOf(document.activeElement) + 1) % buttons.length;
            buttons[next].focus();
        }
    }
};

const terminal = new CyberEasterEgg();

/*----------| Entrées et sorties |----------*/

const fade = document.getElementById('fade');
let leaving = false;

// Renvoie true : le jeu reste en pause jusqu'au changement de page
function leaveTo(url) {
    if (!leaving) {
        leaving = true;
        setBusy(true);
        fade.classList.add('is-dark');
        setTimeout(() => { window.location.href = url; }, 450);
    }
    return true;
}

const goOutside = () => leaveTo('index.html');

// La position est retenue pour revenir au même endroit après un jeu (l'accueil l'efface)
window.addEventListener('pagehide', () => {
    const { x, y, dir } = player;
    sessionStorage.setItem('position', JSON.stringify({ x, y, dir }));
});

document.getElementById('exit').addEventListener('click', (event) => {
    event.preventDefault();
    goOutside();
});

// Page restaurée par le bouton « Précédent » du navigateur
window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    sessionStorage.setItem('lieu', 'maison');
    leaving = false;
    if (player.y > EXIT.y - 4) Object.assign(player, ENTRANCE);
    fade.classList.remove('is-dark');
    setBusy(false);
});

/*----------| Nom de la pièce |----------*/

const roomName = document.getElementById('room-name');
let currentRoom = null;

function updateRoomName() {
    const room = roomAt(Math.floor(player.x / TILE), Math.floor((player.y - 2) / TILE));
    if (!room || room === currentRoom) return;
    currentRoom = room;
    roomName.textContent = ROOMS[room].name;
    roomName.classList.remove('is-visible');
    void roomName.offsetWidth; // Relance l'animation
    roomName.classList.add('is-visible');
}

/*----------| Affichage |----------*/

const camera = { x: 0, y: 0, zoom: 1, width: 0, height: 0 };

// Sur écran tactile, la vue descend plus bas pour garder le personnage au-dessus des commandes
const touchScreen = window.matchMedia('(pointer: coarse)');
const TOUCH_MARGIN = 60;

function resize() {
    const { innerWidth: w, innerHeight: h } = window;
    // Assez grand pour remplir l'écran, sans jamais trop dézoomer
    const ideal = Math.max(w / BACKGROUND.width, h / BACKGROUND.height, Math.min(w / 170, h / 190));
    camera.zoom = Math.max(2, Math.floor(ideal * 2) / 2);
    camera.width = canvas.width = Math.ceil(w / camera.zoom);
    camera.height = canvas.height = Math.ceil(h / camera.zoom);
    canvas.style.width = `${canvas.width * camera.zoom}px`;
    canvas.style.height = `${canvas.height * camera.zoom}px`;
    g.imageSmoothingEnabled = false;
}

// Suit le joueur sans sortir du plan ; centre le plan s'il est plus petit que l'écran
function updateCamera() {
    const follow = (position, viewSize, mapSize) => (viewSize >= mapSize
        ? (mapSize - viewSize) / 2
        : Math.min(Math.max(position - viewSize / 2, 0), mapSize - viewSize));
    camera.x = Math.round(follow(player.x, camera.width, BACKGROUND.width));
    camera.y = Math.round(follow(player.y - 10, camera.height, BACKGROUND.height + (touchScreen.matches ? TOUCH_MARGIN : 0)));
}

function fillRect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
}

// Détails animés, dessinés par-dessus certains meubles
const ANIMATIONS = {
    fireplace(x, y, time) {
        g.drawImage(FLAMES[Math.floor(time * 7) % FLAMES.length], x + 17, y + 25);
    },
    computerDesk(x, y, time) {
        for (let line = 0; line < 4; line++) {
            const width = 3 + ((line * 5 + Math.floor(time * 3)) % 11);
            fillRect(x + 15, y + 5 + line * 3, width, 1, '#00ff88');
        }
        if (time % 1 < 0.5) fillRect(x + 27, y + 13, 2, 1, '#baffdc');
    },
    microwave(x, y, time) {
        if (time % 1 < 0.6) fillRect(x + 16, y + 4, 3, 1, '#00ff88');
    },
    clock(x, y, time) {
        const now = new Date();
        const hand = (turns, length) => {
            for (let i = 0; i <= length; i++) {
                fillRect(Math.round(x + 7.5 + Math.sin(turns * Math.PI * 2) * i), Math.round(y + 11.5 - Math.cos(turns * Math.PI * 2) * i), 1, 1, C.ink);
            }
        };
        hand((now.getHours() % 12 + now.getMinutes() / 60) / 12, 2);
        hand(now.getMinutes() / 60, 4);
        const swing = Math.round(Math.sin(time * Math.PI) * 2);
        fillRect(x + 7 + Math.sign(swing), y + 23, 1, 10, C.gold);
        fillRect(x + 6 + swing, y + 33, 3, 3, C.gold);
    }
};

const FLAT_ITEMS = FURNITURE.filter((item) => item.flat);
const STANDING_ITEMS = FURNITURE.filter((item) => !item.flat).map((item) => ({
    ...item,
    baseline: item.baseline || item.y + item.solid[1] + item.solid[3]
}));

function drawItem(item, time) {
    g.drawImage(SPRITES[item.sprite], item.x, item.y);
    ANIMATIONS[item.sprite]?.(item.x, item.y, time);
}

function drawPlayer() {
    const [idle, stepA, stepB] = player.sprites[player.dir];
    const image = player.moving ? [stepA, idle, stepB, idle][Math.floor(player.walked / 9) % 4] : idle;
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    fillRect(x - 6, y - 1, 12, 3, 'rgba(28, 20, 32, 0.3)');
    g.drawImage(image, x - 8, y - 21 - (player.moving && image !== idle ? 1 : 0));
}

function drawFrog() {
    const height = frog.to ? Math.sin(frog.progress * Math.PI) * 12 : 0;
    const x = Math.round(frog.x);
    const y = Math.round(frog.y);
    fillRect(x - 5, y - 1, 10, 2, 'rgba(28, 20, 32, 0.3)');
    g.drawImage(FROG[frog.to ? 1 : 0], x - 7, Math.round(y - 11 - height));
}

function draw(time) {
    fillRect(0, 0, camera.width, camera.height, WALL_TOP);
    g.save();
    g.translate(-camera.x, -camera.y);

    g.drawImage(BACKGROUND, 0, 0);
    FLAT_ITEMS.forEach((item) => drawItem(item, time));

    // Du plus loin au plus proche, pour passer derrière et devant les meubles
    [
        ...STANDING_ITEMS.map((item) => ({ y: item.baseline, draw: () => drawItem(item, time) })),
        { y: player.y, draw: drawPlayer },
        { y: frog.y, draw: drawFrog }
    ].sort((a, b) => a.y - b.y).forEach((entity) => entity.draw());

    // Lueur du feu
    const radius = 74 + Math.floor(time * 7) % 3 * 3;
    const glow = g.createRadialGradient(378, 198, 4, 378, 198, radius);
    glow.addColorStop(0, 'rgba(255, 150, 50, 0.38)');
    glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
    g.globalCompositeOperation = 'lighter';
    fillRect(378 - radius, 198 - radius, radius * 2, radius * 2, glow);

    g.restore();

    // L'invite suit la tête du personnage
    if (target) {
        const x = (player.x - camera.x) * camera.zoom;
        const y = (player.y - camera.y - 26) * camera.zoom;
        prompt.style.transform = `translate(-50%, -100%) translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
}

/*----------| Boucle de jeu |----------*/

let lastTime = performance.now();

function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!busy) updatePlayer(dt);
    updateFrog(dt);
    updateRoomName();
    updateTarget();
    updateCamera();
    draw(now / 1000);

    requestAnimationFrame(loop);
}

setupMusic(document.getElementById('backgroundMainMusic'), document.getElementById('sound-button'), 0.1);
window.addEventListener('resize', resize);
resize();
requestAnimationFrame(loop);
