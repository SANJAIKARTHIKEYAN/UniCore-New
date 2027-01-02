import React, { useState, useEffect } from 'react';
import { CountUp } from '../../components/shared/CrystalMotion.jsx';
import { api } from '../../services/api';

export default function FacultyDashboard({ onNavigate, onSelectCourse, currentUser }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [risk, setRisk] = useState(null);
  const [activeStudents, setActiveStudents] = useState(null);

  useEffect(() => {
    let active = true;
    loadCourses();
    if (typeof api.getFacultyActiveStudents === 'function') {
      api.getFacultyActiveStudents().then(data => { if (active) setActiveStudents(data?.activeStudents ?? null); })
        .catch(() => { if (active) setActiveStudents(null); });
    }
    async function loadRisk() {
      try {
        const overview = await api.getFacultyRiskOverview();
        if (active) setRisk(overview ?? {});
      } catch {
        if (active) setRisk({});
      }
    }
    loadRisk();
    return () => { active = false; };
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getMyAssignedCourses();
      setCourses(res || []);
    } catch (err) {
      setError(err.message || 'Failed to load faculty dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="student-loading">Loading faculty dashboard...</div>;
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <p><strong>Error loading dashboard:</strong> {error}</p>
        <button className="btn btn-secondary" onClick={loadCourses} style={{ marginTop: '0.75rem', width: 'auto' }}>
          Retry
        </button>
      </div>
    );
  }

  const totalCourses = courses.length;
  const totalEnrollments = courses.reduce((acc, c) => acc + (c.enrolledStudentsCount || 0), 0);
  const facultyId = currentUser?.facultyProfile?.facultyId || 'Faculty';

  const handleOpenRoster = (courseId) => {
    if (onSelectCourse) {
      onSelectCourse(courseId);
    }
    if (onNavigate) {
      onNavigate('roster');
    }
  };

  const handleOpenAttendance = (courseId) => {
    if (onSelectCourse) {
      onSelectCourse(courseId);
    }
    if (onNavigate) {
      onNavigate('attendance');
    }
  };

  return (
    <div className="student-page">
      {/* Top Welcome Header */}
      <div className="page-header-row" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="student-page-title" style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            Welcome back, {currentUser?.name || 'Professor'}!
          </h1>
          <p className="student-page-subtitle" style={{ fontSize: '0.95rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
            Department: <strong>{currentUser?.department || '—'}</strong> &bull; Faculty ID: <strong>{facultyId}</strong> &bull; Role: <strong>Instructor</strong>
          </p>
        </div>
      </div>

      <div className="hud-hex-grid" style={{ marginBottom: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
        {/* Total Courses - Teaching */}
        <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('courses')}>
          <span className="material-symbols-outlined metric-symbol" aria-hidden="true">menu_book</span>
          <div className="hud-hex-label">Assigned Courses</div>
          <div className="hud-hex-value"><CountUp value={totalCourses} /></div>
          <div className="hud-hex-subtext">Teaching assignments</div>
        </button>
        <button type="button" className="hud-hex-card hud-hex-emerald" aria-label={`Active Students ${activeStudents ?? 'unavailable'}, view roster`} onClick={() => onNavigate('roster')}>
          <span className="material-symbols-outlined metric-symbol" aria-hidden="true">groups</span>
          <span className="hud-hex-label">Active Students</span>
          <span className="hud-hex-value"><CountUp value={activeStudents ?? '—'} /></span>
          <span className="hud-hex-subtext">Unique students</span>
        </button>
        <button type="button" className="hud-hex-card hud-hex-cyan" onClick={() => onNavigate('roster')}>
          <span className="material-symbols-outlined metric-symbol" aria-hidden="true">school</span>
          <div className="hud-hex-label">Course Enrollments</div>
          <div className="hud-hex-value"><CountUp value={totalEnrollments} /></div>
          <div className="hud-hex-subtext">Across courses</div>
        </button>

        {[
          ['High Risk', 'highRiskCount', 'crimson'],
          ['Medium Risk', 'mediumRiskCount', 'amber'],
          ['Low Risk', 'lowRiskCount', 'emerald'],
        ].map(([label, field, tone]) => (
          <button key={field} type="button" className={`hud-hex-card hud-hex-${tone}`}
            aria-label={`${label} ${risk === null ? "loading" : risk[field] ?? "unavailable"}, view risk advisor`}
            onClick={() => onNavigate('risk')}>
            <span className="material-symbols-outlined metric-symbol" aria-hidden="true">monitor_heart</span>
            <span className="hud-hex-label">{label}</span>
            <span className="hud-hex-value"><CountUp value={risk?.[field] ?? '—'} /></span>
            <span className="hud-hex-subtext">
              {risk === null ? 'Loading…' : risk[field] == null ? 'Unavailable' : 'View risk advisor'}
            </span>
          </button>
        ))}
      </div>

      {risk?.totalAnalyzed != null && activeStudents != null && (
        <p className="risk-coverage" role="status">Risk estimates available for {risk.totalAnalyzed} of {activeStudents} active students.</p>
      )}

      {/* Quick Action Shortcuts */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>Faculty Workflows</h4>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Direct access to classroom operations, evaluations, and student risk analytics.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('attendance')}
            >
              📅 Daily Attendance
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('assessments')}
            >
              📋 Assessments &amp; Marks
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('risk')}
            >
              🧠 Risk Advisor (ML)
            </button>
          </div>
        </div>
      </div>

      {/* Assigned Courses Summary Section */}
      <div className="card table-card">
        <div className="table-header-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>My Assigned Courses Overview</h3>
          <button className="btn btn-secondary" onClick={() => onNavigate('courses')} style={{ width: 'auto', padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}>
            View All Courses &rarr;
          </button>
        </div>

        {courses.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>No teaching courses currently assigned to this faculty account.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="unicore-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Semester</th>
                  <th>Credits</th>
                  <th>Enrolled Students</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id}>
                    <td><span className="code-badge">{course.courseCode}</span></td>
                    <td><strong>{course.courseName}</strong></td>
                    <td>Semester {course.semester}</td>
                    <td>{course.credits} Credits</td>
                    <td>
                      <span className="badge badge-STUDENT">
                        {course.enrolledStudentsCount} Enrolled
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ width: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                          onClick={() => handleOpenRoster(course.id)}
                        >
                          View Roster
                        </button>
                        <button
                          className="btn btn-primary"
                          style={{ width: 'auto', padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
                          onClick={() => handleOpenAttendance(course.id)}
                        >
                          Mark Attendance
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
