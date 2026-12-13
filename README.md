<div align="center">
  <img src="https://github.com/Mazlai/TestHouse/assets/57178136/31ef1ef4-4562-4fec-98e5-819258919a4f" width="300" height="300">

# TestHouse
  
</div>

<p>TestHouse est une mini plateforme de mini-jeux (en construction) composée d'un <b>Puissance 4</b>, d'un <b>Qui est-ce ?</b> et d'une <b>maison</b> à explorer : passez la souris sur la porte pour y entrer.</p>

<p>Quelques eastereggs sont parsemés sur cette plateforme alors soyez attentifs à chaque détail et évidemment, veuillez éviter d'utiliser F12, pour une immersion et une réflexion totale.</p>

> [!NOTE]
> Vous pouvez les retrouver aux adresses suivantes :<br><br>
> <b>La maison :</b> <a href="https://mazlai.github.io/TestHouse/house.html">https://mazlai.github.io/TestHouse/house.html</a><br>
> <b>Puissance 4 :</b> <a href="https://mazlai.github.io/TestHouse/p4.html">https://mazlai.github.io/TestHouse/p4.html</a><br>
> <b>Qui est-ce ? :</b> <a href="https://mazlai.github.io/TestHouse/whoami.html">https://mazlai.github.io/TestHouse/whoami.html</a>

## La maison

| Action | Clavier | Écran tactile |
| --- | --- | --- |
| Se déplacer | Flèches ou ZQSD | Joystick |
| Interagir | E, Entrée ou Espace | Bouton « Action » |

Pour modifier l'intérieur, tout se passe dans `js/house/` :

- `map.js` : le plan des pièces et la position des meubles ;
- `sprites.js` : les dessins des meubles et des personnages, pixel par pixel ;
- `house.js` : les déplacements, les interactions (`ACTIONS`) et l'affichage.
