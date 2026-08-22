import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import supabase from '../lib/supabaseClient'

export default function SignUp() {
  const [employeeId, setEmployeeId] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [department, setDepartment] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [role, setRole] = useState('employee')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (signUpError) throw signUpError

      const userId = signUpData?.user?.id || null
      const { error: insertError } = await supabase
        .from('employees')
        .insert([
          {
            employee_id: employeeId,
            email,
            first_name: firstName,
            last_name: lastName,
            department,
            job_title: jobTitle,
            role,
            user_id: userId,
          },
        ])

      if (insertError) throw insertError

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
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Create your account</h1>
          <p className="mt-2 text-sm text-slate-400">Set up your employee workspace access.</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-employee-id">Employee ID</label>
            <input id="signup-employee-id" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="EMP001" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-first-name">First name</label>
              <input id="signup-first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Alex" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-last-name">Last name</label>
              <input id="signup-last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Morgan" />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-email">Email address</label>
            <input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="you@company.com" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-password">Password</label>
            <input id="signup-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Create a secure password" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-department">Department</label>
              <input id="signup-department" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Engineering" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-job-title">Job title</label>
              <input id="signup-job-title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15" placeholder="Software Engineer" />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200" htmlFor="signup-role">Role</label>
            <select id="signup-role" value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/15">
              <option value="employee">Employee</option>
              <option value="hr">HR</option>
            </select>
          </div>

          {error && <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-400/25 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">Already have an account? <Link className="font-bold text-cyan-300 transition hover:text-cyan-200" to="/signin">Sign in</Link></p>
      </section>
    </main>
  )
}
