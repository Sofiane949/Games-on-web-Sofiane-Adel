import BaseFloor from '../BaseFloor.js';

export default class Floor2 extends BaseFloor {
    constructor(game) {
        super(game);
    }

    init() {
        // 1. Initialiser le décor de base (Tour, Sol, Chevalier)
        super.init();

        // 2. Personnalisation de l'étage 2
        console.log("Initializing Floor 2 specifics...");
        
        const text = new BABYLON.GUI.TextBlock();
        text.text = "Étage 2 : La Tour de l'IA (Vide)";
        text.color = "white";
        text.fontSize = 32;
        text.top = "-40%";
        
        if (this.advancedTexture) {
            this.advancedTexture.addControl(text);
        }
    }

    update(deltaTime) {
        super.update(deltaTime);
    }
}