// La porte : au survol elle s'ouvre, puis on entre. Un clic, un toucher ou Entrée font entrer tout de suite.
const door = document.getElementById('door');
const scene = document.getElementById('scene');

const HOVER_DELAY = 700; // Temps de survol avant d'entrer, pour éviter les entrées accidentelles
const ZOOM_DURATION = 1000;

let hoverTimer = null;
let canHover = false; // Vrai une fois la souris vue ailleurs que sur la porte
let entering = false;

// Le zoom vise le milieu de la porte
function aimAtDoor() {
    const box = door.getBoundingClientRect();
    scene.style.transformOrigin = `${box.left + box.width / 2}px ${box.top + box.height / 2}px`;
}

function openDoor() {
    door.classList.add('is-open');
}

function closeDoor() {
    clearTimeout(hoverTimer);
    if (!entering) door.classList.remove('is-open');
}

function enterHouse() {
    if (entering) return;
    entering = true;
    clearTimeout(hoverTimer);
    openDoor();
    aimAtDoor();
    document.body.classList.add('is-entering');
    setTimeout(() => { window.location.href = door.href; }, ZOOM_DURATION);
}

// En sortant de la maison, la souris peut déjà être sur la porte : on attend qu'elle s'en éloigne
document.addEventListener('pointermove', (event) => {
    if (!door.contains(event.target)) canHover = true;
});

door.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !canHover) return;
    openDoor();
    hoverTimer = setTimeout(enterHouse, HOVER_DELAY);
});

door.addEventListener('pointerleave', closeDoor);
door.addEventListener('focus', () => { if (door.matches(':focus-visible')) openDoor(); });
door.addEventListener('blur', closeDoor);

door.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return; // Laisse ouvrir dans un nouvel onglet
    event.preventDefault();
    enterHouse();
});

// Retour depuis la maison : on recule depuis la porte
if (sessionStorage.getItem('lieu') === 'maison') {
    aimAtDoor();
    document.body.classList.add('is-leaving');
    setTimeout(() => document.body.classList.remove('is-leaving'), 900);
}
sessionStorage.removeItem('lieu');
sessionStorage.removeItem('position');

// Page restaurée par le bouton « Précédent » du navigateur
window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    entering = false;
    canHover = false;
    sessionStorage.removeItem('lieu');
    document.body.classList.remove('is-entering');
    closeDoor();
});
