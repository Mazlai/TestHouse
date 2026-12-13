// Tous les dessins de la maison, pixel par pixel. 1 unité = 1 pixel du monde.
const C = {
    ink: '#1c1420', paper: '#fbeecb', paperDark: '#e3c58d',
    wood: '#8a4a2c', woodDark: '#5c2a1c', woodLight: '#b56a3a', woodPale: '#d08a50',
    brick: '#b93a34', brickDark: '#7f2430', brickLight: '#d9584a',
    leaf: '#3c9d62', leafDark: '#1f6b4a', leafLight: '#6fca6f',
    glass: '#8fe3e8', glassLight: '#d8fbf6', gold: '#ffcc00',
    blue: '#2b59c3', blueDark: '#1c3f94', stone: '#8f93a8', stoneDark: '#5f6179', stoneLight: '#b9bdcd'
};

function makeSprite(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d');
    // rect(x, y, largeur, hauteur, couleur)
    const rect = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    // Bloc avec contour, reflet en haut et ombre en bas
    const box = (x, y, w, h, base, light, dark) => {
        rect(x, y, w, h, C.ink);
        rect(x + 1, y + 1, w - 2, h - 2, base);
        if (light) rect(x + 1, y + 1, w - 2, 1, light);
        if (dark) rect(x + 1, y + h - 2, w - 2, 1, dark);
    };
    draw(rect, box, g);
    return canvas;
}

/*----------| Personnages |----------*/

// k contour, h/H cheveux, s peau, e œil, t/T haut, p pantalon, b chaussures
const BODY = {
    down: [
        '....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
        '..khhshhhhshhk..', '..khsssssssshk..', '..kssessssessk..', '..kssessssessk..', '..kssssssssssk..',
        '...kssssssssk...', '....kkkkkkkk....', '...kttttttttk...', '..kttttttttttk..', '..kTttttttttTk..',
        '..kTttttttttTk..', '..kskttttttksk..', '...kkppppppkk...'
    ],
    up: [
        '....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
        '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..kHhhhhhhhhHk..', '..kHHhhhhhhHHk..',
        '...kHHHHHHHHk...', '....kkkkkkkk....', '...kttttttttk...', '..kttttttttttk..', '..kTttttttttTk..',
        '..kTttttttttTk..', '..kskttttttksk..', '...kkppppppkk...'
    ],
    right: [
        '....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
        '..khhhhhhhsssk..', '..khhhhhsssssk..', '..khhhhssssesk..', '..khhhhssssesk..', '..kHhhhssssssk..',
        '...kHHsssssk....', '....kkkkkkkk....', '....kttttttk....', '....kttttttk....', '....ktTTtttk....',
        '....ktTTtttk....', '....ktsstttk....', '....kppppppk....'
    ]
};

const LEGS = {
    front: [
        ['....kppkkppk....', '....kppkkppk....', '....kbbkkbbk....', '....kkkkkkkk....'],
        ['....kppkkppk....', '....kbbkkppk....', '....kkkkkbbk....', '........kkkk....'],
        ['....kppkkppk....', '....kppkkbbk....', '....kbbkkkkk....', '....kkkk........']
    ],
    side: [
        ['.....kppppk.....', '.....kppppk.....', '.....kbbbbbk....', '.....kkkkkkk....'],
        ['....kpppppppk...', '...kppkk.kppk...', '...kbbk..kbbbk..', '...kkkk..kkkkk..'],
        ['.....kppppk.....', '.....kpppkk.....', '.....kbbbbk.....', '.....kkkkkk.....']
    ]
};

// Tenues disponibles dans la penderie
const LOOKS = [
    { h: '#5a3322', H: '#3b2016', s: '#f2c9a0', t: '#d63a34', T: '#a12530', p: '#35508f', b: '#3b2016' },
    { h: '#e0aa46', H: '#b27c2c', s: '#fad8b4', t: '#3c9d62', T: '#1f6b4a', p: '#5c2a1c', b: '#1c1420' },
    { h: '#1e1822', H: '#0f0b12', s: '#8a5a3c', t: '#ffcc00', T: '#d99a00', p: '#3a3340', b: '#b93a34' },
    { h: '#96402a', H: '#6b2a1c', s: '#f6ceaa', t: '#7b55a8', T: '#573a7d', p: '#2b59c3', b: '#5c2a1c' },
    { h: '#3c3c46', H: '#27272f', s: '#c68c60', t: '#fbeecb', T: '#e3c58d', p: '#1f6b4a', b: '#1c1420' },
    { h: '#4fb7b4', H: '#2f8583', s: '#f2c9a0', t: '#2c2530', T: '#1c1420', p: '#8f93a8', b: '#ffcc00' }
];

