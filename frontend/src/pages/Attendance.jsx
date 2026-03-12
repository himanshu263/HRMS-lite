import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { attendanceAPI, employeeAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [attendanceStatus, setAttendanceStatus] = useState('Present');

  // Filters
  const [filterEmployee, setFilterEmployee] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (filterEmployee) params.employee = filterEmployee;
      if (filterDate) params.date = filterDate;
      if (filterStatus) params.status = filterStatus;
      const response = await attendanceAPI.getAll(params);
      setRecords(response.data.results || response.data);
    } catch (err) {
      setError(err.formattedMessage || 'Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [filterEmployee, filterDate, filterStatus]);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data.results || response.data);
    } catch (err) {
      console.error('Failed to load employees', err);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) {
      toast.error('Please select an employee.');
      return;
    }
    if (!attendanceDate) {
      toast.error('Please select a date.');
      return;
    }

    try {
      setSubmitting(true);
      await attendanceAPI.create({
        employee: parseInt(selectedEmployee),
        date: attendanceDate,
        status: attendanceStatus,
      });
      toast.success('Attendance marked successfully!');
      setSelectedEmployee('');
      setShowForm(false);
      fetchRecords();
    } catch (err) {
      toast.error(err.formattedMessage || 'Failed to mark attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => {
    setFilterEmployee('');
    setFilterDate('');
    setFilterStatus('');
  };

  const hasFilters = filterEmployee || filterDate || filterStatus;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-actions">
          <div>
            <h2>Attendance</h2>
            <p>Track and manage daily attendance records</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
            id="mark-attendance-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {showForm ? 'Hide Form' : 'Mark Attendance'}
          </button>
        </div>
      </div>

      {/* Mark Attendance Form */}
      {showForm && (
        <div className="card animate-in" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 style={{ marginBottom: 'var(--space-lg)', fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>
            Mark Attendance
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'end' }}>
              <div className="form-group">
                <label className="form-label">Employee *</label>
                <select
                  className="form-select"
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  id="select-employee"
                >
                  <option value="">Select an employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employee_id} — {emp.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  className="form-input"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  id="input-attendance-date"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Status *</label>
                <select
                  className="form-select"
                  value={attendanceStatus}
                  onChange={(e) => setAttendanceStatus(e.target.value)}
                  id="select-status"
                >
                  <option value="Present">Present ✅</option>
                  <option value="Absent">Absent ❌</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-sm)' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-attendance-btn">
                {submitting ? 'Marking...' : 'Mark Attendance'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar" style={{ marginBottom: 'var(--space-lg)' }}>
        <select
          className="form-select"
          value={filterEmployee}
          onChange={(e) => setFilterEmployee(e.target.value)}
          id="filter-employee"
        >
          <option value="">All Employees</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.employee_id} — {emp.full_name}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="form-input"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          placeholder="Filter by date"
          id="filter-date"
        />
        <select
          className="form-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          id="filter-status"
          style={{ minWidth: '140px' }}
        >
          <option value="">All Status</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
        {hasFilters && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>

      {/* Error */}
      {error && <ErrorState message={error} onRetry={fetchRecords} />}

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading attendance records..." />
      ) : records.length === 0 ? (
        <div className="table-container">
          <EmptyState
            icon="📅"
            title={hasFilters ? 'No matching records' : 'No attendance records'}
            message={
              hasFilters
                ? 'Try adjusting your filters to find records.'
                : 'Mark attendance for employees to see records here.'
            }
            action={
              hasFilters ? (
                <button className="btn btn-ghost" onClick={clearFilters}>Clear Filters</button>
              ) : (
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                  Mark Attendance
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="table-container animate-in">
          <div className="table-header">
            <h3>{records.length} Record{records.length !== 1 ? 's' : ''}</h3>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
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
        </div>
      )}
    </div>
  );
}

export default Attendance;
