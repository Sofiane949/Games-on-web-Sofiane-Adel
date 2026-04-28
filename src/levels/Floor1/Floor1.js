import BaseFloor from '../BaseFloor.js';
import Floor2 from '../Floor2/Floor2.js';

export default class Floor1 extends BaseFloor {
    constructor(game) {
        super(game);
        this.exitDoor = null;
        this.levelCompleted = false;
        this.statusText = null;
    }

    generateMaze(size) {
        let map = Array.from({ length: size }, () => Array(size).fill(1));
        function carve(r, c) {
            const dirs = [[0, 2], [0, -2], [2, 0], [-2, 0]].sort(() => Math.random() - 0.5);
            map[r][c] = 0;
            for (let [dr, dc] of dirs) {
                let nr = r + dr, nc = c + dc;
                if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && map[nr][nc] === 1) {
                    map[r + dr / 2][c + dc / 2] = 0;
                    carve(nr, nc);
                }
            }
        }
        carve(1, 1);
        const center = Math.floor(size / 2);
        for(let i=-2; i<=2; i++) for(let j=-2; j<=2; j++) map[center+i][center+j] = 0;
        const exitIdx = 16;
        for(let i=0; i<3; i++) for(let j=0; j<3; j++) map[exitIdx-i][exitIdx-j] = 0;
        return map;
    }

    init() {
        super.init();

        const mazeSize = 21;
        const mazeMap = this.generateMaze(mazeSize);
        const cellSize = 20;
        const mazeOffset = - (mazeSize * cellSize) / 2;
        const wallMat = new BABYLON.StandardMaterial("wallMat", this.scene);
        wallMat.diffuseColor = new BABYLON.Color3(0.4, 0.4, 0.4);

        for (let r = 0; r < mazeSize; r++) {
            for (let c = 0; c < mazeSize; c++) {
                if (mazeMap[r][c] === 1) {
                    const posX = mazeOffset + c * cellSize + cellSize / 2;
                    const posZ = mazeOffset + r * cellSize + cellSize / 2;
                    if (Math.sqrt(posX*posX + posZ*posZ) < 215) {
                        const wall = BABYLON.MeshBuilder.CreateBox("mWall", {size: cellSize, height: 30}, this.scene);
                        wall.position.set(posX, 15, posZ);
                        wall.material = wallMat;
                        wall.checkCollisions = true;
                    }
                }
            }
        }

        const exitCoord = mazeOffset + 16 * cellSize + cellSize / 2;
        this.exitDoor = BABYLON.MeshBuilder.CreateBox("exitDoor", {width: 15, height: 30, depth: 5}, this.scene);
        this.exitDoor.position.set(exitCoord, 15, exitCoord);
        const exitMat = new BABYLON.StandardMaterial("exitMat", this.scene);
        exitMat.emissiveColor = new BABYLON.Color3(0, 1, 0);
        this.exitDoor.material = exitMat;

        const beacon = BABYLON.MeshBuilder.CreateCylinder("beacon", {diameter: 12, height: 3000}, this.scene);
        beacon.position.set(exitCoord, 1500, exitCoord);
        const beaconMat = new BABYLON.StandardMaterial("beaconMat", this.scene);
        beaconMat.emissiveColor = new BABYLON.Color3(0, 1, 0);
        beaconMat.alpha = 0.6;
        beacon.material = beaconMat;

        this.statusText = new BABYLON.GUI.TextBlock();
        this.statusText.text = "Étage 1 : Le Labyrinthe";
        this.statusText.color = "white";
        this.statusText.fontSize = 24;
        this.statusText.top = "-45%";
        this.advancedTexture.addControl(this.statusText);
    }

    update(deltaTime) {
        super.update(deltaTime);
        
        if (!this.levelCompleted && this.knight.mesh && this.exitDoor) {
            if (BABYLON.Vector3.Distance(this.knight.mesh.position, this.exitDoor.position) < 20) {
                this.levelCompleted = true;
                this.onWin();
            }
        }
    }

    onWin() {
        this.statusText.text = "Étage 1 franchi !";
        setTimeout(() => this.game.goToNextFloor(Floor2), 2000);
    }
}