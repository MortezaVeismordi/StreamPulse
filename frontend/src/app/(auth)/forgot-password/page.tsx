'use client'
import { useState } from 'react'
import { api } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function ForgotPage() {
  const [email,setEmail]=useState(''); const [sent,setSent]=useState(false)
  const submit = async (e:React.FormEvent) => { e.preventDefault(); await api.post('/auth/forgot-password/', {email}); setSent(true) }
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm card p-6 space-y-4">
        <h1 className="text-xl font-bold">Reset password</h1>
        {sent ? <p className="text-zinc-300 text-sm">If an account exists, a reset link was sent.</p> : <>
          <Input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          <Button className="w-full">Send reset link</Button>
        </>}
      </form>
    </div>
  )
}