// Prépare toutes les images d'un personnage : { down: [repos, pas 1, pas 2], up, right, left }
function makeCharacter(look) {
    const colors = { ...look, k: C.ink, e: C.ink };

    const paint = (rows, flipped) => makeSprite(16, 22, (rect) => {
        rows.forEach((row, y) => [...row].forEach((code, x) => {
            if (code !== '.') rect(flipped ? 15 - x : x, y, 1, 1, colors[code]);
        }));
    });

    const frames = (body, legs, flipped) => legs.map((leg) => paint([...body, ...leg], flipped));
    return {
        down: frames(BODY.down, LEGS.front),
        up: frames(BODY.up, LEGS.front),
        right: frames(BODY.right, LEGS.side),
        left: frames(BODY.right, LEGS.side, true)
    };
}

/*----------| Portraits de la galerie |----------*/

// null : portrait retourné, marqué d'un « ? »
const GALLERY = [
    { skin: '#f0c8a0', hair: '#502c1e', shirt: '#3c9d62' },
    { skin: '#c68c60', hair: '#1e161a', shirt: '#ffcc00', glasses: true },
    null,
    { skin: '#fad8b4', hair: '#deaa46', shirt: '#2b59c3', long: true },
    { skin: '#8c5a3c', hair: '#181216', shirt: '#b93a34', beard: true },
    null,
    { skin: '#f6ceaa', hair: '#963c24', shirt: '#7850a0', long: true },
    { skin: '#e0ac82', hair: '#3c3c42', shirt: '#fbeecb', glasses: true }
];

function drawPortrait(rect, x, y, person) {
    rect(x, y, 14, 18, C.ink);
    rect(x + 1, y + 1, 12, 16, C.woodPale);
    if (!person) {
        rect(x + 2, y + 2, 10, 14, C.brick);
        [[5, 5], [6, 4], [7, 4], [8, 5], [8, 6], [7, 7], [6, 8], [6, 9], [6, 12]].forEach(([a, b]) => rect(x + a, y + b, 1, 1, C.paper));
        return;
    }
    rect(x + 2, y + 2, 10, 14, '#9ad6cd');
    rect(x + 3, y + 13, 8, 3, person.shirt);
    rect(x + 4, y + 6, 6, 7, person.skin);
    rect(x + 4, y + 4, 6, 2, person.hair);
    if (person.long) {
        rect(x + 3, y + 5, 1, 7, person.hair);
        rect(x + 10, y + 5, 1, 7, person.hair);
    }
    if (person.beard) rect(x + 4, y + 11, 6, 2, person.hair);
    if (person.glasses) rect(x + 4, y + 8, 6, 1, C.ink);
    rect(x + 5, y + 8, 1, 1, C.ink);
    rect(x + 8, y + 8, 1, 1, C.ink);
}

/*----------| Meubles |----------*/

function drawBooks(rect, x, y, width, seed) {
    const colors = ['#b93a34', '#2b59c3', '#3c9d62', '#ffcc00', '#7b55a8', '#fbeecb', '#d08a50'];
    let left = x;
    let n = seed;
    while (left < x + width - 1) {
        n = (n * 13 + 7) % 101;
        const w = Math.min(2 + (n % 2), x + width - left);
        const h = 6 + (n % 3);
        if (n % 9 !== 0) {
            rect(left, y + 8 - h, w, h, colors[n % colors.length]);
            rect(left + w - 1, y + 8 - h, 1, h, 'rgba(28,20,32,0.35)');
        }
        left += w;
    }
}

