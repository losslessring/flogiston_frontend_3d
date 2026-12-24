import * as THREE from 'three'

export function createMeshGrid(
    cols: number,
    rows: number,
    spacing: number = 2,
    boxSize: number = 1
): THREE.Mesh[][] {
    const grid: THREE.Mesh[][] = []

    for (let i = 0; i < cols; i++) {
        const column: THREE.Mesh[] = []
        for (let j = 0; j < rows; j++) {
            const mesh = new THREE.Mesh(
                new THREE.BoxGeometry(boxSize, boxSize, boxSize),
                new THREE.MeshBasicMaterial({ color: 0x00ff00 })
            )
            mesh.position.set(
                (i - (cols - 1) / 2) * spacing,
                (j - (rows - 1) / 2) * spacing,
                0
            )
            column.push(mesh)
        }
        grid.push(column)
    }

    return grid
}

export function createInstanceGrid(
    cols: number,
    rows: number,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    baseColor: THREE.ColorRepresentation = 0x00ff00,
    spacing: number = 2
): THREE.InstancedMesh {
    const count = cols * rows
    const instancedMesh = new THREE.InstancedMesh(geometry, material, count)
    const dummy = new THREE.Object3D()

    let index = 0

    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            dummy.position.set(
                (i - (cols - 1) / 2) * spacing,
                (j - (rows - 1) / 2) * spacing,
                0
            )
            dummy.updateMatrix()
            instancedMesh.setMatrixAt(index, dummy.matrix)
            index++
        }
    }

    instancedMesh.instanceMatrix.needsUpdate = true

    // Apply baseColor on the material
    if ('color' in material) {
        ;(material as THREE.MeshBasicMaterial).color.set(baseColor)
    }

    // ;(instancedMesh.material as THREE.MeshBasicMaterial).color.set(0xffffff)
    return instancedMesh
}
