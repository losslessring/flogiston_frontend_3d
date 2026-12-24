import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { createMeshGrid } from './geometry'

describe('createMeshGrid', () => {
    it('returns a 2D array with dimensions [cols][rows]', () => {
        const grid = createMeshGrid(5, 4)
        expect(grid).toHaveLength(5)
        grid.forEach((column) => expect(column).toHaveLength(4))
    })

    it('fills every cell with a THREE.Mesh', () => {
        const grid = createMeshGrid(3, 3)
        grid.flat().forEach((mesh) => {
            expect(mesh).toBeInstanceOf(THREE.Mesh)
        })
    })
})
