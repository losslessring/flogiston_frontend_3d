import { xyToIndex } from './utils'

export function diffuseCalc(
    b: number,
    x: number[],
    x0: number[],
    diff: number,
    dt: number,
    iter: number,
    n: number
): number[] {
    let a = dt * diff * (n - 2) * (n - 2)
    return linearSolve(b, x, x0, a, 1 + 4 * a, iter, n)
}

function linearSolve(
    b: number,
    x: number[],
    x0: number[],
    a: number,
    c: number,
    iter: number,
    n: number
): number[] {
    const cRecip = 1.0 / c

    let out = x.slice()

    for (let t = 0; t < iter; t++) {
        for (let j = 1; j < n - 1; j++) {
            for (let i = 1; i < n - 1; i++) {
                const idx = xyToIndex(i, j, n)
                out[idx] =
                    (x0[idx] +
                        a *
                            (out[xyToIndex(i + 1, j, n)] +
                                out[xyToIndex(i - 1, j, n)] +
                                out[xyToIndex(i, j + 1, n)] +
                                out[xyToIndex(i, j - 1, n)])) *
                    cRecip
            }
        }
        out = setBound(b, out, n)
    }

    return out
}

export function projectCalc(
    velocX: number[],
    velocY: number[],
    p: number[],
    div: number[],
    n: number,
    iter: number
): {
    velocX: number[]
    velocY: number[]
    p: number[]
    div: number[]
} {
    // Fresh working copies — caller's arrays are never touched
    const divOut = div.slice()
    const pOut = p.slice()
    const vxOut = velocX.slice()
    const vyOut = velocY.slice()

    // 1. Compute divergence into divOut, zero out pOut
    for (let j = 1; j < n - 1; j++) {
        for (let i = 1; i < n - 1; i++) {
            const idx = xyToIndex(i, j, n)
            divOut[idx] =
                (-0.5 *
                    (vxOut[xyToIndex(i + 1, j, n)] -
                        vxOut[xyToIndex(i - 1, j, n)] +
                        vyOut[xyToIndex(i, j + 1, n)] -
                        vyOut[xyToIndex(i, j - 1, n)])) /
                n
            pOut[idx] = 0
        }
    }

    // 2. Boundary conditions, then solve for pressure
    const divB = setBound(0, divOut, n)
    const pB = setBound(0, pOut, n)
    const pSolved = linearSolve(0, pB, divB, 1, 4, iter, n)

    // 3. Subtract pressure gradient from velocity
    for (let j = 1; j < n - 1; j++) {
        for (let i = 1; i < n - 1; i++) {
            const idx = xyToIndex(i, j, n)
            vxOut[idx] -=
                0.5 *
                (pSolved[xyToIndex(i + 1, j, n)] -
                    pSolved[xyToIndex(i - 1, j, n)]) *
                n
            vyOut[idx] -=
                0.5 *
                (pSolved[xyToIndex(i, j + 1, n)] -
                    pSolved[xyToIndex(i, j - 1, n)]) *
                n
        }
    }

    // 4. Final boundary conditions
    const vxFinal = setBound(1, vxOut, n)
    const vyFinal = setBound(2, vyOut, n)

    return {
        velocX: vxFinal,
        velocY: vyFinal,
        p: pSolved,
        div: divB,
    }
}

export function advectCalc(
    b: number,
    d: number[],
    d0: number[],
    velocX: number[],
    velocY: number[],
    dt: number,
    N: number
): number[] {
    const out = d.slice()

    let i0, i1, j0, j1

    const dtx = dt * (N - 2)
    const dty = dt * (N - 2)

    let s0, s1, t0, t1
    let tmp1, tmp2, x, y

    const Nfloat = N - 2
    let ifloat, jfloat
    let i, j

    for (j = 1, jfloat = 1; j < N - 1; j++, jfloat++) {
        for (i = 1, ifloat = 1; i < N - 1; i++, ifloat++) {
            tmp1 = dtx * velocX[xyToIndex(i, j, N)]
            tmp2 = dty * velocY[xyToIndex(i, j, N)]
            x = ifloat - tmp1
            y = jfloat - tmp2

            if (x < 0.5) {
                x = 0.5
            }
            if (x > Nfloat + 0.5) {
                x = Nfloat + 0.5
            }
            i0 = Math.floor(x)
            i1 = i0 + 1.0
            if (y < 0.5) {
                y = 0.5
            }
            if (y > Nfloat + 0.5) {
                y = Nfloat + 0.5
            }
            j0 = Math.floor(y)
            j1 = j0 + 1.0

            s1 = x - i0
            s0 = 1.0 - s1
            t1 = y - j0
            t0 = 1.0 - t1

            const i0i = Math.trunc(i0)
            const i1i = Math.trunc(i1)
            const j0i = Math.trunc(j0)
            const j1i = Math.trunc(j1)

            out[xyToIndex(i, j, N)] =
                s0 *
                    (t0 * d0[xyToIndex(i0i, j0i, N)] +
                        t1 * d0[xyToIndex(i0i, j1i, N)]) +
                s1 *
                    (t0 * d0[xyToIndex(i1i, j0i, N)] +
                        t1 * d0[xyToIndex(i1i, j1i, N)])
        }
    }

    return setBound(b, out, N)
}

function setBound(b: number, xInput: number[], N: number) {
    let x = xInput.slice()
    for (let i = 1; i < N - 1; i++) {
        x[xyToIndex(i, 0, N)] =
            b == 2 ? -x[xyToIndex(i, 1, N)] : x[xyToIndex(i, 1, N)]
        x[xyToIndex(i, N - 1, N)] =
            b == 2 ? -x[xyToIndex(i, N - 2, N)] : x[xyToIndex(i, N - 2, N)]
    }
    for (let j = 1; j < N - 1; j++) {
        x[xyToIndex(0, j, N)] =
            b == 1 ? -x[xyToIndex(1, j, N)] : x[xyToIndex(1, j, N)]
        x[xyToIndex(N - 1, j, N)] =
            b == 1 ? -x[xyToIndex(N - 2, j, N)] : x[xyToIndex(N - 2, j, N)]
    }

    x[xyToIndex(0, 0, N)] =
        0.5 * (x[xyToIndex(1, 0, N)] + x[xyToIndex(0, 1, N)])
    x[xyToIndex(0, N - 1, N)] =
        0.5 * (x[xyToIndex(1, N - 1, N)] + x[xyToIndex(0, N - 2, N)])
    x[xyToIndex(N - 1, 0, N)] =
        0.5 * (x[xyToIndex(N - 2, 0, N)] + x[xyToIndex(N - 1, 1, N)])
    x[xyToIndex(N - 1, N - 1, N)] =
        0.5 * (x[xyToIndex(N - 2, N - 1, N)] + x[xyToIndex(N - 1, N - 2, N)])

    return x
}
