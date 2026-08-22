import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import supabase from '../lib/supabaseClient'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) throw signInError

      const { data: profile, error: profileError } = await supabase
        .from('employees')
        .select('role')
        .eq('user_id', signInData.user.id)
        .single()

      if (profileError) throw profileError

      const role = profile?.role

      if (role === 'hr') navigate('/admin-dashboard')
      else navigate('/dashboard')
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#0B0F19] px-4 py-10 text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-indigo-400/20 bg-[#111a2e] p-8 shadow-2xl shadow-indigo-950/40 sm:p-10">
        <div className="mb-8">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 font-bold text-white shadow-lg shadow-indigo-500/25">D</div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Dayflow HRMS</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to continue to your workspace.</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signin-email">Email address</label>
            <input id="signin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="you@company.com" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signin-password">Password</label>
            <input id="signin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Enter your password" />
          </div>

          {error && <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-400/25 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">New to Dayflow? <Link className="font-bold text-cyan-300 transition hover:text-cyan-200" to="/signup">Create an account</Link></p>
      </section>
    </main>
  )
}
