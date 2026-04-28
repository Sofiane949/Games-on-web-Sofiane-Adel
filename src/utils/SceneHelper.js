export default class SceneHelper {
    static createWall(name, x, z, width, height, rotation, scene) {
        const wall = BABYLON.MeshBuilder.CreatePlane(name, {width: width, height: height}, scene);
        wall.position.x = x;
        wall.position.z = z;
        wall.position.y = height / 2;
        wall.rotation.y = rotation;
        
        const material = new BABYLON.StandardMaterial(name + "Mat", scene);
        material.diffuseColor = new BABYLON.Color3(0.5, 0.4, 0.3); // Stone-like color
        wall.material = material;
        wall.checkCollisions = true;
        
        // Add some texture/bump if possible later
        return wall;
    }
}