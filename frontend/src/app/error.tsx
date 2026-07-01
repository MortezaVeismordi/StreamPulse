'use client'
export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card p-6 max-w-md w-full text-center">
        <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
        <p className="text-zinc-400 text-sm mb-4">{error.message || 'Unexpected error'}</p>
        <button onClick={reset} className="btn btn-primary">Try again</button>
      </div>
    </div>
  )
}
