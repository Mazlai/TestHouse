// Plan de la maison. Les pièces sont données en cases de 16 px, les meubles en pixels.
const TILE = 16;
const MAP_WIDTH = 30;
const MAP_HEIGHT = 20;

// colors : sol (base, sombre, clair). wall : papier peint (base, rayure).
const ROOMS = {
    bureau: { name: 'Le bureau', x: 1, y: 3, w: 8, h: 6, floor: 'carpet', colors: ['#3f7560', '#356652', '#4b8670'], wall: ['#46527e', '#3d4870'] },
    galerie: { name: 'La galerie', x: 10, y: 3, w: 9, h: 6, floor: 'wood', colors: ['#a8663a', '#8a4f2c', '#b9754a'], wall: ['#7a3a26', '#6b3020'] },
    chambre: { name: 'La chambre', x: 20, y: 3, w: 9, h: 6, floor: 'carpet', colors: ['#5f86ad', '#54799e', '#6f97bf'], wall: ['#e0a9a0', '#d79b92'] },
    cuisine: { name: 'La cuisine', x: 1, y: 12, w: 8, h: 7, floor: 'tiles', colors: ['#efe6cb', '#a9cfc2', '#d9cfae'], wall: ['#8cc7be', '#7fbab1'] },
    salon: { name: 'Le salon', x: 10, y: 12, w: 19, h: 7, floor: 'wood', colors: ['#bf7d48', '#9c5d33', '#cf9058'], wall: ['#7dbb7c', '#70ad71'] }
};

// Ouvertures entre les pièces, rattachées au sol d'une pièce voisine
const PASSAGES = [
    { room: 'galerie', x: 9, y: 6, w: 1, h: 2 },
    { room: 'galerie', x: 19, y: 6, w: 1, h: 2 },
    { room: 'salon', x: 13, y: 9, w: 2, h: 3 },
    { room: 'salon', x: 9, y: 14, w: 1, h: 2 },
    { room: 'salon', x: 14, y: 19, w: 2, h: 1 }
];

const EXIT = { x: 224, y: 306, w: 32, h: 14 };
const ENTRANCE = { x: 240, y: 286, dir: 'up' };

// Chaque case contient l'identifiant de sa pièce, ou null pour un mur
const GRID = Array.from({ length: MAP_HEIGHT }, () => Array(MAP_WIDTH).fill(null));
[...Object.entries(ROOMS).map(([room, area]) => ({ ...area, room })), ...PASSAGES].forEach(({ room, x, y, w, h }) => {
    for (let j = y; j < y + h; j++) {
        for (let i = x; i < x + w; i++) GRID[j][i] = room;
    }
});

function roomAt(tileX, tileY) {
    return GRID[tileY] && GRID[tileY][tileX] ? GRID[tileY][tileX] : null;
}

// Un mur montre sa façade sur ses deux dernières cases quand il y a du sol en dessous
function wallFaceRoom(tileX, tileY) {
    if (roomAt(tileX, tileY)) return null;
    return roomAt(tileX, tileY + 1) || roomAt(tileX, tileY + 2);
}

/*
 * Meubles. x, y : coin du dessin, en pixels.
 * solid : [décalage x, décalage y, largeur, hauteur] de la zone qui bloque le passage.
 * flat : posé au mur, toujours derrière les personnages.
 * action : clé de ACTIONS (dans house.js), label : texte de l'invite, zone : partie à toucher si le meuble n'est pas solide.
 */