const SPRITES = {
    fireplace: makeSprite(52, 50, (rect, box) => {
        box(4, 0, 44, 48, C.brick);
        for (let y = 1; y < 47; y += 4) {
            rect(5, y + 3, 42, 1, C.brickDark);
            for (let x = 5 + ((y >> 2) % 2) * 4; x < 47; x += 8) rect(x, y, 1, 3, C.brickDark);
        }
        rect(5, 1, 3, 46, 'rgba(255,255,255,0.12)');
        box(0, 12, 52, 7, C.paper, '#fff', C.paperDark);
        box(14, 22, 24, 24, '#160d14');
        rect(16, 42, 20, 3, C.woodDark);
        rect(18, 41, 6, 2, C.wood);
        rect(27, 41, 7, 2, C.wood);
        box(8, 45, 36, 5, C.stone, C.stoneLight, C.stoneDark);
        // Sur le manteau : un vase et un cadre
        box(6, 5, 6, 8, C.blue, '#6f96ea');
        rect(7, 2, 1, 4, C.leaf);
        rect(9, 1, 1, 5, C.leafDark);
        rect(8, 1, 2, 2, C.brickLight);
        box(36, 4, 9, 9, C.woodLight);
        rect(38, 6, 5, 5, C.glass);
    }),

    sofa: makeSprite(48, 26, (rect, box) => {
        rect(4, 23, 4, 3, C.woodDark);
        rect(40, 23, 4, 3, C.woodDark);
        box(4, 0, 40, 23, C.brick, C.brickLight, C.brickDark);
        rect(5, 13, 38, 9, '#a03031');
        rect(23, 1, 1, 12, C.brickDark);
        box(0, 5, 8, 19, C.brick, C.brickLight, C.brickDark);
        box(40, 5, 8, 19, C.brick, C.brickLight, C.brickDark);
    }),

    gameTable: makeSprite(48, 42, (rect, box) => {
        box(5, 32, 4, 10, C.wood);
        box(39, 32, 4, 10, C.wood);
        box(0, 18, 48, 16, C.woodLight, C.woodPale, C.woodDark);
        rect(1, 29, 46, 4, C.wood);
        rect(1, 28, 46, 1, C.ink);
        // Le Puissance 4, partie en cours
        box(8, 21, 4, 4, C.blueDark);
        box(36, 21, 4, 4, C.blueDark);
        box(10, 1, 28, 23, C.blue, '#6f96ea', C.blueDark);
        const grid = ['       ', '   J   ', '  RJ   ', ' JRRJ  ', 'JRJRRJ '];
        grid.forEach((row, r) => [...row].forEach((token, c) => {
            const color = { R: '#e0453d', J: C.gold, ' ': '#12225a' }[token];
            rect(12 + c * 3 + (c > 3 ? 1 : 0), 4 + r * 4, 2, 3, color);
        }));
        // Jetons posés sur la table
        rect(42, 22, 3, 2, '#e0453d');
        rect(42, 24, 3, 1, C.brickDark);
        rect(3, 23, 3, 2, C.gold);
    }),

    stool: makeSprite(14, 15, (rect, box) => {
        rect(2, 8, 2, 7, C.ink);
        rect(10, 8, 2, 7, C.ink);
        box(0, 0, 14, 9, C.leaf, C.leafLight, C.leafDark);
    }),

    bookshelf: makeSprite(34, 44, (rect, box) => {
        box(0, 0, 34, 44, C.wood, C.woodLight, C.woodDark);
        [4, 16, 28].forEach((y, i) => {
            rect(3, y, 28, 10, C.woodDark);
            drawBooks(rect, 4, y + 1, 26, 5 + i * 17);
            rect(3, y + 10, 28, 1, C.woodPale);
        });
        rect(2, 41, 30, 2, C.woodDark);
    }),

    // Le cadran est vide : les aiguilles donnent l'heure réelle (voir house.js)
    clock: makeSprite(16, 46, (rect, box) => {
        box(1, 4, 14, 42, C.wood, C.woodLight, C.woodDark);
        box(0, 0, 16, 6, C.woodLight, C.woodPale);
        box(2, 6, 12, 12, C.paper);
        box(4, 21, 8, 20, '#2a1a1a');
    }),

    plant: makeSprite(18, 28, (rect, box) => {
        box(4, 18, 10, 10, C.woodLight, C.woodPale, C.woodDark);
        rect(3, 17, 12, 3, C.ink);
        rect(4, 18, 10, 1, C.woodPale);
        rect(4, 3, 10, 14, C.ink);
        rect(1, 6, 16, 9, C.ink);
        rect(5, 4, 8, 12, C.leaf);
        rect(2, 7, 14, 7, C.leaf);
        rect(6, 4, 3, 3, C.leafLight);
        rect(3, 7, 3, 3, C.leafLight);
        rect(10, 8, 3, 2, C.leafLight);
        rect(8, 11, 4, 4, C.leafDark);
        rect(3, 12, 3, 2, C.leafDark);
        rect(13, 11, 3, 3, C.leafDark);
    }),

    lamp: makeSprite(16, 40, (rect, box) => {
        rect(7, 12, 2, 26, C.ink);
        box(3, 36, 10, 4, C.stoneDark, C.stone);
        box(1, 0, 14, 13, '#ffdf87', '#fff3c4', '#e8b04a');
    }),

    housePainting: makeSprite(30, 22, (rect, box) => {
        box(0, 0, 30, 22, C.gold, '#ffe680', '#d99a00');
        rect(3, 3, 24, 16, '#5fb8b2');
        rect(3, 15, 24, 4, C.leaf);
        rect(13, 9, 11, 7, C.paperDark);
        rect(12, 7, 13, 2, C.woodDark);
        rect(14, 5, 9, 2, C.woodDark);
        rect(20, 3, 2, 3, C.brick);
        rect(15, 11, 3, 5, C.woodLight);
        rect(20, 11, 3, 2, C.glassLight);
        rect(6, 10, 1, 6, C.woodDark);
        rect(4, 9, 6, 1, C.woodDark);
        rect(4, 10, 5, 3, C.paper);
    }),

    coatRack: makeSprite(18, 38, (rect, box) => {
        rect(8, 2, 2, 34, C.ink);
        rect(3, 35, 12, 3, C.ink);
        rect(4, 35, 10, 1, C.wood);
        rect(3, 4, 12, 2, C.ink);
        box(0, 6, 8, 16, C.gold, '#ffe680', '#d99a00');
        box(10, 6, 8, 12, C.blue, '#6f96ea', C.blueDark);
        box(4, 0, 10, 5, C.brick, C.brickLight);
    }),

    counter: makeSprite(98, 30, (rect, box) => {
        box(0, 6, 98, 24, '#4f9a94', '#74bdb4', '#2f6b69');
        box(0, 4, 98, 10, C.paper, '#fff', C.paperDark);
        for (let x = 16; x < 98; x += 16) {
            rect(x, 14, 1, 16, C.ink);
            rect(x - 5, 18, 2, 3, C.paper);
        }
        // Évier
        box(5, 6, 20, 6, C.stone, C.stoneDark);
        rect(14, 1, 2, 6, C.ink);
        rect(14, 1, 5, 2, C.ink);
        rect(15, 2, 3, 1, C.stoneLight);
        // Plaques et four
        box(33, 5, 16, 8, '#2a2430');
        rect(35, 7, 4, 3, C.brickLight);
        rect(43, 7, 4, 3, C.stoneDark);
        box(33, 16, 16, 12, '#2a2430', C.stoneDark);
        rect(36, 19, 10, 5, '#5c2a1c');
        rect(36, 17, 10, 1, C.stoneLight);
        // Planche et pain
        box(54, 6, 12, 6, C.woodPale);
        rect(56, 6, 7, 3, C.woodLight);
        rect(57, 5, 5, 2, '#e8a75c');
    }),

    microwave: makeSprite(22, 15, (rect, box) => {
        box(0, 0, 22, 15, C.stoneLight, '#e2e5ee', C.stoneDark);
        box(2, 3, 12, 9, '#16202a');
        rect(4, 5, 3, 1, '#4b6478');
        rect(15, 3, 5, 3, '#0c2a1c');
        [[16, 8], [18, 8], [16, 10], [18, 10]].forEach(([x, y]) => rect(x, y, 1, 1, C.ink));
    }),

    fridge: makeSprite(20, 46, (rect, box) => {
        box(0, 0, 20, 46, '#e9eef2', '#fff', '#aab2c4');
        rect(1, 17, 18, 1, C.ink);
        rect(15, 8, 2, 7, C.stoneDark);
        rect(15, 20, 2, 9, C.stoneDark);
        rect(4, 22, 5, 5, C.gold);
        rect(5, 30, 6, 4, C.brickLight);
        rect(4, 6, 4, 4, C.glass);
    }),

    kitchenTable: makeSprite(44, 32, (rect, box) => {
        box(5, 22, 4, 10, C.wood);
        box(35, 22, 4, 10, C.wood);
        box(0, 4, 44, 20, C.paper, '#fff', C.paperDark);
        for (let x = 2; x < 42; x += 8) rect(x, 5, 4, 18, 'rgba(185,58,52,0.7)');
        for (let y = 6; y < 22; y += 8) rect(1, y, 42, 4, 'rgba(185,58,52,0.35)');
        rect(1, 19, 42, 1, 'rgba(28,20,32,0.3)');
        // Corbeille de fruits
        rect(16, 4, 4, 5, C.brickLight);
        rect(20, 3, 5, 5, C.gold);
        rect(24, 5, 4, 4, C.leafLight);
        box(14, 8, 16, 8, C.blue, '#6f96ea', C.blueDark);
    }),

    chair: makeSprite(14, 20, (rect, box) => {
        rect(1, 11, 2, 9, C.ink);
        rect(11, 11, 2, 9, C.ink);
        box(0, 0, 14, 12, C.woodLight, C.woodPale, C.woodDark);
        rect(3, 3, 2, 6, C.woodDark);
        rect(9, 3, 2, 6, C.woodDark);
        box(0, 10, 14, 5, C.wood, C.woodLight);
    }),

    computerDesk: makeSprite(46, 42, (rect, box) => {
        box(0, 20, 46, 22, C.wood, C.woodLight, C.woodDark);
        box(0, 18, 46, 12, C.woodLight, C.woodPale, C.woodDark);
        box(28, 31, 15, 5, C.woodLight);
        box(28, 36, 15, 5, C.woodLight);
        rect(34, 33, 3, 1, C.ink);
        rect(34, 38, 3, 1, C.ink);
        rect(3, 31, 24, 11, '#2a1a1a');
        // Écran cathodique : l'image verte est animée dans house.js
        box(10, 0, 24, 20, '#d9cfa8', '#f2ead0', '#a89d78');
        box(13, 3, 18, 13, '#06140d');
        box(12, 19, 20, 3, '#c4b98f');
        box(11, 23, 22, 6, '#d9cfa8', '#f2ead0');
        rect(13, 25, 18, 1, '#8f855f');
        box(37, 21, 6, 6, C.brick, C.brickLight);
    }),

    globe: makeSprite(16, 26, (rect, box) => {
        rect(7, 15, 2, 9, C.ink);
        box(3, 22, 10, 4, C.wood, C.woodLight);
        rect(3, 1, 10, 14, C.ink);
        rect(1, 3, 14, 10, C.ink);
        rect(4, 2, 8, 12, '#4aa3d8');
        rect(2, 4, 12, 8, '#4aa3d8');
        rect(4, 3, 4, 4, C.leaf);
        rect(6, 7, 3, 4, C.leaf);
        rect(10, 5, 3, 5, C.leafLight);
    }),

    armchair: makeSprite(26, 28, (rect, box) => {
        rect(5, 21, 16, 5, C.ink);
        box(2, 0, 22, 20, '#35508f', '#5c7cc4', '#22356b');
        box(5, 12, 16, 12, '#4a68ad', '#6f8fd6', '#2c4480');
        box(0, 9, 6, 16, '#35508f', '#5c7cc4', '#22356b');
        box(20, 9, 6, 16, '#35508f', '#5c7cc4', '#22356b');
    }),

    bench: makeSprite(44, 16, (rect, box) => {
        rect(4, 9, 4, 7, C.ink);
        rect(36, 9, 4, 7, C.ink);
        box(0, 0, 44, 11, C.brick, C.brickLight, C.brickDark);
        [11, 22, 33].forEach((x) => rect(x, 2, 1, 7, C.brickDark));
    }),

    bed: makeSprite(36, 56, (rect, box) => {
        box(0, 0, 36, 18, C.wood, C.woodPale, C.woodDark);
        box(1, 12, 34, 43, C.paper, '#fff', C.paperDark);
        box(6, 14, 24, 10, '#fff', null, '#cfd6e6');
        box(1, 26, 34, 29, '#7b55a8', '#9d7acb', '#573a7d');
        rect(2, 27, 32, 4, '#c9b2e6');
        for (let y = 35; y < 52; y += 7) {
            for (let x = 5 + ((y / 7) % 2) * 4; x < 32; x += 8) rect(x, y, 2, 2, '#c9b2e6');
        }
    }),

    nightstand: makeSprite(18, 34, (rect, box) => {
        box(1, 16, 16, 18, C.wood, C.woodLight, C.woodDark);
        box(4, 22, 10, 6, C.woodLight);
        rect(8, 24, 2, 2, C.ink);
        rect(8, 10, 2, 7, C.ink);
        box(3, 0, 12, 11, '#ffdf87', '#fff3c4', '#e8b04a');
    }),

    wardrobe: makeSprite(36, 48, (rect, box) => {
        box(0, 0, 36, 48, C.wood, C.woodPale, C.woodDark);
        rect(1, 5, 34, 1, C.woodDark);
        rect(18, 6, 1, 38, C.ink);
        box(3, 9, 13, 33, C.glass, C.glassLight, '#5fb8b2');
        [[5, 24], [6, 23], [7, 22], [8, 21], [9, 20], [10, 19], [8, 28], [9, 27], [10, 26], [11, 25]].forEach(([x, y]) => rect(x, y, 2, 1, C.glassLight));
        box(21, 9, 12, 33, C.woodLight, C.woodPale, C.woodDark);
        rect(22, 25, 2, 4, C.gold);
        rect(1, 45, 34, 2, C.woodDark);
    }),

    chest: makeSprite(28, 22, (rect, box) => {
        box(0, 0, 28, 22, C.woodLight, C.woodPale, C.woodDark);
        rect(1, 9, 26, 1, C.ink);
        rect(4, 1, 3, 20, C.gold);
        rect(21, 1, 3, 20, C.gold);
        box(12, 7, 5, 6, C.gold);
    }),

    window: makeSprite(34, 24, (rect, box) => {
        box(3, 0, 28, 22, C.paper, '#fff', C.paperDark);
        rect(6, 3, 22, 15, C.ink);
        rect(7, 4, 20, 13, C.glass);
        rect(7, 4, 20, 4, '#7cd0dc');
        rect(9, 11, 6, 3, '#fff');
        rect(10, 10, 3, 1, '#fff');
        rect(19, 6, 5, 2, '#fff');
        rect(16, 4, 2, 13, C.paper);
        rect(7, 10, 20, 1, C.paper);
        box(0, 0, 7, 24, C.brick, C.brickLight, C.brickDark);
        box(27, 0, 7, 24, C.brick, C.brickLight, C.brickDark);
        rect(3, 2, 1, 20, C.brickDark);
        rect(30, 2, 1, 20, C.brickDark);
    }),

    portraits: makeSprite(138, 18, (rect) => {
        GALLERY.forEach((person, i) => drawPortrait(rect, i * 17 + 2, 0, person));
    }),

    shelf: makeSprite(40, 12, (rect, box) => {
        box(0, 8, 40, 4, C.woodLight, C.woodPale);
        box(3, 1, 7, 8, '#fff', null, C.stoneLight);
        box(13, 2, 6, 7, C.brickLight);
        box(22, 0, 5, 9, C.leaf, C.leafLight);
        box(30, 3, 7, 6, C.gold);
    })
};

