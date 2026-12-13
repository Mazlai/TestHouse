// Écran de chargement : il disparaît dès que la maison est prête, et ne revient pas pendant la visite
const loadingScreen = document.getElementById('loading-screen');

function hideLoadingScreen() {
    loadingScreen.classList.add('is-done');
    sessionStorage.setItem('visite', 'oui');
}

if (sessionStorage.getItem('visite')) {
    loadingScreen.remove();
} else {
    const houseImage = new Image();
    houseImage.src = './images/home/house-cut.webp';
    const shortPause = new Promise((resolve) => setTimeout(resolve, 900));
    Promise.all([houseImage.decode().catch(() => {}), shortPause]).then(hideLoadingScreen);
}

// Musique
setupMusic(document.getElementById('backgroundMainMusic'), document.getElementById('sound-button'));

// Fenêtres « Jouer » et « Règles »
const gamesDialog = document.getElementById('games-dialog');
const rulesDialog = document.getElementById('rules-dialog');

document.getElementById('game-button').addEventListener('click', () => gamesDialog.showModal());
document.getElementById('rules-button').addEventListener('click', () => rulesDialog.showModal());

// Un clic en dehors de la fenêtre la referme
[gamesDialog, rulesDialog].forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right
            && event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) dialog.close();
    });
});

const easterEgg = new Konami("https://mazlai.github.io/Microwave-Project/");