const FURNITURE = [
    // Salon
    { sprite: 'housePainting', x: 266, y: 162, flat: true, action: 'painting', label: 'Regarder', zone: [0, 14, 30, 16] },
    { sprite: 'gameTable', x: 258, y: 208, solid: [1, 22, 46, 20], action: 'p4', label: 'Puissance 4' },
    { sprite: 'stool', x: 243, y: 236, solid: [1, 6, 12, 8] },
    { sprite: 'stool', x: 307, y: 236, solid: [1, 6, 12, 8] },
    { sprite: 'clock', x: 330, y: 158, solid: [0, 30, 16, 16], action: 'clock', label: "Lire l'heure" },
    { sprite: 'fireplace', x: 352, y: 152, solid: [0, 24, 52, 26], action: 'fire', label: 'Se réchauffer' },
    { sprite: 'bookshelf', x: 412, y: 158, solid: [0, 30, 34, 14], action: 'books', label: 'Fouiller' },
    { sprite: 'sofa', x: 354, y: 250, solid: [0, 6, 48, 19] },
    { sprite: 'lamp', x: 334, y: 238, solid: [3, 34, 10, 6] },
    { sprite: 'plant', x: 446, y: 178, solid: [3, 18, 12, 10] },
    { sprite: 'plant', x: 446, y: 274, solid: [3, 18, 12, 10] },
    { sprite: 'coatRack', x: 168, y: 170, solid: [3, 30, 12, 8] },
    { sprite: 'plant', x: 162, y: 274, solid: [3, 18, 12, 10] },

    // Cuisine
    { sprite: 'shelf', x: 24, y: 162, flat: true },
    { sprite: 'counter', x: 16, y: 178, solid: [0, 0, 98, 28] },
    { sprite: 'microwave', x: 86, y: 171, baseline: 208, action: 'microwave', label: 'Micro-ondes', zone: [0, 20, 22, 16] },
    { sprite: 'fridge', x: 116, y: 162, solid: [0, 30, 20, 16], action: 'fridge', label: 'Ouvrir' },
    { sprite: 'kitchenTable', x: 50, y: 238, solid: [1, 8, 42, 23] },
    { sprite: 'chair', x: 34, y: 246, solid: [1, 10, 12, 9] },
    { sprite: 'chair', x: 96, y: 246, solid: [1, 10, 12, 9] },

    // Bureau
    { sprite: 'bookshelf', x: 18, y: 16, solid: [0, 30, 34, 14], action: 'books', label: 'Fouiller' },
    { sprite: 'bookshelf', x: 53, y: 16, solid: [0, 30, 34, 14], action: 'books', label: 'Fouiller' },
    { sprite: 'computerDesk', x: 94, y: 22, solid: [0, 24, 46, 18], action: 'computer', label: 'Allumer le PC' },
    { sprite: 'armchair', x: 22, y: 92, solid: [0, 12, 26, 14] },
    { sprite: 'globe', x: 24, y: 64, solid: [2, 18, 12, 8], action: 'globe', label: 'Faire tourner' },
    { sprite: 'plant', x: 110, y: 115, solid: [3, 18, 12, 10] },

    // Galerie
    { sprite: 'portraits', x: 163, y: 22, flat: true, action: 'whoami', label: 'Qui est-ce ?', zone: [0, 10, 138, 16] },
    { sprite: 'bench', x: 210, y: 92, solid: [0, 4, 44, 12] },
    { sprite: 'plant', x: 162, y: 115, solid: [3, 18, 12, 10] },
    { sprite: 'plant', x: 284, y: 115, solid: [3, 18, 12, 10] },

    // Chambre
    { sprite: 'wardrobe', x: 326, y: 14, solid: [0, 32, 36, 16], action: 'wardrobe', label: 'Changer de tenue' },
    { sprite: 'window', x: 370, y: 18, flat: true, action: 'window', label: 'Regarder dehors', zone: [0, 12, 34, 18] },
    { sprite: 'nightstand', x: 408, y: 28, solid: [1, 18, 16, 16] },
    { sprite: 'bed', x: 427, y: 34, solid: [0, 12, 36, 44], action: 'bed', label: 'Faire la sieste' },
    { sprite: 'chest', x: 432, y: 116, solid: [0, 8, 28, 14], action: 'chest', label: 'Ouvrir' }
];

/*----------| Décor fixe (sols, murs, tapis), dessiné une seule fois |----------*/

const WALL_TOP = '#33222e';
const WALL_EDGE = '#6d4a4f';
const SHADOW = 'rgba(28, 20, 32, 0.25)';

function drawFloorTile(rect, room, px, py, tileX, tileY) {
    const { floor, colors: [base, dark, light] } = ROOMS[room];
    rect(px, py, TILE, TILE, base);

    if (floor === 'wood') {
        for (let i = 0; i < 2; i++) {
            const y = py + i * 8;
            const row = tileY * 2 + i;
            rect(px, y + 7, TILE, 1, dark);
            if ((tileX + row * 2) % 3 === 0) rect(px + ((row * 5) % 12) + 2, y, 1, 7, dark);
            if ((tileX * 7 + row * 3) % 5 === 0) rect(px + 3, y + 2, 7, 1, light);
        }
    } else if (floor === 'tiles') {
        rect(px, py, 8, 8, dark);
        rect(px + 8, py + 8, 8, 8, dark);
    } else {
        for (let y = 1; y < TILE; y += 4) {
            for (let x = y % 8 === 1 ? 1 : 3; x < TILE; x += 4) rect(px + x, py + y, 1, 1, (x + y) % 3 ? dark : light);
        }
    }
}

