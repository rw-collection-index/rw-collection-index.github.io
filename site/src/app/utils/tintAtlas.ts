/** The parts of a 2D canvas context, browser or Skia, needed to tint an atlas. */
export interface AtlasContext<Source> {
    globalCompositeOperation: string
    fillStyle: unknown
    fillRect(x: number, y: number, w: number, h: number): void
    drawImage(image: Source, dx: number, dy: number): void
}

/**
 * Draws a sprite atlas with each cell multiplied by its color, keeping the sprite's own transparency.
 * The atlas holds its layers side by side in cells of equal width, cells without a color stay untinted.
 *
 * @param ctx a context of the atlas size to draw into
 * @param atlas the atlas image
 * @param cellWidth the width of one cell in pixels
 * @param height the height of the atlas in pixels
 * @param colors the CSS color of each cell
 */
export function drawTintedAtlas<Source>(ctx: AtlasContext<Source>, atlas: Source, cellWidth: number, height: number, colors: ReadonlyArray<string | undefined>): void {
    ctx.drawImage(atlas, 0, 0)
    ctx.globalCompositeOperation = 'multiply'
    colors.forEach((color, cell) => {
        if (!color) return
        ctx.fillStyle = color
        ctx.fillRect(cell * cellWidth, 0, cellWidth, height)
    })
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(atlas, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
}