// Grenouille : au repos, puis en plein saut
const FROG = [false, true].map((jumping) => makeSprite(14, 12, (rect) => {
    const y = jumping ? 0 : 2;
    rect(2, y, 3, 3, C.ink);
    rect(9, y, 3, 3, C.ink);
    rect(1, y + 2, 12, 7, C.ink);
    rect(3, y + 1, 1, 1, '#fff');
    rect(10, y + 1, 1, 1, '#fff');
    rect(2, y + 3, 10, 5, C.leafLight);
    rect(3, y + 6, 8, 2, '#d4f2a0');
    rect(4, y + 5, 6, 1, C.leafDark);
    [0, 10].forEach((x) => {
        rect(x, 8, 4, 4, C.ink);
        rect(x + 1, jumping ? 8 : 9, 2, jumping ? 3 : 2, C.leaf);
    });
}));

// Trois images de flammes pour la cheminée
const FLAMES = [[4, 7, 2], [6, 2, 5], [3, 5, 6]].map((tips) => makeSprite(18, 18, (rect) => {
    tips.forEach((top, n) => {
        rect(1 + n * 6, top + 2, 5, 16 - top, '#d9472b');
        rect(2 + n * 6, top, 2, 4, '#d9472b');
        rect(2 + n * 6, top + 5, 3, 13 - top, '#ff9a2e');
        rect(3 + n * 6, top + 9, 1, 9 - top, '#ffe680');
    });
}));