function drawWallFace(rect, room, px, py, isBottom) {
    const [base, stripe] = ROOMS[room].wall;
    rect(px, py, TILE, TILE, base);
    rect(px + 8, py, 8, TILE, stripe);
    if (room === 'cuisine') for (let y = 3; y < TILE; y += 6) rect(px, py + y, TILE, 1, '#a9dbd2');
    if (room === 'galerie') for (let y = 5; y < TILE; y += 8) rect(px, py + y, TILE, 1, '#4a2019');
    if (isBottom) {
        // Plinthe
        rect(px, py + 11, TILE, 5, C.ink);
        rect(px, py + 12, TILE, 3, C.paper);
    } else {
        rect(px, py, TILE, 3, SHADOW);
    }
}

// Dessus d'un mur, avec un liseré clair au bord des pièces
function drawWallTop(rect, px, py, tileX, tileY) {
    const isTop = (x, y) => !roomAt(x, y) && !wallFaceRoom(x, y);
    rect(px, py, TILE, TILE, WALL_TOP);
    if (!isTop(tileX, tileY + 1)) rect(px, py + 13, TILE, 3, WALL_EDGE);
    if (!isTop(tileX, tileY - 1)) rect(px, py, TILE, 3, WALL_EDGE);
    if (!isTop(tileX - 1, tileY)) rect(px, py, 3, TILE, WALL_EDGE);
    if (!isTop(tileX + 1, tileY)) rect(px + 13, py, 3, TILE, WALL_EDGE);
}

function drawRug(rect, x, y, w, h, base, border, accent) {
    rect(x, y, w, h, C.ink);
    rect(x + 1, y + 1, w - 2, h - 2, border);
    rect(x + 4, y + 4, w - 8, h - 8, base);
    for (let i = x + 8; i < x + w - 8; i += 6) {
        rect(i, y + 2, 2, 1, accent);
        rect(i, y + h - 3, 2, 1, accent);
    }
    rect(x + 7, y + 7, w - 14, 1, accent);
    rect(x + 7, y + h - 8, w - 14, 1, accent);
}

const BACKGROUND = makeSprite(MAP_WIDTH * TILE, MAP_HEIGHT * TILE, (rect, box, g) => {
    for (let tileY = 0; tileY < MAP_HEIGHT; tileY++) {
        for (let tileX = 0; tileX < MAP_WIDTH; tileX++) {
            const px = tileX * TILE;
            const py = tileY * TILE;
            const room = roomAt(tileX, tileY);
            const face = wallFaceRoom(tileX, tileY);

            if (room) {
                drawFloorTile(rect, room, px, py, tileX, tileY);
                if (wallFaceRoom(tileX, tileY - 1)) rect(px, py, TILE, 4, SHADOW);
                if (!roomAt(tileX - 1, tileY)) rect(px, py, 3, TILE, SHADOW);
            } else if (face) {
                drawWallFace(rect, face, px, py, Boolean(roomAt(tileX, tileY + 1)));
            } else {
                drawWallTop(rect, px, py, tileX, tileY);
            }
        }
    }

    drawRug(rect, 334, 206, 88, 42, '#8e2f3c', '#d9a441', '#f3d58a');
    drawRug(rect, 174, 56, 116, 26, '#a3262f', '#d9a441', '#f3d58a');
    drawRug(rect, 362, 84, 56, 36, '#e8d9f2', '#7b55a8', '#b79bd6');
    drawRug(rect, 64, 74, 60, 34, '#c98f4b', '#5c2a1c', '#f3d58a');

    // Lumière de la fenêtre sur le sol de la chambre
    g.fillStyle = 'rgba(255, 244, 200, 0.2)';
    g.beginPath();
    g.moveTo(376, 48);
    g.lineTo(398, 48);
    g.lineTo(412, 100);
    g.lineTo(380, 100);
    g.fill();

    // Porte d'entrée : lumière du jour et paillasson
    const daylight = g.createLinearGradient(0, 320, 0, 284);
    daylight.addColorStop(0, '#fff6cf');
    daylight.addColorStop(1, 'rgba(255, 246, 207, 0)');
    g.fillStyle = daylight;
    g.fillRect(EXIT.x, 284, EXIT.w, 36);
    box(226, 289, 28, 12, C.woodPale, '#e8a75c', C.wood);
    rect(230, 293, 20, 1, C.woodDark);
    rect(230, 296, 20, 1, C.woodDark);
});
