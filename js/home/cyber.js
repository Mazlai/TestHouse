// Le terminal secret : on l'ouvre depuis le titre de l'accueil ou depuis le vieux PC de la maison
class CyberEasterEgg {
    constructor(onClose = () => {}) {
        this.onClose = onClose;
        this.terminalElement = null;
        this.skipTyping = false;

        this.frames = [
            `
    ' : | | | |:  ||  :     '  :  |  |+|: | : : :|   .        '              .     .    *     .     .    .      .   .       .   .    +     .   
            ' : | :|  ||  |:  :    '  |  | :| : | : |:   |  .                    :     .          .          .    +     .          .          .
                .' ':  ||  |:  |  '       ' || | : | |: : |   .  '           .   :.  .     .    .      .   .      . .  .   .           .    .       .        .
                        ''  ||  |  ' |   *    ' : | | :| |*|  :   :               :|    .   .      .    *     .     .    .      .   .   .    ;    .   .      .  
                *    *       '  |  : :  |  .      ' ' :| | :| . : :         *   :.||        .      .    .     .     .    .      .   .    - --+- -  .  -+-
                    .'            | |  |  : .:|       ' | || | : |: |          | ||       .           .           .           .           .  !       +  .
            '          .         + '  |  :  .: .         '| | : :| :    .   |:| ||           .            .   . *    .   .    .            .   . *    .   .
                .                 .    ' *|  || :       '    | | :| | :      |:| |       .         _  .          .          .    +     .          .          . 
        .                .          .        || |.: *          | || : :     :|||           .(_)          .            .            .       :
                .            .   . *    .   .  ' |||.  +        + '| |||  .  ||'  . .      .   .      .    .     .     .    .      .   .      . .  .  -+-       
            .             *              .     +:'|!             . ||||  :.||'    .         .           .   .        .           .          /         :  .
        +                      .                ..!|*          . | :'||+ |||'         . .        .  .      /.   .      .    .     .     .  / .      . ' .
            .                         +      : |||'        .| :| | | |.| ||'     .        .  +       .    /     .          .          .   /      .
            *     +   '               +  :|| |'     :.+. || || | |:'|| '               .            .  /         .            .        *   .         .     .
                                    .      .||' .    ..|| | |: '' '| | |'  +            .   .      .    *     .     .    .      .   .       .  .
        .       +++                      ||        !|!: '       :| |    .'              .           .           .           .           .         +  .
                    +         .      .    | .      '|||.:      .||    .      .            .  .       .   .      .    .     .     .    .      .   .
                '                           '|.   .  ':|||   + ||'     '            +      .          ___/\_._/~~\_...__/\__.._._/~\        .         .   .
        __    +      *                         ''       ''|.    ':                   .          _.--'                              '--./\          .   .
        "'  '---"""----....____,..^---'^''----.,.___          '.    '.  .    ____,.,-       /~~\/~\                                         '-/~\_            .
            ___,--'""'---"'   ^  ^ ^        ^       """'---,..___ __,..---""'           .-'                                                      '-/\_
        --"'                                 ^                         ''--..,___ ___/\.-'                                                          __/~\/\-.__
            `,
            `
   🛸 CHAMBRE OPERATIONNELLE INTERSTELLAIRE 🌌

    PROTOCOLE DE NAVIGATION SPATIALE ACTIVE
    SYSTEME DE CONNEXION: EN LIGNE
            `,
            `
   🔒 PROTOCOLE DE SECURITE SPATIAL ACTIVE 🚨

    ENTREZ LE CODE D'ACCES INTERSTELLAIRE:
            `
        ];
    }

    get isOpen() {
        return this.terminalElement !== null;
    }

    createTerminalElement() {
        this.terminalElement = document.createElement('div');
        this.terminalElement.className = 'terminal';

        this.output = document.createElement('div');
        this.output.className = 'terminal-output';

        const closeButton = document.createElement('button');
        closeButton.className = 'terminal-close';
        closeButton.textContent = '[ Échap : quitter ]';
        closeButton.addEventListener('click', () => this.close());

        this.terminalElement.append(closeButton, this.output);
        document.body.appendChild(this.terminalElement);

        // Échap ferme, une autre touche ou un clic affiche tout le texte d'un coup
        this.handleKey = (event) => {
            event.stopPropagation();
            if (event.key === 'Escape') this.close();
            else this.skipTyping = true;
        };
        window.addEventListener('keydown', this.handleKey, true);
        this.output.addEventListener('click', () => { this.skipTyping = true; });
    }

    createInputField() {
        const form = document.createElement('form');
        form.className = 'terminal-form';

        const prompt = document.createElement('span');
        prompt.textContent = '🛰️ > ';

        const input = document.createElement('input');
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-label', "Code d'accès");

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            this.validateSecretCode(input);
        });

        form.append(prompt, input);
        this.terminalElement.appendChild(form);
        input.focus();
    }

    async startCyberSequence() {
        if (this.isOpen) return;

        this.skipTyping = false;
        this.createTerminalElement();
        const terminal = this.terminalElement;

        for (const frame of this.frames) {
            await this.typeWriter(frame + '\n');
            if (!this.skipTyping) await new Promise(resolve => setTimeout(resolve, 1000));
            if (this.terminalElement !== terminal) return; // Fermé pendant l'animation
        }

        // Ajout du champ de saisie
        this.createInputField();
    }

    typeWriter(text, speed = 10) {
        // Les textes longs (ASCII art) s'écrivent par blocs pour ne pas faire attendre le joueur
        const step = Math.ceil(text.length / 250);
        const block = document.createElement('pre');
        this.output.append(block);

        return new Promise((resolve) => {
            let i = 0;
            const typing = setInterval(() => {
                const end = this.skipTyping || !this.isOpen ? text.length : i + step;
                block.textContent += text.slice(i, end);
                i = end;
                if (i >= text.length) {
                    clearInterval(typing);
                    resolve();
                }
            }, speed);
        });
    }

    validateSecretCode(input) {
        if (input.value.trim().toLowerCase() === 'pos reist') {
            window.location.href = 'cyber.html';
        } else {
            this.output.lastElementChild.textContent += '\n🚨 TRANSMISSION INTERCEPTEE. ACCES REFUSE. 🛡️\n';
            input.value = '';
            this.terminalElement.scrollTop = this.terminalElement.scrollHeight;
        }
    }

    close() {
        if (!this.isOpen) return;
        window.removeEventListener('keydown', this.handleKey, true);
        this.terminalElement.remove();
        this.terminalElement = null;
        this.onClose();
    }
}

// Déclenchement sur le H du titre
const titleH = document.querySelector('.site-title .hover-h');
if (titleH) {
    const cyberEgg = new CyberEasterEgg();
    titleH.addEventListener('click', () => cyberEgg.startCyberSequence());
}
