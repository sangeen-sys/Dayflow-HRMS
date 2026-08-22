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
    <div className="auth-wrapper">
      {/* Background Decorative Glow Orbs */}
      <div className="auth-glow-orb orb-1" />
      <div className="auth-glow-orb orb-2" />

      <div className="auth-card signup-card">
        {/* Header / Logo */}
        <div className="auth-header">
          <div className="auth-logo-badge">
            <span>D</span>
          </div>
          <span className="auth-app-tag">Dayflow HRMS</span>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">Set up your employee workspace profile &amp; credentials</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="auth-error-alert" role="alert">
            <svg className="auth-alert-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Employee ID */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-employee-id">
              Employee ID
            </label>
            <div className="auth-input-wrap">
              <svg className="auth-field-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
              </svg>
              <input
                id="signup-employee-id"
                type="text"
                className="auth-input"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
                placeholder="EMP001"
              />
            </div>
          </div>

          {/* First & Last Name */}
          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="auth-label" htmlFor="signup-first-name">
                First Name
              </label>
              <div className="auth-input-wrap">
                <input
                  id="signup-first-name"
                  type="text"
                  className="auth-input auth-input-no-icon"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  placeholder="Alex"
                />
              </div>
            </div>
            <div className="auth-field">
              <label className="auth-label" htmlFor="signup-last-name">
                Last Name
              </label>
              <div className="auth-input-wrap">
                <input
                  id="signup-last-name"
                  type="text"
                  className="auth-input auth-input-no-icon"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  placeholder="Morgan"
                />
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-email">
              Email Address
            </label>
            <div className="auth-input-wrap">
              <svg className="auth-field-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
              </svg>
              <input
                id="signup-email"
                type="email"
                className="auth-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-password">
              Password
            </label>
            <div className="auth-input-wrap">
              <svg className="auth-field-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <input
                id="signup-password"
                type="password"
                className="auth-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Create a secure password"
                autoComplete="new-password"
              />
            </div>
          </div>

          {/* Department & Job Title */}
          <div className="auth-grid-2">
            <div className="auth-field">
              <label className="auth-label" htmlFor="signup-department">
                Department
              </label>
              <div className="auth-input-wrap">
                <input
                  id="signup-department"
                  type="text"
                  className="auth-input auth-input-no-icon"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Engineering"
                />
              </div>
            </div>
            <div className="auth-field">
              <label className="auth-label" htmlFor="signup-job-title">
                Job Title
              </label>
              <div className="auth-input-wrap">
                <input
                  id="signup-job-title"
                  type="text"
                  className="auth-input auth-input-no-icon"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Software Engineer"
                />
              </div>
            </div>
          </div>

          {/* Role */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="signup-role">
              Workspace Role
            </label>
            <div className="auth-input-wrap">
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="auth-input auth-select"
              >
                <option value="employee">Employee (Standard Access)</option>
                <option value="hr">HR / Administrator (Full Roster &amp; Payroll Access)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="auth-btn-spinner-wrap">
                <span className="auth-spinner" />
                Creating account...
              </span>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="auth-footer">
          <span>Already have an account?</span>
          <Link to="/signin" className="auth-link">
            Sign in
          </Link>
        </div>
      </div>

      <style>{`
        .auth-wrapper {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #090d16;
          padding: 32px 20px;
          position: relative;
          overflow-x: hidden;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          box-sizing: border-box;
        }

        .auth-wrapper * {
          box-sizing: border-box;
        }

        .auth-glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          pointer-events: none;
          opacity: 0.45;
        }

        .orb-1 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, #6366f1 0%, rgba(99, 102, 241, 0) 70%);
          top: -120px;
          right: -100px;
        }

        .orb-2 {
          width: 450px;
          height: 450px;
          background: radial-gradient(circle, #06b6d4 0%, rgba(6, 182, 212, 0) 70%);
          bottom: -100px;
          left: -80px;
        }

        .auth-card {
          width: 100%;
          max-width: 460px;
          background: rgba(17, 24, 39, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 38px 36px;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.6), 0 0 40px rgba(99, 102, 241, 0.12);
          position: relative;
          z-index: 10;
          animation: authFadeIn 0.35s ease-out;
        }

        .signup-card {
          max-width: 540px;
        }

        @keyframes authFadeIn {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .auth-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 26px;
        }

        .auth-logo-badge {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.4rem;
          color: #ffffff;
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35);
          margin-bottom: 14px;
        }

        .auth-app-tag {
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #38bdf8;
          margin-bottom: 6px;
        }

        .auth-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.025em;
          margin: 0 0 6px 0;
        }

        .auth-subtitle {
          font-size: 0.86rem;
          color: #94a3b8;
          margin: 0;
          line-height: 1.45;
        }

        .auth-error-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 12px 14px;
          border-radius: 12px;
          font-size: 0.84rem;
          margin-bottom: 20px;
          line-height: 1.4;
        }

        .auth-alert-icon {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          color: #f87171;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .auth-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .auth-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .auth-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: #e2e8f0;
        }

        .auth-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .auth-field-icon {
          position: absolute;
          left: 14px;
          width: 18px;
          height: 18px;
          color: #64748b;
          pointer-events: none;
          transition: color 0.2s ease;
        }

        .auth-input {
          width: 100%;
          background: #0f172a;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 11px 14px 11px 42px;
          font-size: 0.88rem;
          color: #ffffff;
          font-family: inherit;
          outline: none;
          transition: all 0.2s ease;
        }

        .auth-input-no-icon {
          padding-left: 14px;
        }

        .auth-select {
          padding-left: 14px;
          cursor: pointer;
        }

        .auth-select option {
          background: #0f172a;
          color: #ffffff;
        }

        .auth-input::placeholder {
          color: #475569;
        }

        .auth-input:focus {
          border-color: #6366f1;
          background: #0f172a;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
        }

        .auth-input:focus + .auth-field-icon,
        .auth-input-wrap:focus-within .auth-field-icon {
          color: #818cf8;
        }

        .auth-submit-btn {
          margin-top: 8px;
          width: 100%;
          background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.95rem;
          padding: 13px 20px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 10px 25px -5px rgba(99, 102, 241, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .auth-submit-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
          box-shadow: 0 12px 30px -5px rgba(99, 102, 241, 0.55);
          transform: translateY(-1px);
        }

        .auth-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .auth-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          box-shadow: none;
        }

        .auth-btn-spinner-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .auth-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .auth-footer {
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 0.86rem;
          color: #94a3b8;
        }

        .auth-link {
          color: #38bdf8;
          font-weight: 700;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .auth-link:hover {
          color: #7dd3fc;
          text-decoration: underline;
        }

        @media (max-width: 580px) {
          .auth-grid-2 {
            grid-template-columns: 1fr;
          }
          .auth-card {
            padding: 28px 20px;
            border-radius: 20px;
          }
          .auth-title {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  )
}
