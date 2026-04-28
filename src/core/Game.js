import Floor1 from '../levels/Floor1/Floor1.js';

export default class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.engine = new BABYLON.Engine(this.canvas, true);
        this.scene = null;
        this.assetsManager = null;
        this.currentFloor = null;
        
        this.init();
    }

    createScene() {
        const scene = new BABYLON.Scene(this.engine);
        scene.clearColor = new BABYLON.Color4(0.1, 0.1, 0.1, 1);
        
        // Initialisation de la physique
        try {
            scene.enablePhysics(new BABYLON.Vector3(0, -9.81, 0), new BABYLON.CannonJSPlugin());
        } catch (e) {
            console.warn("Physics not available yet:", e);
        }
        
        return scene;
    }

    async goToNextFloor(nextFloorClass) {
        console.log("Transitioning to next floor...");
        this.engine.displayLoadingUI();

        // On stoppe temporairement l'étage actuel
        const oldFloor = this.currentFloor;
        this.currentFloor = null;

        if (oldFloor) oldFloor.dispose();
        if (this.scene) this.scene.dispose();

        // Nouvelle scène
        this.scene = this.createScene();
        this.assetsManager = new BABYLON.AssetsManager(this.scene);
        
        this.currentFloor = new nextFloorClass(this);
        this.currentFloor.load();

        this.assetsManager.onFinish = () => {
            console.log("Next floor loaded and initialized.");
            this.currentFloor.init();
            this.engine.hideLoadingUI();
        };

        this.assetsManager.load();
    }

    init() {
        this.scene = this.createScene();
        this.assetsManager = new BABYLON.AssetsManager(this.scene);
        this.currentFloor = new Floor1(this);

        this.engine.displayLoadingUI();
        this.currentFloor.load();

        // Boucle de rendu globale unique
        this.engine.runRenderLoop(() => {
            if (this.scene && this.scene.activeCamera) {
                this.scene.render();
            }
            if (this.currentFloor) {
                this.currentFloor.update(this.engine.getDeltaTime());
            }
        });

        this.assetsManager.onFinish = () => {
            console.log("First floor loaded.");
            this.currentFloor.init();
            this.engine.hideLoadingUI();
        };

        this.assetsManager.load();

        window.addEventListener('resize', () => {
            this.engine.resize();
        });
    }
}