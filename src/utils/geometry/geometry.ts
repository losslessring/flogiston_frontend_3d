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
