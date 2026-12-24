export function xyToIndex(x: number, y: number, arraySize: number): number {
    return x + y * arraySize
}

export function renderFluidGrid(
    ctx: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    rows: number,
    columns: number,
    values: number[],
    maxValue: number
) {
    ctx.reset()
    const cellW = canvasWidth / columns
    const cellH = canvasHeight / rows

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            // ctx.fillStyle = (x + y) % 2 === 0 ? '#eee' : '#ccc' // checkerboard

            const v = values[xyToIndex(x, y, rows)] // 0..400
            const g = Math.round((v / maxValue) * 255)
            ctx.fillStyle = `rgb(${g},${g},${g})`
            ctx.fillRect(x * cellW, y * cellH, cellW, cellH)
        }
    }
}
