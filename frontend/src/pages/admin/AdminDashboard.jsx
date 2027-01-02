import React, { useState, useEffect } from 'react';
import { CountUp } from '../../components/shared/CrystalMotion.jsx';
import { api } from '../../services/api';


export default function AdminDashboard({ onNavigate, currentUser }) {
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, attRes] = await Promise.all([
        api.getAdminDashboard(),
        typeof api.getAdminAttendanceSummary === 'function'
          ? Promise.resolve(api.getAdminAttendanceSummary()).catch(() => null)
          : Promise.resolve(null),
      ]);
      setStats(dashRes);
      setAttendance(attRes);
    } catch (err) {
      setError(err.message || 'Failed to load administration dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  const summaries = Array.isArray(attendance?.departmentSummaries)
    ? attendance.departmentSummaries.filter(ds => Number.isFinite(ds.percentage) && ds.percentage >= 0 && ds.percentage <= 100)
    : [];
  const overall = Number.isFinite(attendance?.overallPercentage) && attendance.overallPercentage >= 0
    && attendance.overallPercentage <= 100 ? attendance.overallPercentage : null;
  const chartData = summaries.length ? summaries.map(ds => ({
    label: ds.department,
    value: ds.percentage,
  })) : (overall == null ? [] : [{ label: 'Overall', value: overall }]);

  return (
    <div className="student-page crystal-admin-dashboard">
      {/* Welcome Banner */}
      <div className="page-header-row admin-welcome-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="student-page-title" style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            University Administration Portal
          </h1>
          <p className="student-page-subtitle" style={{ fontSize: '0.95rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
            Enterprise overview of academic operations, user accounts, course catalog, and institutional metrics.
          </p>
        </div>
        <div className="admin-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadDashboardStats}
            disabled={loading}
            title="Refresh metrics from backend"
          >
            {loading ? 'Refreshing...' : '🔄 Refresh Data'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="alert-close-btn" onClick={() => setError(null)}>
            &times;
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading enterprise metrics...</p>
        </div>
      ) : stats ? (
        <>
          {/* Primary Metric Grid with Real Authoritative Institutional Data */}
          <div className="hud-hex-grid crystal-primary-metrics" style={{ marginBottom: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
            <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('students')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">groups</span>
              <div className="hud-hex-label">Active Students</div>
              <div className="hud-hex-value"><CountUp value={stats.activeStudents ?? '—'} /></div>
              <div className="hud-hex-subtext" style={{ color: 'var(--cyber-cyan)' }}>Currently enrolled</div>
            </button>

            <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('departments')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">account_tree</span>
              <div className="hud-hex-label">Departments</div>
              <div className="hud-hex-value"><CountUp value={stats.totalDepartments ?? 0} /></div>
              <div className="hud-hex-subtext" style={{ color: 'var(--cyber-cyan)' }}>Operational Units</div>
            </button>

            <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('faculty')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">co_present</span>
              <div className="hud-hex-label">Faculty</div>
              <div className="hud-hex-value"><CountUp value={stats.activeFaculty ?? '—'} /></div>
              <div className="hud-hex-subtext" style={{ color: 'var(--cyber-cyan)' }}>Active Instructors</div>
            </button>

            <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('courses')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">menu_book</span>
              <div className="hud-hex-label">Catalog Courses</div>
              <div className="hud-hex-value" style={{ color: 'var(--cyber-cyan)' }}><CountUp value={stats.totalCourses ?? 0} /></div>
              <div className="hud-hex-subtext" style={{ color: 'var(--cyber-cyan)' }}>Active Syllabus</div>
            </button>


          </div>

          <div className="crystal-attendance-grid">
            <section className="card crystal-attendance-card">
              <h3>Attendance by Department</h3>
              {chartData.length ? (
                <div className="crystal-chart" aria-label="Attendance by department">
                  <div className="crystal-chart-axis" aria-hidden="true">
                    {[100, 75, 50, 25, 0].map(tick => <span key={tick}>{tick}%</span>)}
                  </div>
                  <div className="crystal-chart-bars" style={{ '--bar-count': chartData.length }}>
                    {chartData.map(({ label, value }, index) => (
                      <div className="crystal-chart-column" key={label}>
                        <div className="crystal-bar-track">
                          <div className="crystal-bar" style={{ height: value + '%', '--bar-index': index }}>
                            <span className="crystal-bar-number">{value}%</span>
                          </div>
                        </div>
                        <span className="crystal-bar-label">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <p>No attendance records yet.</p>}
            </section>
            <section className="card crystal-overall-card">
              <h3>Overall Attendance</h3>
              {overall != null ? (
                <div className="crystal-ring">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <defs><linearGradient id="crystal-attendance-gradient" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#60a5fa" /><stop offset="1" stopColor="#1A56DB" /></linearGradient></defs>
                    <circle className="crystal-ring-track" cx="60" cy="60" r="48" />
                    <circle className="crystal-ring-value" cx="60" cy="60" r="48" pathLength="100"
                      style={{ strokeDashoffset: 100 - overall }} />
                  </svg>
                  <strong className="crystal-ring-number"><CountUp value={overall + '%'} /></strong>
                </div>
              ) : <p>No overall attendance records yet.</p>}
            </section>
          </div>

          <div className="crystal-admin-bottom">
            <section className="card crystal-department-overview">
              <h3>Department Overview</h3>
              {summaries.length ? (
                <div className="crystal-table-scroll" tabIndex={0} role="region" aria-label="Department attendance detail">
                  <table>
                    <thead><tr><th scope="col">Department</th><th scope="col">Records</th><th scope="col">Present</th><th scope="col">Attendance</th></tr></thead>
                    <tbody>{summaries.map(ds => (
                      <tr key={ds.department}>
                        <th scope="row">{ds.department}</th>
                        <td>{ds.total ?? '—'}</td>
                        <td>{ds.present ?? '—'}</td>
                        <td><div className="crystal-table-progress">
                          <progress max="100" value={ds.percentage} aria-label={ds.department + ' attendance'} />
                          <span>{ds.percentage}%</span>
                        </div></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <p>No department attendance records yet.</p>}
            </section>



          {/* Quick Management Shortcuts */}
          <div className="card admin-quick-actions-card">
            <h2 className="section-subheading" style={{ marginBottom: '1rem' }}>
              Administrative Shortcuts
            </h2>
            <div className="admin-actions-grid">
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('students')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">school</span> Manage Students
              </button>
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('faculty')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">groups</span> Manage Faculty
              </button>
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('courses')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">menu_book</span> Course Catalog & Assignments
              </button>
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('enrollments')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">assignment_turned_in</span> Enrollment Records
              </button>
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('reports')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">analytics</span> System Analytics & Summaries
              </button>
              <button
                type="button"
                className="btn btn-outline-primary admin-shortcut-btn"
                onClick={() => onNavigate('departments')}
              >
                <span className="material-symbols-outlined" aria-hidden="true">domain</span> Department Setup & Rosters
              </button>
            </div>
          </div>

          </div>
          <div className="crystal-admin-secondary">
            <div className="hud-hex-grid crystal-secondary-metrics">
            <button type="button" className="hud-hex-card hud-hex-emerald" onClick={() => onNavigate('enrollments')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">school</span>
              <div className="hud-hex-label">Course Enrollments</div>
              <div className="hud-hex-value" style={{ color: 'var(--cyber-emerald)' }}><CountUp value={stats.currentEnrollments ?? '—'} /></div>
              <div className="hud-hex-subtext" style={{ color: '#86efac' }}>Active Registrations</div>
            </button>

            <button type="button" className="hud-hex-card hud-hex-amber" onClick={() => onNavigate('reports')}>
              <span className="material-symbols-outlined metric-symbol" aria-hidden="true">fact_check</span>
              <div className="hud-hex-label">Attendance Logs</div>
              <div className="hud-hex-value" style={{ color: 'var(--cyber-amber)' }}><CountUp value={stats.totalAttendanceRecords ?? 0} /></div>
              <div className="hud-hex-subtext" style={{ color: '#fde68a' }}>Verified Sessions</div>
            </button>
            </div>
            {/* Quick Operations Telemetry */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--on-surface)' }}>Operational Telemetry</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontSize: '0.82rem' }}>
                <div style={{ background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Active Users</span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--accent-emerald, #10b981)' }}><CountUp value={stats.activeUsers ?? 0} /></strong>
                </div>
                <div style={{ background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Assessments</span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--primary, #493ee5)' }}><CountUp value={stats.totalAssessments ?? 0} /></strong>
                </div>
                <div style={{ background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Course Enrollments</span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--secondary, #0d50d5)' }}><CountUp value={stats.currentEnrollments ?? '—'} /></strong>
                </div>
                <div style={{ background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', padding: '0.6rem 0.75rem', borderRadius: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>Attendance Logs</span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--accent-amber, #f59e0b)' }}><CountUp value={stats.totalAttendanceRecords ?? 0} /></strong>
                </div>
              </div>
              <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, fontSize: '0.78rem' }}
                  onClick={() => onNavigate('reports')}
                >
                  Full Analytics &rarr;
                </button>
              </div>
            </div>
          </div>

          {/* System Activity & Health Feed */}
          {stats.recentActivity && stats.recentActivity.length > 0 && (
            <div className="card table-card" style={{ marginTop: '1.5rem' }}>
              <div className="table-header-strip">
                <h3>System Telemetry & Status Briefing</h3>
              </div>
              <ul className="admin-activity-list">
                {stats.recentActivity.map((act, index) => (
                  <li key={index} className="admin-activity-item">
                    <span className="admin-activity-dot"></span>
                    <span className="admin-activity-text">{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
