// La couleur choisie habille tout l'accueil (boutons, footer, détails) via --accent
document.getElementById('color-home').addEventListener('input', function() {
    const selectedColor = this.value;

    if (selectedColor === '#a2025c') {
        window.location.href = 'ascii.html?hex=a2025c';
        return;
    }

    if (selectedColor !== '#000000') {
        document.getElementById('yearhexcolor').style.color = '#ffcc00';
    }

    // Texte clair sur une couleur sombre, et inversement
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(selectedColor.slice(i, i + 2), 16));
    const isDark = r * 0.299 + g * 0.587 + b * 0.114 < 140;

    document.documentElement.style.setProperty('--accent', selectedColor);
    document.documentElement.style.setProperty('--accent-ink', isDark ? '#fbeecb' : '#1c1420');
});
