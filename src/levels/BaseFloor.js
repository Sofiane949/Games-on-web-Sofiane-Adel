import Knight from '../entities/Knight.js';

export default class BaseFloor {
    constructor(game) {
        this.game = game;
        this.scene = game.scene;
        this.assetsManager = game.assetsManager;
        
        this.knight = new Knight(this.scene, this.assetsManager);
        this.companion = null;
        this.tower = null;
        this.advancedTexture = null;
        this.camera = null;
    }

    load() {
        this.knight.load();
    }

    init() {
        this.scene.clearColor = new BABYLON.Color4(0.1, 0.1, 0.1, 1);
        
        // Lumières
        const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), this.scene);
        light.intensity = 0.8;

        // Ground Commun
        const ground = BABYLON.MeshBuilder.CreateGround("ground", {width: 1000, height: 1000}, this.scene);
        ground.position.y = -0.1;
        const groundMat = new BABYLON.StandardMaterial("groundMat", this.scene);
        groundMat.diffuseTexture = new BABYLON.BrickProceduralTexture("stoneFloor", 512, this.scene);
        ground.material = groundMat;
        ground.checkCollisions = true;

        // Tour Commune (Diamètre 450)
        const towerDiameter = 450;
        const towerRadius = towerDiameter / 2;
        this.tower = BABYLON.MeshBuilder.CreateCylinder("towerVisual", {
            diameter: towerDiameter, height: 150, tessellation: 96, 
            sideOrientation: BABYLON.Mesh.DOUBLESIDE, cap: BABYLON.Mesh.NO_CAP
        }, this.scene);
        this.tower.position.y = 75;
        const towerMat = new BABYLON.StandardMaterial("towerMat", this.scene);
        towerMat.diffuseTexture = new BABYLON.BrickProceduralTexture("wallBrick", 512, this.scene);
        towerMat.diffuseTexture.uScale = 40;
        this.tower.material = towerMat;

        // Collisions de la Tour
        const numSegments = 36;
        for (let i = 0; i < numSegments; i++) {
            const angle = (i / numSegments) * 2 * Math.PI;
            const wall = BABYLON.MeshBuilder.CreateBox("colWall", {width: 40, height: 150, depth: 10}, this.scene);
            wall.position.x = towerRadius * Math.cos(angle);
            wall.position.z = towerRadius * Math.sin(angle);
            wall.position.y = 75;
            wall.rotation.y = -angle + Math.PI / 2;
            wall.isVisible = false;
            wall.checkCollisions = true;
        }

        // Caméra par défaut - Cible le centre (Zero) par défaut
        this.camera = new BABYLON.ArcRotateCamera("Camera", -Math.PI / 2, Math.PI / 4, 180, BABYLON.Vector3.Zero(), this.scene);
        
        if (this.knight && this.knight.mesh) {
            this.camera.lockedTarget = this.knight.mesh;
        }
        
        this.camera.upperRadiusLimit = 800;
        this.camera.attachControl(this.game.canvas, true);
        this.scene.activeCamera = this.camera;

        // Compagnon IA
        this.companion = BABYLON.MeshBuilder.CreateSphere("companion", {diameter: 2.5}, this.scene);
        const compMat = new BABYLON.StandardMaterial("compMat", this.scene);
        compMat.emissiveColor = new BABYLON.Color3(0, 0.6, 1);
        this.companion.material = compMat;

        // UI de base
        this.advancedTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
    }

    update(deltaTime) {
        this.knight.update(deltaTime);
        
        if (this.knight.mesh && this.companion) {
            const time = performance.now() * 0.002;
            const targetPos = this.knight.mesh.position.add(new BABYLON.Vector3(Math.sin(time)*4, 6, Math.cos(time)*4));
            this.companion.position = BABYLON.Vector3.Lerp(this.companion.position, targetPos, 0.05);
        }
    }

    dispose() {
        if (this.advancedTexture) this.advancedTexture.dispose();
    }

    isCompleted() {
        return false;
    }
}