import { useCallback, useSyncExternalStore } from "react"
import type { AssetTint, MaskTint } from "./assetUtils"
import { layeredAssetSrc, resolveAssetUrl } from "./assetUtils"
import { drawTintedAtlas } from "./tintAtlas"

const images = new Map<string, Promise<HTMLImageElement>>()
const loads = new Map<string, Promise<string | null>>()
// data URL per tint key, null when the asset or its color could not be used
const tintedUrls = new Map<string, string | null>()
const listeners = new Set<() => void>()

function loadImage(url: string): Promise<HTMLImageElement> {
    let image = images.get(url)
    if (!image) {
        image = new Promise((resolve, reject) => {
            const element = new Image()
            element.onload = () => resolve(element)
            element.onerror = reject
            element.src = url
        })
        images.set(url, image)
    }
    return image
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    return canvas
}

// a valid secondary color draws from the layered atlas when it exists, otherwise the plain sprite takes the primary color only
async function composite(src: string, { color, secondaryColor }: MaskTint): Promise<string | null> {
    if (!CSS.supports("color", color)) return null
    const layered = secondaryColor && CSS.supports("color", secondaryColor)
        ? await loadImage(resolveAssetUrl(layeredAssetSrc(src))).catch(() => null)
        : null
    const atlas = layered ?? await loadImage(resolveAssetUrl(src))
    const colors = layered ? [color, secondaryColor] : [color]
    const width = atlas.naturalWidth / colors.length
    const height = atlas.naturalHeight

    const work = createCanvas(atlas.naturalWidth, height)
    drawTintedAtlas(work.getContext("2d")!, atlas, width, height, colors)
    const out = createCanvas(width, height)
    colors.forEach((_, cell) => out.getContext("2d")!.drawImage(work, cell * width, 0, width, height, 0, 0, width, height))
    return out.toDataURL("image/png")
}

function tintKey(src: string, tint: MaskTint): string {
    return [src, tint.color, tint.secondaryColor ?? ""].join("|")
}

function loadTinted(key: string, src: string, tint: MaskTint): Promise<string | null> {
    let load = loads.get(key)
    if (!load) {
        load = composite(src, tint).catch(() => null).then(url => {
            tintedUrls.set(key, url)
            listeners.forEach(listener => listener())
            return url
        })
        loads.set(key, load)
    }
    return load
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

/**
 * Reads the tinted image of an asset from the shared cache, starting its composition on first use.
 *
 * @param src the asset source
 * @param tint the mask tint, or undefined for an untinted asset
 * @return the data URL, undefined while composing or without tint, null when the asset could not be tinted
 */
export function useTintedAsset(src: string, tint: MaskTint | undefined): string | null | undefined {
    const key = tint && tintKey(src, tint)
    if (key && tint) loadTinted(key, src, tint)
    const getSnapshot = useCallback(() => key ? tintedUrls.get(key) : undefined, [key])
    return useSyncExternalStore(subscribe, getSnapshot)
}

/**
 * Draws an asset onto a new square canvas without smoothing, through the shared cache when it has a mask tint.
 *
 * @param src the asset source
 * @param tint the asset tint
 * @param size the canvas width and height in pixels
 * @return the canvas holding the scaled sprite
 * @throws Error when the asset could not be loaded or tinted
 */
export async function renderAssetCanvas(src: string, tint: AssetTint | undefined, size: number): Promise<HTMLCanvasElement> {
    const url = tint?.mode === "mask" ? await loadTinted(tintKey(src, tint), src, tint) : resolveAssetUrl(src)
    if (!url) throw new Error(`Could not tint asset ${src}`)
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext("2d")!
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(await loadImage(url), 0, 0, size, size)
    return canvas
}
