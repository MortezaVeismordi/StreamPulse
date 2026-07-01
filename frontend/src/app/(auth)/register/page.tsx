'use client'
import { useState } from 'react'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export default function RegisterPage() {
  const [email,setEmail]=useState(''); const [username,setUsername]=useState(''); const [password,setPassword]=useState('')
  const router = useRouter(); const [err,setErr]=useState('')
  const submit = async (e:React.FormEvent)=>{
    e.preventDefault()
    try { await api.post('/auth/register/', {email, username, password}); router.push('/login') }
    catch(e:any){ setErr(e.response?.data?.error?.message || 'Register failed') }
  }
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm card p-6 space-y-4">
        <h1 className="text-xl font-bold">Create account</h1>
        <Input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
        <Input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required />
        <Input placeholder="Password (8+ chars)" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        {err && <p className="text-red-400 text-sm">{err}</p>}
        <Button className="w-full">Register</Button>
        <p className="text-sm text-zinc-400">Have an account? <Link href="/login">Login</Link></p>
      </form>
    </div>
  )
}
