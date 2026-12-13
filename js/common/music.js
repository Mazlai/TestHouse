// Musique de fond : coupée par défaut, le choix du joueur est retenu sur tout le site
function setupMusic(audio, button, volume = 0.2) {
    audio.volume = volume;

    const refresh = () => {
        button.classList.toggle('is-muted', audio.paused);
        button.setAttribute('aria-pressed', String(!audio.paused));
        button.setAttribute('aria-label', audio.paused ? 'Activer la musique' : 'Couper la musique');
        button.title = button.getAttribute('aria-label');
    };

    audio.addEventListener('play', refresh);
    audio.addEventListener('pause', refresh);

    button.addEventListener('click', () => {
        if (audio.paused) {
            localStorage.setItem('musique', 'on');
            audio.play().catch(refresh);
        } else {
            localStorage.setItem('musique', 'off');
            audio.pause();
        }
    });

    if (localStorage.getItem('musique') === 'on') {
        // Les navigateurs bloquent parfois la lecture avant le premier geste du joueur
        audio.play().catch(() => {
            const resume = (event) => {
                if (button.contains(event.target)) return;
                document.removeEventListener('pointerdown', resume);
                if (localStorage.getItem('musique') === 'on') audio.play().catch(refresh);
            };
            document.addEventListener('pointerdown', resume);
        });
    }

    refresh();
}
