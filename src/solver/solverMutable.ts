import { xyToIndex } from './utils'

/*
    Function of diffuse
    - b : int
    - x : float[]
    - x0 : float[]
    - diff : float
    - dt : float
*/
export function diffuse(
    b: number,
    x: number[],
    x0: number[],
    diff: number,
    dt: number,
    iter: number,
    n: number
) {
    let a = dt * diff * (n - 2) * (n - 2)
    lin_solve(b, x, x0, a, 1 + 4 * a, iter, n)
}

/*
      Function of solving linear differential equation
      - b : int
      - x : float[]
      - x0 : float[]
      - a : float
      - c : float
  */
function lin_solve(
    b: number,
    x: number[],
    x0: number[],
    a: number,
    c: number,
    iter: number,
    n: number
) {
    let cRecip = 1.0 / c

    for (let t = 0; t < iter; t++) {
        for (let j = 1; j < n - 1; j++) {
            for (let i = 1; i < n - 1; i++) {
                x[xyToIndex(i, j, n)] =
                    (x0[xyToIndex(i, j, n)] +
                        a *
                            (x[xyToIndex(i + 1, j, n)] +
                                x[xyToIndex(i - 1, j, n)] +
                                x[xyToIndex(i, j + 1, n)] +
                                x[xyToIndex(i, j - 1, n)])) *
                    cRecip
            }
        }
        set_bnd(b, x, n)
    }
}

/*
    Function of project : This operation runs through all the cells and fixes them up so everything is in equilibrium.
    - velocX : float[]
    - velocY : float[]
    = p : float[]
    - div : float[]
*/
export function project(
    velocX: number[],
    velocY: number[],
    p: number[],
    div: number[],
    n: number,
    iter: number
) {
    for (let j = 1; j < n - 1; j++) {
        for (let i = 1; i < n - 1; i++) {
            div[xyToIndex(i, j, n)] =
                (-0.5 *
                    (velocX[xyToIndex(i + 1, j, n)] -
                        velocX[xyToIndex(i - 1, j, n)] +
                        velocY[xyToIndex(i, j + 1, n)] -
                        velocY[xyToIndex(i, j - 1, n)])) /
                n
            p[xyToIndex(i, j, n)] = 0
        }
    }

    set_bnd(0, div, n)
    set_bnd(0, p, n)
    lin_solve(0, p, div, 1, 4, iter, n)

    for (let j = 1; j < n - 1; j++) {
        for (let i = 1; i < n - 1; i++) {
            velocX[xyToIndex(i, j, n)] -=
                0.5 *
                (p[xyToIndex(i + 1, j, n)] - p[xyToIndex(i - 1, j, n)]) *
                n
            velocY[xyToIndex(i, j, n)] -=
                0.5 *
                (p[xyToIndex(i, j + 1, n)] - p[xyToIndex(i, j - 1, n)]) *
                n
        }
    }

    set_bnd(1, velocX, n)
    set_bnd(2, velocY, n)
}

/*
    Function of advect: responsible for actually moving things around
    - b : int
    - d : float[]
    - d0 : float[]
    - velocX : float[]
    - velocY : float[]
    - velocZ : float[]
    - dt : float[]
*/
export function advect(
    b: number,
    d: number[],
    d0: number[],
    velocX: number[],
    velocY: number[],
    dt: number,
    N: number
) {
    let i0, i1, j0, j1

    let dtx = dt * (N - 2)
    let dty = dt * (N - 2)

    let s0, s1, t0, t1
    let tmp1, tmp2, x, y

    let Nfloat = N - 2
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

            let i0i = Math.trunc(i0)
            let i1i = Math.trunc(i1)
            let j0i = Math.trunc(j0)
            let j1i = Math.trunc(j1)

            d[xyToIndex(i, j, N)] =
                s0 *
                    (t0 * d0[xyToIndex(i0i, j0i, N)] +
                        t1 * d0[xyToIndex(i0i, j1i, N)]) +
                s1 *
                    (t0 * d0[xyToIndex(i1i, j0i, N)] +
                        t1 * d0[xyToIndex(i1i, j1i, N)])
        }
    }

    set_bnd(b, d, N)
}

/*
    Function of dealing with situation with boundary cells.
    - b : int
    - x : float[]
*/

function set_bnd(b: number, x: number[], N: number) {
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
}
