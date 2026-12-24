import { advectCalc, diffuseCalc, projectCalc } from './solverImmutable'
import { advect, diffuse, project } from './solverMutable'
import { xyToIndex } from './utils'

export class FluidGrid2D {
    size: number
    dt: number
    diff: number
    visc: number

    iter: number

    s: number[]
    density: number[]

    Vx: number[]
    Vy: number[]

    Vx0: number[]
    Vy0: number[]

    constructor(
        size: number,
        dt: number,
        diffusion: number,
        viscosity: number,
        iteration: number
    ) {
        this.size = size
        this.dt = dt
        this.diff = diffusion
        this.visc = viscosity
        this.iter = iteration

        this.s = Array<number>(size * size).fill(0)

        this.density = Array<number>(size * size).fill(0)

        this.Vx = Array<number>(size * size).fill(0)
        this.Vy = Array<number>(size * size).fill(0)

        this.Vx0 = Array<number>(size * size).fill(0)
        this.Vy0 = Array<number>(size * size).fill(0)
    }

    addDensity(x: number, y: number, amount: number) {
        const index = xyToIndex(x, y, this.size)
        this.density[index] += amount
    }

    addVelocity(x: number, y: number, amountX: number, amountY: number) {
        const index = xyToIndex(x, y, this.size)
        this.Vx[index] += amountX
        this.Vy[index] += amountY
    }

    stepMutable() {
        let N = this.size
        let visc = this.visc
        let diff = this.diff
        let dt = this.dt
        let Vx = this.Vx
        let Vy = this.Vy
        let Vx0 = this.Vx0
        let Vy0 = this.Vy0
        let s = this.s
        let density = this.density

        diffuse(1, Vx0, Vx, visc, dt, this.iter, N)
        diffuse(2, Vy0, Vy, visc, dt, this.iter, N)

        project(Vx0, Vy0, Vx, Vy, N, this.iter)

        advect(1, Vx, Vx0, Vx0, Vy0, dt, N)
        advect(2, Vy, Vy0, Vx0, Vy0, dt, N)
        project(Vx, Vy, Vx0, Vy0, N, this.iter)

        diffuse(0, s, density, diff, dt, this.iter, N)

        advect(0, density, s, Vx, Vy, dt, N)
    }

    step() {
        const calcResult = this.stepCalc()
        this.Vx = calcResult.Vx
        this.Vy = calcResult.Vy
        this.Vx0 = calcResult.Vx0
        this.Vy0 = calcResult.Vy0
        this.s = calcResult.s
        this.density = calcResult.density
    }

    stepCalc() {
        const N = this.size
        const visc = this.visc
        const diff = this.diff
        const dt = this.dt
        const iter = this.iter

        let Vx = this.Vx.slice()
        let Vy = this.Vy.slice()
        let Vx0 = this.Vx0.slice()
        let Vy0 = this.Vy0.slice()
        let s = this.s.slice()
        let density = this.density.slice()

        const VxDiffused = diffuseCalc(1, Vx0, Vx, visc, dt, iter, N)
        const VyDiffused = diffuseCalc(2, Vy0, Vy, visc, dt, iter, N)

        const projected = projectCalc(
            VxDiffused,
            VyDiffused,
            Vx,
            Vy,
            N,
            this.iter
        )

        const VxProjected = projected.velocX
        const VyProjected = projected.velocY

        const VxAdvected = advectCalc(
            1,
            Vx,
            VxProjected,
            VxProjected,
            VyProjected,
            dt,
            N
        )
        const VyAdvected = advectCalc(
            2,
            Vy,
            VyProjected,
            VxProjected,
            VyProjected,
            dt,
            N
        )

        const final = projectCalc(VxAdvected, VyAdvected, Vx0, Vy0, N, iter)

        const VxFinal = final.velocX
        const VyFinal = final.velocY

        const sDiffused = diffuseCalc(0, s, density, diff, dt, iter, N)

        const densityFinal = advectCalc(
            0,
            density,
            sDiffused,
            VxFinal,
            VyFinal,
            dt,
            N
        )

        return {
            Vx: VxFinal,
            Vy: VyFinal,
            // IMPORTANT: Vx0/Vy0 must be carried forward exactly as the mutable
            // version leaves them (solved pressure / divergence from the final
            // project call). linearSolve seeds its Gauss-Seidel iterations from
            // x.slice(), and the seed's border cells influence the result for
            // small `iter` (4 here). If these are dropped or reset, the immutable
            // and mutable versions will silently diverge.
            Vx0: final.p,
            Vy0: final.div,
            s: sDiffused,
            density: densityFinal,
        }
    }

    fadeDensity(
        fadeDelta: number = 0.02,
        lowBound: number = 0,
        highBound: number = 255
    ) {
        for (let i = 0; i < this.density.length; i++) {
            //let d = density[i];
            this.density[i] = Math.min(
                Math.max(this.density[i] - fadeDelta, lowBound),
                highBound
            )
        }
    }
}
