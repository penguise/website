"use client"

import Image from "next/image"
import Script from "next/script"
import { useEffect, useRef, useState } from "react"

type UnityInstance = {
  Quit: () => Promise<void>
}

type UnityConfig = {
  dataUrl: string
  frameworkUrl: string
  codeUrl: string
  streamingAssetsUrl: string
  companyName: string
  productName: string
  productVersion: string
  matchWebGLToCanvasSize: boolean
  autoSyncPersistentDataPath: boolean
}

declare global {
  interface Window {
    createUnityInstance: (
      canvas: HTMLCanvasElement,
      config: UnityConfig,
      onProgress: (progress: number) => void
    ) => Promise<UnityInstance>
  }
}

function reportError(error: unknown) {
  console.error("Unable to start Penguise.", error)
  window.alert(
    "Unable to start Penguise. Please reload the page and try again."
  )
}

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lifecycleRef = useRef<Promise<void>>(Promise.resolve())
  const [loaderReady, setLoaderReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const [gameReady, setGameReady] = useState(false)
  const [loadingFailed, setLoadingFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!loaderReady || !canvas) return

    let disposed = false
    let instance: UnityInstance | undefined

    // Serialize startup and shutdown so React remounts cannot run two instances.
    lifecycleRef.current = lifecycleRef.current
      .then(async () => {
        if (disposed) return

        instance = await window.createUnityInstance(
          canvas,
          {
            dataUrl: "/penguise/Build/penguise.data.br",
            frameworkUrl: "/penguise/Build/penguise.framework.js.br",
            codeUrl: "/penguise/Build/penguise.wasm.br",
            streamingAssetsUrl: "/penguise/StreamingAssets",
            companyName: "DefaultCompany",
            productName: "Penguise",
            productVersion: "1.0",
            matchWebGLToCanvasSize: true,
            autoSyncPersistentDataPath: true,
          },
          (value) => {
            if (!disposed) setProgress(value)
          }
        )

        if (!disposed) {
          setGameReady(true)
          canvas.focus()
        }
      })
      .catch((error: unknown) => {
        if (!disposed) {
          setLoadingFailed(true)
          reportError(error)
        }
      })

    return () => {
      disposed = true
      lifecycleRef.current = lifecycleRef.current
        .then(async () => {
          await instance?.Quit()
        })
        .catch((error: unknown) => {
          console.error("Unable to stop Penguise.", error)
        })
    }
  }, [loaderReady])

  // Unity's native progress stops at 90% while it prepares; a turning text ring stands in from there.
  const preparing = progress >= 0.9
  const percent = Math.round(progress * 100)

  return (
    <main
      aria-busy={!gameReady && !loadingFailed}
      className="fixed inset-0 overflow-hidden"
    >
      <canvas
        id="unity-canvas"
        ref={canvasRef}
        aria-label="Penguise"
        tabIndex={0}
        className="block size-full outline-none"
      />
      {!gameReady && (
        <div className="absolute inset-0 grid place-items-center bg-background p-6">
          {loadingFailed ? (
            <p role="alert" className="text-center text-sm text-destructive">
              Unable to start Penguise. Please reload the page and try again.
            </p>
          ) : (
            <div className="relative size-(--wheel) [--wheel:min(80vmin,560px)]">
              <Image
                src="/wheel.webp"
                alt=""
                width={1024}
                height={1024}
                sizes="min(80vmin, 560px)"
                preload
                className="size-full select-none"
                draggable={false}
              />
              {/* The wheel's transparent hole is 18% of the image, centred. */}
              <div className="absolute inset-0 grid place-items-center">
                {preparing ? (
                  <div role="status" className="size-[calc(var(--wheel)*0.17)]">
                    <span className="sr-only">Preparing game…</span>
                    {/* A full ring of text turning clockwise, the way it reads; the length leaves a word gap where it closes. */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="size-full animate-[spin_8s_linear_infinite] motion-reduce:animate-none"
                    >
                      <path
                        id="preparing-ring"
                        d="M50,16 a34,34 0 1,1 0,68 a34,34 0 1,1 0,-68"
                        fill="none"
                      />
                      <text fill="currentColor" fontSize="18" fontWeight="700">
                        <textPath
                          href="#preparing-ring"
                          textLength="199"
                          lengthAdjust="spacing"
                        >
                          PREPARING GAME
                        </textPath>
                      </text>
                    </svg>
                  </div>
                ) : (
                  <span
                    role="progressbar"
                    aria-label="Loading Penguise"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="text-[calc(var(--wheel)*0.055)] font-bold tabular-nums"
                  >
                    {percent}%
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      <Script
        src="/penguise/Build/penguise.loader.js"
        onReady={() => setLoaderReady(true)}
        onError={(error) => {
          setLoadingFailed(true)
          reportError(error)
        }}
      />
    </main>
  )
}
