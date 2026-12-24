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

import { createInstanceGrid } from './geometry' // adjust path

function makeGrid(
    cols: number,
    rows: number,
    opts: {
        baseColor?: THREE.ColorRepresentation
        spacing?: number
    } = {}
) {
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshBasicMaterial()
    const mesh = createInstanceGrid(
        cols,
        rows,
        geometry,
        material,
        opts.baseColor ?? 0x00ff00,
        opts.spacing ?? 2
    )
    return { mesh, geometry, material }
}

describe('createInstanceGrid', () => {
    it('returns an InstancedMesh with the correct instance count', () => {
        const { mesh } = makeGrid(3, 4)
        expect(mesh).toBeInstanceOf(THREE.InstancedMesh)
        expect(mesh.count).toBe(12)
    })

    it('reuses the passed geometry and material instances', () => {
        const { mesh, geometry, material } = makeGrid(2, 2)
        expect(mesh.geometry).toBe(geometry)
        expect(mesh.material).toBe(material)
    })

    it('does not create a new geometry or material per instance', () => {
        const { mesh } = makeGrid(5, 5)
        // A single shared geometry/material is the whole point of instancing
        expect(Array.isArray(mesh.material)).toBe(false)
        expect(mesh.geometry).toBeInstanceOf(THREE.BufferGeometry)
    })

    it('positions instances centered on the origin with the given spacing', () => {
        const { mesh } = makeGrid(3, 3, { spacing: 2 })
        const matrix = new THREE.Matrix4()
        const position = new THREE.Vector3()

        // index = col * rows + row; cols=3, rows=3
        // cell (0,0) -> index 0
        mesh.getMatrixAt(0, matrix)
        position.setFromMatrixPosition(matrix)
        expect(position.x).toBeCloseTo(-2)
        expect(position.y).toBeCloseTo(-2)
        expect(position.z).toBeCloseTo(0)

        // cell (1,1) -> index 4, center of grid
        mesh.getMatrixAt(4, matrix)
        position.setFromMatrixPosition(matrix)
        expect(position.x).toBeCloseTo(0)
        expect(position.y).toBeCloseTo(0)

        // cell (2,2) -> index 8
        mesh.getMatrixAt(8, matrix)
        position.setFromMatrixPosition(matrix)
        expect(position.x).toBeCloseTo(2)
        expect(position.y).toBeCloseTo(2)
    })

    it('applies baseColor to the material when no per-instance colors exist', () => {
        const { material } = makeGrid(2, 2, { baseColor: '#ff0000' })
        const mat = material as THREE.MeshBasicMaterial
        expect(mat.color.getHexString()).toBe('ff0000')
    })

    it('defaults baseColor to green', () => {
        const geometry = new THREE.BoxGeometry(1, 1, 1)
        const material = new THREE.MeshBasicMaterial()
        const mesh = createInstanceGrid(2, 2, geometry, material)
        const mat = mesh.material as THREE.MeshBasicMaterial
        expect(mat.color.getHexString()).toBe('00ff00')
    })

    it('marks instanceMatrix as needing an update', () => {
        const { mesh } = makeGrid(2, 2)
        // Three.js sets version++ on needsUpdate; a fresh BufferAttribute has version 0
        expect(mesh.instanceMatrix.version).toBeGreaterThan(0)
    })

    it('leaves instanceColor undefined until per-instance colors are set', () => {
        const { mesh } = makeGrid(2, 2)
        expect(mesh.instanceColor).toBeFalsy()
    })

    it('supports per-instance colors set after creation', () => {
        const { mesh, material } = makeGrid(2, 2)
        const mat = material as THREE.MeshBasicMaterial
        mat.color.set(0xffffff)

        const color = new THREE.Color()
        color.set('#ff0000')
        mesh.setColorAt(0, color)
        color.set('#0000ff')
        mesh.setColorAt(1, color)
        mesh.instanceColor!.needsUpdate = true

        expect(mesh.instanceColor).toBeDefined()
        expect(mesh.instanceColor!.count).toBe(4)

        const read = new THREE.Color()
        mesh.getColorAt(0, read)
        expect(read.getHexString()).toBe('ff0000')
        mesh.getColorAt(1, read)
        expect(read.getHexString()).toBe('0000ff')
    })

    it('handles a 1x1 grid', () => {
        const { mesh } = makeGrid(1, 1)
        expect(mesh.count).toBe(1)
        const matrix = new THREE.Matrix4()
        const position = new THREE.Vector3()
        mesh.getMatrixAt(0, matrix)
        position.setFromMatrixPosition(matrix)
        expect(position.x).toBeCloseTo(0)
        expect(position.y).toBeCloseTo(0)
    })

    it('does not mutate the caller geometry', () => {
        const { mesh, geometry } = makeGrid(3, 3)
        expect(mesh.geometry).toBe(geometry)
        expect(geometry.attributes.position.count).toBe(24) // BoxGeometry has 24 vertices
    })
})
