"use client"

import { useEffect } from "react"
import { cn } from "@shadcn/lib/utils"
import type { GameAsset } from "../../utils/assetUtils"
import { resolveAssetUrl } from "../../utils/assetUtils"
import { useTintedAsset } from "../../utils/tintedAssets"

export interface RwAssetProps extends GameAsset {
    alt?: string
    className?: string
    onError?: () => void
}

export function RwAsset({ src, tint, fit = "fill", alt = "", className, onError }: RwAssetProps) {
    const maskTint = tint?.mode === "mask" ? tint : undefined
    const tintedUrl = useTintedAsset(src, maskTint)

    useEffect(() => {
        if (tintedUrl === null) onError?.()
    }, [tintedUrl, onError])

    // a tinted icon stays empty until its image is composited, instead of flashing the untinted sprite
    if (maskTint) {
        return (
            <div className={cn("rw-icon-container relative overflow-hidden w-full h-full", className)}>
                {tintedUrl && (
                    <img
                        src={tintedUrl}
                        alt={alt}
                        className="absolute inset-0 w-full h-full"
                        style={{ imageRendering: "pixelated", objectFit: fit }}
                    />
                )}
            </div>
        )
    }

    return (
        <div className={cn("relative overflow-hidden w-full h-full", className)}>
            <img
                src={resolveAssetUrl(src)}
                alt={alt}
                className="absolute inset-0 w-full h-full"
                style={{ imageRendering: "pixelated", objectFit: fit }}
                onError={onError}
            />
        </div>
    )
}
