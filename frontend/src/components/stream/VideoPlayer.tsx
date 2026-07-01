'use client'
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'

export function VideoPlayer({ src, poster }: { src: string, poster?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return
    setError(null)
    if (Hls.isSupported()) {
      const hls = new Hls({ lowLatencyMode: true, maxLiveSyncPlaybackRate: 1.5 })
      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setError('Playback error')
      })
      return () => hls.destroy()
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src
    } else {
      setError('HLS not supported in this browser')
    }
  }, [src])

  if (!src) {
    return <div className="w-full aspect-video bg-black rounded-lg flex items-center justify-center text-zinc-500">Stream offline</div>
  }

  return (
    <div className="relative">
      <video ref={videoRef} controls autoPlay playsInline poster={poster} className="w-full aspect-video bg-black rounded-lg" />
      {error && <div className="absolute bottom-12 left-4 bg-red-600/90 text-white text-sm px-3 py-1 rounded">{error}</div>}
    </div>
  )
}
