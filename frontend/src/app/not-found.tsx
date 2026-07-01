import Link from 'next/link'
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">404</h1>
        <p className="text-zinc-400 mb-4">Page not found</p>
        <Link href="/" className="btn btn-primary">Home</Link>
      </div>
    </div>
  )
}
