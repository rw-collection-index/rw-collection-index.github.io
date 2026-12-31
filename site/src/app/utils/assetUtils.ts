export type MaskTint = { mode: "mask"; color: string; secondaryColor?: string }

export type AssetTint =
    | MaskTint
    | { mode: "natural" }

export interface GameAsset {
    src: string
    tint?: AssetTint
    fit?: "fill" | "cover" | "contain"
}

export const Tint = {
    mask: (color: string | undefined, secondaryColor?: string): AssetTint | undefined =>
        color ? (secondaryColor ? { mode: "mask", color, secondaryColor } : { mode: "mask", color }) : undefined,
    natural: (): AssetTint => ({ mode: "natural" }),
} as const

/**
 * The atlas that holds an asset's base sprite and its secondary tint overlay side by side, found by naming convention.
 * For example "pearl" becomes "pearl-layered", an asset without such a file is tinted with its primary color only.
 *
 * @param src the asset source, with or without file extension
 * @return the source of the layered atlas
 */
export function layeredAssetSrc(src: string): string {
    const dot = src.lastIndexOf('.')
    return dot > src.lastIndexOf('/') ? `${src.slice(0, dot)}-layered${src.slice(dot)}` : `${src}-layered`
}

// The public base path, empty ("") at the root deploy and in dev, or a "/segment" when served under a subpath.
// All asset URLs are made absolute-from-base so they resolve correctly at any route depth (e.g. on /CC/moon/), which relative paths would not.
const ASSET_BASE = (process.env.PUBLIC_URL || '').replace(/\/+$/, '')

// img/ subdirectories the build re-encodes to WebP.
// Add a directory here and the build, runtime URLs and static HTML all follow.
// Only these are rewritten; dev (no env var) keeps serving the original .png on disk.
export const COMPRESSED_IMG_DIRS = ['PearlReader']

export function isCompressedImgPath(relativeToImg: string): boolean {
    return COMPRESSED_IMG_DIRS.some(dir => relativeToImg.startsWith(`${dir}/`))
}

const IMAGE_FORMAT = process.env.REACT_APP_IMG_FORMAT === 'webp' ? 'webp' : 'original'

function applyImageFormat(path: string): string {
    if (IMAGE_FORMAT !== 'webp' || !path.startsWith('img/') || !isCompressedImgPath(path.slice('img/'.length))) return path
    return path.replace(/\.(png|jpe?g)$/i, '.webp')
}

/** Turn a public-folder relative path (e.g. "img/foo.png") into a base-absolute URL. */
export function assetUrl(relativePath: string): string {
    return `${ASSET_BASE}/${applyImageFormat(relativePath.replace(/^\/+/, ''))}`
}

export function resolveAssetUrl(src: string): string {
    const filename = src.split('/').pop() ?? src
    return assetUrl(`img/${filename.includes('.') ? src : src + '.png'}`)
}
