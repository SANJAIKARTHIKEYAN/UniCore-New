import React, { useState } from 'react';
import Campus from '../components/Campus';
import SmoothSize from '../components/shared/SmoothSize.jsx';
import { MotionSwitch } from '../components/shared/CrystalMotion.jsx';
import { api } from '../services/api';

export default function AuthPage({ onAuthSuccess }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'student' | 'faculty'
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'faculty' | 'admin'

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Student registration form state
  const [studentId, setStudentId] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  // Faculty registration form state
  const [facultyId, setFacultyId] = useState('');
  const [facultyEmail, setFacultyEmail] = useState('');
  const [facultyPassword, setFacultyPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setShowPassword(false);
    setLoginEmail('');
    setLoginPassword('');
    setError(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api.login(loginEmail, loginPassword);
      if (data.user.role.toLowerCase() !== selectedRole) {
        setError('Choose the role associated with this account.');
        return;
      }
      localStorage.setItem('unicore_token', data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api.registerStudent(studentId, studentEmail, studentPassword);
      localStorage.setItem('unicore_token', data.token);
      setSuccessMsg(`Welcome, ${data.user.name}! Student account activated under ${data.user.department}.`);
      setTimeout(() => {
        onAuthSuccess(data.user);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Student registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFacultyRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api.registerFaculty(facultyId, facultyEmail, facultyPassword);
      localStorage.setItem('unicore_token', data.token);
      setSuccessMsg(`Welcome, ${data.user.name}! Faculty account activated under ${data.user.department}.`);
      setTimeout(() => {
        onAuthSuccess(data.user);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Faculty registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="unicore-auth-screen">
      {/* Top University Brand Bar */}
      <header className="unicore-auth-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <img
            src="/unicore-logo.png"
            alt="UniCore Emblem"
            style={{
              width: '42px',
              height: '42px',
              objectFit: 'contain',
              borderRadius: '10px',
              filter: 'drop-shadow(0 4px 10px rgba(99, 91, 255, 0.3))',
            }}
          />
          <div>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--on-surface)',
                letterSpacing: '-0.02em',
                display: 'block',
                lineHeight: 1.15,
              }}
            >
              UNICORE
            </span>
            <span
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              University ERP System
            </span>
          </div>
        </div>

        {/* Helpdesk */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <MotionSwitch />
          <button
            type="button"
            aria-label="Helpdesk"
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: '9999px', padding: '0.45rem 1rem', fontSize: '0.8rem' }}
            onClick={() => {
              setError(null);
              setSuccessMsg('UniCore Institutional Helpdesk: Contact support@unicore.edu or ext. 4402.');
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>
              support_agent
            </span>
            <span>Helpdesk</span>
          </button>
        </div>
      </header>

      {/* Main Focus: Large, Visually Dominant UniCore Authentication Card */}
      <main className="unicore-auth-body">
        <div className="access-frame">
          <aside className="campus-panel">
            <div className="campus-copy">
              <h1>Welcome to<br />UniCore</h1>
              <p>Your university, in one place.</p>
            </div>
            <Campus />
          </aside>
          <SmoothSize>
          <div className="unicore-auth-card">
            <h2>{activeTab === 'login' ? 'Sign in' : activeTab === 'student' ? 'Activate your account' : 'Faculty registration'}</h2>
            <div className="access-tabs">
              {['login', 'student', 'faculty'].map((tab, i) => (
                <button key={tab} type="button" aria-pressed={activeTab === tab}
                  onClick={() => { setActiveTab(tab); setError(null); setSuccessMsg(null); }}>
                  {['Portal Login', 'Student Activation', 'Faculty Registration'][i]}
                </button>
              ))}
            </div>

          {/* Feedback Alerts */}
          {error && (
            <div role="alert" className="alert alert-danger" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.85rem 1.15rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div role="status" className="alert alert-success" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.85rem 1.15rem' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span>
              <span>{successMsg}</span>
            </div>
          )}

          {/* PORTAL LOGIN VIEW */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
              <div className="role-switch" role="group" aria-label="University role">
                {['student', 'faculty', 'admin'].map((role, i) => (
                  <button type="button" key={role} aria-pressed={role === selectedRole}
                    onClick={() => role !== selectedRole && handleRoleSelect(role)}>
                    <span aria-hidden="true" className="material-symbols-outlined">
                      {['school', 'co_present', 'admin_panel_settings'][i]}
                    </span>
                    {['Student', 'Faculty', 'Admin'][i]}
                  </button>
                ))}
              </div>

              {/* Institutional email Field */}
              <div>
                <label htmlFor="loginEmail"
                  className="form-label"
                  style={{
                    display: 'block',
                    fontSize: '0.925rem',
                    fontWeight: 700,
                    color: 'var(--on-surface)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Institutional email
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span
                    className="material-symbols-outlined"
                    style={{
                      position: 'absolute',
                      left: '1.15rem',
                      color: 'var(--text-muted)',
                      fontSize: '22px',
                      pointerEvents: 'none',
                    }}
                  >
                    alternate_email
                  </span>
                  <input id="loginEmail"
                    type="email" autoComplete="username"
                    className="form-input"
                    style={{
                      paddingLeft: '3.25rem',
                      height: '3.6rem',
                      fontSize: '1.05rem',
                      borderRadius: '14px',
                      background: '#ffffff',
                    }}
                    placeholder="e.g. bca.stu001@unicore.edu"
                    required
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (error) setError(null);
                    }}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label htmlFor="loginPassword"
                    className="form-label"
                    style={{
                      fontSize: '0.925rem',
                      fontWeight: 700,
                      color: 'var(--on-surface)',
                      marginBottom: 0,
                    }}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    onClick={() => {
                      setSuccessMsg(null);
                      setError('For password resets, contact the institutional registrar: registrar@unicore.edu.');
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span
                    className="material-symbols-outlined"
                    style={{
                      position: 'absolute',
                      left: '1.15rem',
                      color: 'var(--text-muted)',
                      fontSize: '22px',
                      pointerEvents: 'none',
                    }}
                  >
                    lock
                  </span>
                  <input id="loginPassword"
                    autoComplete="current-password" type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    style={{
                      paddingLeft: '3.25rem',
                      paddingRight: '3.25rem',
                      height: '3.6rem',
                      fontSize: '1.05rem',
                      borderRadius: '14px',
                      background: '#ffffff',
                    }}
                    placeholder="Enter your password"
                    required
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (error) setError(null);
                    }}
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '1rem',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.25rem',
                    }}
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Large Primary CTA Submit Button */}
              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  height: '3.75rem',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  borderRadius: '16px',
                  marginTop: '0.5rem',
                  boxShadow: '0 8px 24px rgba(99, 91, 255, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.65rem',
                }}
                disabled={loading}
              >
                <span>{loading ? 'Authenticating...' : 'Access UniCore'}</span>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                  arrow_forward
                </span>
              </button>
            </form>
          )}

          {/* CONTROLLED STUDENT REGISTRATION VIEW */}
          {activeTab === 'student' && (
            <form onSubmit={handleStudentRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="alert alert-info" style={{ fontSize: '0.9rem' }}>
                <strong>Controlled Student Self-Registration:</strong> Enter your Institutional Student ID and official College Email verified by admission records.
              </div>

              <div>
                <label htmlFor="studentId" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Student ID (Roll Number)
                </label>
                <input id="studentId"
                  type="text"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="e.g. BCA-STU-001"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="studentEmail" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Official College Email
                </label>
                <input id="studentEmail"
                  type="email"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="e.g. bca.stu001@unicore.edu"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="studentPassword" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Choose Password (min 6 characters)
                </label>
                <input id="studentPassword"
                  type="password"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ height: '3.75rem', fontSize: '1.1rem', fontWeight: 800, borderRadius: '16px', marginTop: '0.5rem' }}
              >
                {loading ? 'Verifying Admission Records...' : 'Activate Student Account'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}
                  onClick={() => setActiveTab('login')}
                >
                  &larr; Back to Portal Login
                </button>
              </div>
            </form>
          )}

          {/* CONTROLLED FACULTY REGISTRATION VIEW */}
          {activeTab === 'faculty' && (
            <form onSubmit={handleFacultyRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="alert alert-info" style={{ fontSize: '0.9rem' }}>
                <strong>Controlled Faculty Self-Registration:</strong> Enter your Faculty ID and official College Email verified by department records.
              </div>

              <div>
                <label htmlFor="facultyId" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Faculty ID
                </label>
                <input id="facultyId"
                  type="text"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="e.g. BCA-FAC-001"
                  required
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="facultyEmail" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Official College Email
                </label>
                <input id="facultyEmail"
                  type="email"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="e.g. bca.fac001@unicore.edu"
                  required
                  value={facultyEmail}
                  onChange={(e) => setFacultyEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="facultyPassword" className="form-label" style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.4rem', display: 'block' }}>
                  Choose Password (min 6 characters)
                </label>
                <input id="facultyPassword"
                  type="password"
                  className="form-input"
                  style={{ height: '3.5rem', fontSize: '1.05rem', borderRadius: '14px' }}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={facultyPassword}
                  onChange={(e) => setFacultyPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ height: '3.75rem', fontSize: '1.1rem', fontWeight: 800, borderRadius: '16px', marginTop: '0.5rem' }}
              >
                {loading ? 'Verifying Department Records...' : 'Register Faculty Account'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}
                  onClick={() => setActiveTab('login')}
                >
                  &larr; Back to Portal Login
                </button>
              </div>
            </form>
          )}

          </div>
          </SmoothSize>
        </div>
      </main>
    </div>
  );
}
