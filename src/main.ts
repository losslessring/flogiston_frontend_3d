import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import { FluidGrid2D } from './solver/Fluid'
import { createInstanceGrid } from './utils/geometry/geometry'
import { renderFluidInstanceGrid2D } from './utils/render/render'

const GRID_SIZE = 100

const ITERATIONS = 4

let emitterX = GRID_SIZE / 2
let emitterY = GRID_SIZE / 2

const fluid = new FluidGrid2D(GRID_SIZE, 0.1, 0, 0.0000001, ITERATIONS)

const scene = new THREE.Scene()
// const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
// const cubeMaterial = new THREE.MeshBasicMaterial({ color: 'red' })
// const cubeMesh = new THREE.Mesh(cubeGeometry, cubeMaterial)

// scene.add(cubeMesh)

const axisHelper = new THREE.AxesHelper()
scene.add(axisHelper)

// const grid = createMeshGrid(GRID_SIZE, GRID_SIZE, 0.1, 0.1)
// const gridGroup = new THREE.Group()
// grid.flat().forEach((mesh) => gridGroup.add(mesh))
// scene.add(gridGroup)

const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1)
const material = new THREE.MeshBasicMaterial()

const grid = createInstanceGrid(
    GRID_SIZE,
    GRID_SIZE,
    geometry,
    material,
    0xffffff,
    0.1
)

scene.add(grid)

// gridGroup.rotation.x = THREE.MathUtils.degToRad(90)

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    30
)

camera.position.z = 5

const canvas = document.querySelector<HTMLCanvasElement>('canvas.threejs')!

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const controls = new OrbitControls(camera, canvas)

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

const renderloop = () => {
    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(renderloop)

    fluid.addDensity(emitterX, emitterY, 500)
    const xVelocity = Math.floor(Math.random() * 11) - 5
    const yVelocity = Math.floor(Math.random() * 11) - 5

    fluid.addVelocity(emitterX, emitterY, xVelocity, yVelocity)

    fluid.step()

    fluid.fadeDensity(1, 0, 500)

    // renderFluidGrid2D(grid, GRID_SIZE, GRID_SIZE, fluid.density, 200)
    renderFluidInstanceGrid2D(grid, GRID_SIZE, GRID_SIZE, fluid.density, 200)

    grid.instanceColor!.needsUpdate = true
}

renderloop()
