export default class Knight {
    constructor(scene, assetManager) {
        this.scene = scene;
        this.assetManager = assetManager;
        this.mesh = null;
        this.skeleton = null;
        this.speed = 0.5;
        this.isMoving = false;
        this.input = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };
        this.setupInputs();
    }

    load() {
        const meshTask = this.assetManager.addMeshTask("knightTask", "him", "src/assets/models/Dude/", "Dude.babylon");
        
        meshTask.onSuccess = (task) => {
            this.mesh = task.loadedMeshes[0];
            this.skeleton = task.loadedSkeletons[0];
            
            this.mesh.scaling = new BABYLON.Vector3(0.1, 0.1, 0.1);
            this.mesh.position = new BABYLON.Vector3(0, 0, 0);
            this.mesh.rotation.y = Math.PI;

            this.mesh.checkCollisions = true;
            // Ellipsoïde robuste pour éviter de traverser les murs
            this.mesh.ellipsoid = new BABYLON.Vector3(4, 10, 4);
            this.mesh.ellipsoidOffset = new BABYLON.Vector3(0, 10, 0);

            console.log("Knight (Dude) loaded and ready.");
        };
    }

    setupInputs() {
        const canvas = this.scene.getEngine().getRenderingCanvas();
        canvas.addEventListener("click", () => canvas.focus());

        window.addEventListener("keydown", (event) => {
            switch (event.key.toLowerCase()) {
                case "z": case "w": this.input.forward = true; break;
                case "s": this.input.backward = true; break;
                case "q": case "a": this.input.left = true; break;
                case "d": this.input.right = true; break;
            }
        });

        window.addEventListener("keyup", (event) => {
            switch (event.key.toLowerCase()) {
                case "z": case "w": this.input.forward = false; break;
                case "s": this.input.backward = false; break;
                case "q": case "a": this.input.left = false; break;
                case "d": this.input.right = false; break;
            }
        });
    }

    update(deltaTime) {
        if (!this.mesh || !this.skeleton) return;

        let moveVector = BABYLON.Vector3.Zero();
        if (this.input.forward) moveVector.z = 1;
        if (this.input.backward) moveVector.z = -1;
        if (this.input.left) moveVector.x = -1;
        if (this.input.right) moveVector.x = 1;

        if (moveVector.length() > 0) {
            moveVector.normalize();
            // On ajoute Math.PI pour compenser l'orientation par défaut du Dude
            let angle = Math.atan2(moveVector.x, moveVector.z) + Math.PI;
            this.mesh.rotation.y = angle;

            const speedFactor = (this.speed * deltaTime) / 16;
            this.mesh.moveWithCollisions(moveVector.scale(speedFactor));
            
            if (!this.isMoving) {
                this.isMoving = true;
                this.scene.beginAnimation(this.skeleton, 0, 100, true, 1.0);
            }
        } else {
            if (this.isMoving) {
                this.isMoving = false;
                this.scene.stopAnimation(this.skeleton);
            }
        }
    }
}