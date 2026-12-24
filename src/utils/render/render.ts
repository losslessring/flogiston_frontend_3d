import * as THREE from 'three'
import { xyToIndex } from '../../solver/utils'

export function renderFluidGrid2D(
    grid: THREE.Mesh[][],
    rows: number,
    columns: number,
    values: number[],
    maxValue: number
) {
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            const v = values[xyToIndex(x, y, rows)] // 0..400
            const g = Math.round((v / maxValue) * 255)

            const mat = grid[y][x].material as THREE.MeshStandardMaterial
            mat.color.set(`rgb(${g},${g},${g})`)
        }
    }
}

export function renderFluidInstanceGrid2D(
    grid: THREE.InstancedMesh,
    rows: number,
    columns: number,
    values: number[],
    maxValue: number
) {
    const color = new THREE.Color()
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            const index = xyToIndex(x, y, rows)
            const v = values[xyToIndex(x, y, rows)] // 0..400
            const g = Math.round((v / maxValue) * 255)

            color.set(`rgb(${g},${g},${g})`)
            grid.setColorAt(index, color)
        }
    }
}
