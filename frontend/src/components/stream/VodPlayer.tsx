'use client'
import { useRef, useEffect } from 'react'
import Hls from 'hls.js'

export function VodPlayer({ src, poster }: { src: string, poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current; if (!v || !src) return
    if (src.endsWith('.m3u8') && Hls.isSupported()) {
      const hls = new Hls(); hls.loadSource(src); hls.attachMedia(v)
      return () => hls.destroy()
    } else {
      v.src = src
    }
  }, [src])
  return <video ref={ref} controls poster={poster} className="w-full aspect-video bg-black rounded-lg" />
}
