const canvas = document.getElementById('animation');
const context = canvas.getContext('2d');
const frog = document.getElementById('frog');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Spirale de caractères braille qui respire autour du centre
function drawSpiral(time) {
    const angle = time / 1600;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = Math.min(canvas.width, canvas.height) / 420;
    let radius = 80 + Math.sin(angle) * 40;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = `${Math.round(22 * scale)}px monospace`;
    context.textAlign = 'center';

    for (let i = 0; i < 300; i++) {
        radius += 0.35;
        context.fillStyle = `hsl(${150 + Math.sin(i / 20 + angle) * 25} 100% ${25 + (i / 300) * 30}%)`;
        context.fillText('⣿', centerX + Math.cos(angle + i) * radius * scale, centerY + Math.sin(angle + i) * radius * scale);
    }

    if (!reducedMotion) requestAnimationFrame(drawSpiral);
}

// La grenouille saute d'un endroit à l'autre
function moveFrog() {
    const x = Math.random() * (window.innerWidth - frog.offsetWidth);
    const y = 100 + Math.random() * Math.max(0, window.innerHeight - frog.offsetHeight - 100);
    frog.style.translate = `${x}px ${y}px`;

    frog.classList.remove('is-hopping');
    void frog.offsetWidth; // Relance l'animation du saut
    frog.classList.add('is-hopping');
}

window.addEventListener('resize', resize);
frog.addEventListener('click', moveFrog);

resize();
drawSpiral(0);
moveFrog();
setInterval(moveFrog, 2200);
