const priorityColors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };
const statusLabels = { pending: 'Pending', 'in-progress': 'In Progress', completed: 'Completed' };

const TaskCard = ({ task, onEdit, onDelete }) => {
  const formatDate = (date) => {
    if (!date) return 'No due date';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  return (
    <div className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}>
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <span
          className="priority-badge"
          style={{ backgroundColor: priorityColors[task.priority] }}
        >
          {task.priority}
        </span>
      </div>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-meta">
        <span className={`status-badge status-${task.status}`}>
          {statusLabels[task.status]}
        </span>
        <span className="task-date">{formatDate(task.dueDate)}</span>
      </div>
      <div className="task-actions">
        <button className="btn btn-sm btn-outline" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn btn-sm btn-danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </div>
  );
};

export default TaskCard;
