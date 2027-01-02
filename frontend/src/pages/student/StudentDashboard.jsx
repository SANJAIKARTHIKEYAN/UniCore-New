import React, { useEffect, useState } from 'react';
import { CountUp } from '../../components/shared/CrystalMotion.jsx';
import { api } from '../../services/api';

export default function StudentDashboard({ onNavigate, currentUser }) {
  const [data, setData] = useState(null);
  const [risk, setRisk] = useState();
  const [courses, setCourses] = useState();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setRisk(undefined);
    setCourses(undefined);
    setError(false);
    // A slow inference request must never block the student's academic records.
    api.getStudentDashboard()
      .then(result => { if (active) result ? setData(result) : setError(true); })
      .catch(() => { if (active) setError(true); });
    api.getMyRisk()
      .then(result => { if (active) setRisk(result ?? null); })
      .catch(() => { if (active) setRisk(null); });
    api.getStudentAttendance()
      .then(result => { if (active) setCourses(Array.isArray(result) ? result : null); })
      .catch(() => { if (active) setCourses(null); });
    return () => { active = false; };
  }, [attempt]);

  if (error) return (
    <div className="alert alert-danger" role="alert">
      Dashboard unavailable.
      <button className="btn btn-secondary" onClick={() => setAttempt(n => n + 1)}>Retry</button>
    </div>
  );
  if (!data) return <p role="status">Loading academic records…</p>;

  const studentName = data.studentName || currentUser?.name || 'Student';
  const studentId = data.studentId || currentUser?.studentProfile?.studentId || '—';
  const department = data.department || currentUser?.department || '—';
  const semester = data.semester ?? currentUser?.studentProfile?.currentSemester ?? '—';
  const derivedYear = data.derivedYear || 'Year unavailable';
  const metrics = [
    ['Attendance', data.overallAttendancePercent == null ? '—' : data.overallAttendancePercent + '%', 'attendance', 'fact_check'],
    ['Enrolled courses', data.enrolledCoursesCount, 'academic', 'school'],
    ['Pending fees', data.pendingFeesCount, 'fees', 'payments'],
    ['Announcements', data.unreadNotificationsCount, 'notifications', 'notifications'],
  ];
  const hasRisk = risk?.riskCategory && Number.isFinite(risk.confidence);

  return (
    <div className="student-dashboard-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 1. HERO BANNER: Luminous Glass Panel */}
      <section className="glass-panel glass-glow-subtle hero-glass-banner">
        {/* Subtle decorative glowing flares */}
        <div
          style={{
            position: 'absolute',
            top: '-5rem',
            right: '-4rem',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99, 91, 255, 0.15) 0%, rgba(56, 189, 248, 0.08) 50%, transparent 70%)',
            filter: 'blur(60px)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div style={{ maxWidth: '820px' }}>
            {/* Badges Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <span className="badge" style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                Student portal
              </span>
              <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                Roll: {studentId}
              </span>
              <span className="badge" style={{ background: '#f8fafc', color: '#475467', border: '1px solid #e2e8f0' }}>
                Semester {semester}
              </span>
            </div>

            <h1
              className="student-page-title"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.85rem',
                fontWeight: 800,
                color: 'var(--on-surface)',
                letterSpacing: '-0.03em',
                lineHeight: 1.12,
                marginBottom: '0.45rem',
              }}
            >
              Welcome back, {studentName}!
            </h1>
            <p style={{ fontSize: '1.025rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0, fontWeight: 500 }}>
              {department} &bull; Semester <strong>{semester}</strong> ({derivedYear}) &bull; Roll No: <strong>{studentId}</strong>
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ background: '#ffffff', borderRadius: '1rem', padding: '0.65rem 1.1rem', fontSize: '0.85rem' }}
              onClick={() => onNavigate('fees')}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--secondary)' }}>
                receipt_long
              </span>
              <span>View fees</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ background: '#ffffff', borderRadius: '1rem', padding: '0.65rem 1.1rem', fontSize: '0.85rem' }}
              onClick={() => onNavigate('documents')}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--primary)' }}>
                folder_open
              </span>
              <span>My documents</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              style={{ borderRadius: '1rem', padding: '0.65rem 1.25rem', fontSize: '0.85rem', fontWeight: 700 }}
              onClick={() => onNavigate('advisor')}
            >
              <span>🤖 Consult AI Advisor &rarr;</span>
            </button>
          </div>
        </div>
      </section>

      <section className="telemetry-grid" aria-label="Academic summary">
        {metrics.map(([title, value, tab, icon]) => (
          <button key={tab} className="telemetry-card" onClick={() => onNavigate(tab)}>
            <span><span className="material-symbols-outlined" aria-hidden="true">{icon}</span>{title}</span>
            <strong><CountUp value={value ?? '—'} /></strong>
          </button>
        ))}
      </section>
      <div className="academic-overview">
        <section className="glass-panel">
          <h2>Attendance by course</h2>
          {courses === undefined ? <p>Loading attendance…</p>
            : courses === null ? <p>Attendance unavailable.</p>
            : courses.length === 0 ? <p>No courses recorded this semester.</p>
            : courses.map(course => (
              <div key={course.courseCode} className="course-progress">
                <span>{course.courseName || course.courseCode}</span>
                {course.totalClasses > 0 && Number.isFinite(course.attendancePercent) ? (
                  <>
                    <strong>{course.attendancePercent}%</strong>
                    <progress aria-label={course.courseName || course.courseCode} max="100" value={course.attendancePercent} />
                  </>
                ) : <span>No classes recorded</span>}
              </div>
            ))}
          <button className="btn btn-secondary" onClick={() => onNavigate('attendance')}>Attendance details</button>
        </section>
        <section className="glass-panel">
          <h2>Academic outlook</h2>
          <div aria-live="polite">
            {hasRisk ? (
              <>
                <strong>{risk.riskCategory} ({Math.round(risk.confidence * 100)}% Confidence)</strong>
                {risk.recommendation && <p>{risk.recommendation}</p>}
                <small>Estimates can use default scores when assessments are missing.</small>
              </>
            ) : <p>{risk === undefined ? 'Calculating risk…' : 'Risk prediction unavailable.'}</p>}
          </div>
          <p>Semester GPA <strong>{data.semesterGpa ?? 'Not yet graded'}</strong></p>
          <button className="btn btn-secondary" onClick={() => onNavigate('results')}>Semester results</button>
        </section>
      </div>
    </div>
  );
}
