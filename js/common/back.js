// Les liens « retour » ramènent dans la maison si le joueur en vient, sinon à l'accueil
document.querySelectorAll('[data-back]').forEach((link) => {
    if (sessionStorage.getItem('lieu') === 'maison') {
        link.href = 'house.html';
        link.textContent = 'Retour dans la maison';
    }
});
