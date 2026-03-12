import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getSummary();
      setData(response.data);
    } catch (err) {
      setError(err.formattedMessage || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboard} />;

  const stats = [
    {
      label: 'Total Employees',
      value: data.total_employees,
      icon: '👥',
      variant: 'primary',
    },
    {
      label: 'Present Today',
      value: data.present_today,
      icon: '✅',
      variant: 'success',
    },
    {
      label: 'Absent Today',
      value: data.absent_today,
      icon: '❌',
      variant: 'danger',
    },
    {
      label: 'Not Marked',
      value: data.not_marked_today,
      icon: '⏳',
      variant: 'warning',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Welcome to HRMS Lite — overview of today's HR metrics</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => (
          <div key={i} className={`stat-card ${stat.variant} animate-in`} style={{ animationDelay: `${i * 80}ms` }}>
            <div className={`stat-icon ${stat.variant}`}>{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="table-container animate-in" style={{ animationDelay: '320ms' }}>
        <div className="table-header">
          <h3>Recent Attendance</h3>
          <Link to="/attendance" className="btn btn-ghost btn-sm">View All →</Link>
        </div>
        {data.recent_attendance.length === 0 ? (
          <EmptyState
            icon="📅"
            title="No attendance records yet"
            message="Start marking attendance to see records here."
            action={<Link to="/attendance" className="btn btn-primary btn-sm">Mark Attendance</Link>}
          />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_attendance.map((record) => (
                  <tr key={record.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      {record.employee_id_display}
                    </td>
                    <td style={{ fontWeight: 500 }}>{record.employee_name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{record.date}</td>
                    <td>
                      <span className={`badge ${record.status.toLowerCase()}`}>
                        <span className="badge-dot"></span>
                        {record.status}
                      </span>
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

export default Dashboard;
