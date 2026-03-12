import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { employeeAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ConfirmDialog from '../components/ConfirmDialog';

const initialFormData = {
  employee_id: '',
  full_name: '',
  email: '',
  department: '',
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (search) params.search = search;
      const response = await employeeAPI.getAll(params);
      setEmployees(response.data.results || response.data);
    } catch (err) {
      setError(err.formattedMessage || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const debounce = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(debounce);
  }, [fetchEmployees]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.employee_id.trim()) errors.employee_id = 'Employee ID is required';
    if (!formData.full_name.trim()) errors.full_name = 'Full name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email';
    }
    if (!formData.department.trim()) errors.department = 'Department is required';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      await employeeAPI.create(formData);
      toast.success('Employee added successfully!');
      setShowModal(false);
      setFormData(initialFormData);
      setFormErrors({});
      fetchEmployees();
    } catch (err) {
      if (err.fieldErrors) {
        const mapped = {};
        for (const [field, msgs] of Object.entries(err.fieldErrors)) {
          mapped[field] = msgs[0];
        }
        setFormErrors(mapped);
      }
      toast.error(err.formattedMessage || 'Failed to add employee.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await employeeAPI.delete(deleteTarget.id);
      toast.success(`Employee "${deleteTarget.full_name}" deleted.`);
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.formattedMessage || 'Failed to delete employee.');
    } finally {
      setDeleting(false);
    }
  };

  const openAddModal = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setShowModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-actions">
          <div>
            <h2>Employees</h2>
            <p>Manage your team members</p>
          </div>
          <button className="btn btn-primary" onClick={openAddModal} id="add-employee-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Employee
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="filters-bar" style={{ marginBottom: 'var(--space-lg)' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Search by name, ID, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="search-employees"
          style={{ maxWidth: '360px' }}
        />
      </div>

      {/* Error */}
      {error && <ErrorState message={error} onRetry={fetchEmployees} />}

      {/* Loading */}
      {loading ? (
        <LoadingSpinner message="Loading employees..." />
      ) : employees.length === 0 ? (
        <div className="table-container">
          <EmptyState
            icon="👥"
            title={search ? 'No employees found' : 'No employees yet'}
            message={search ? `No results for "${search}".` : 'Add your first employee to get started.'}
            action={!search && (
              <button className="btn btn-primary" onClick={openAddModal}>Add First Employee</button>
            )}
          />
        </div>
      ) : (
        <div className="table-container animate-in">
          <div className="table-header">
            <h3>{employees.length} Employee{employees.length !== 1 ? 's' : ''}</h3>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Present Days</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      {emp.employee_id}
                    </td>
                    <td style={{ fontWeight: 500 }}>{emp.full_name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp.email}</td>
                    <td>
                      <span className="badge department">{emp.department}</span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--accent-success)', fontWeight: 600 }}>
                        {emp.present_days}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>
                        {' '}/ {emp.attendance_count} days
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteTarget(emp)}
                        title="Delete employee"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Employee</h3>
              <button
                className="btn btn-icon btn-ghost"
                onClick={() => setShowModal(false)}
                style={{ fontSize: '1.25rem' }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Employee ID *</label>
                    <input
                      type="text"
                      name="employee_id"
                      className={`form-input ${formErrors.employee_id ? 'error' : ''}`}
                      placeholder="e.g. EMP001"
                      value={formData.employee_id}
                      onChange={handleInputChange}
                      id="input-employee-id"
                    />
                    {formErrors.employee_id && <p className="form-error">{formErrors.employee_id}</p>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input
                      type="text"
                      name="department"
                      className={`form-input ${formErrors.department ? 'error' : ''}`}
                      placeholder="e.g. Engineering"
                      value={formData.department}
                      onChange={handleInputChange}
                      id="input-department"
                    />
                    {formErrors.department && <p className="form-error">{formErrors.department}</p>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="full_name"
                    className={`form-input ${formErrors.full_name ? 'error' : ''}`}
                    placeholder="e.g. John Doe"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    id="input-full-name"
                  />
                  {formErrors.full_name && <p className="form-error">{formErrors.full_name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-input ${formErrors.email ? 'error' : ''}`}
                    placeholder="e.g. john@company.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    id="input-email"
                  />
                  {formErrors.email && <p className="form-error">{formErrors.email}</p>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-employee-btn">
                  {submitting ? 'Adding...' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete Employee"
          message={`Are you sure you want to delete "${deleteTarget.full_name}"? This will also remove all their attendance records.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          isLoading={deleting}
        />
      )}
    </div>
  );
}

export default Employees;
