import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState({ status: '', priority: '', search: '' });
  const [page, setPage] = useState(1);

  const clearMessages = () => {
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filter.status) params.status = filter.status;
      if (filter.priority) params.priority = filter.priority;
      if (filter.search) params.search = filter.search;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.data.tasks);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
      clearMessages();
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (taskData) => {
    try {
      await api.post('/tasks', taskData);
      setSuccess('Task created successfully!');
      setShowForm(false);
      setPage(1);
      fetchTasks();
      clearMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
      clearMessages();
    }
  };

  const handleUpdate = async (taskData) => {
    try {
      await api.put(`/tasks/${editingTask._id}`, taskData);
      setSuccess('Task updated successfully!');
      setEditingTask(null);
      setShowForm(false);
      fetchTasks();
      clearMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
      clearMessages();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setSuccess('Task deleted successfully!');
      fetchTasks();
      clearMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
      clearMessages();
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const handleFilterChange = (e) => {
    setFilter({ ...filter, [e.target.name]: e.target.value });
    setPage(1);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome, {user?.name}! {user?.role === 'admin' && <span className="admin-badge">Admin</span>}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(!showForm); }}>
          {showForm ? 'Close Form' : '+ New Task'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showForm && (
        <div className="form-section">
          <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
          <TaskForm
            onSubmit={editingTask ? handleUpdate : handleCreate}
            initialData={editingTask}
            onCancel={handleCancelForm}
          />
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          name="search"
          placeholder="Search tasks..."
          value={filter.search}
          onChange={handleFilterChange}
          className="search-input"
        />
        <select name="status" value={filter.status} onChange={handleFilterChange}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select name="priority" value={filter.priority} onChange={handleFilterChange}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks found</h3>
          <p>Create your first task to get started!</p>
        </div>
      ) : (
        <>
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.current} of {pagination.pages} ({pagination.total} tasks)
              </span>
              <button
                className="btn btn-outline btn-sm"
                disabled={page >= pagination.pages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
