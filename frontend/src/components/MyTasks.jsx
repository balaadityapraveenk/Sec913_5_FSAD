import React, { useEffect, useMemo, useState } from 'react';
import './MyTasks.css';
import { apibaseurl, callApi } from '../lib';

const EMPTY_TASK = {
    name: '',
    desc: '',
    assignedBy: '',
    assignedRole: '',
    status: 'Not Started',
    priority: 'Medium',
    dueDate: '',
    remarks: ''
};

const MyTasks = ({ token, fullname, userRole }) => {
    const [tasks, setTasks] = useState([]);
    const [message, setMessage] = useState('');
    const [taskData, setTaskData] = useState(EMPTY_TASK);

    useEffect(() => {
        setTaskData(prev => ({
            ...prev,
            assignedBy: fullname || prev.assignedBy,
            assignedRole: userRole || prev.assignedRole
        }));
    }, [fullname, userRole]);

    useEffect(() => {
        loadTasks();
    }, [token, userRole]);

    const loadTasks = () => {
        if (!token) return;

        callApi('GET', apibaseurl + '/tasks/my', null, null, (res) => {
            const data = Array.isArray(res) ? res : res.data;
            if (Array.isArray(data)) {
                setTasks(data);
                setMessage('');
            } else {
                setMessage(res.message || 'Unable to load your tasks');
            }
        }, token);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setTaskData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setTaskData({
            ...EMPTY_TASK,
            assignedBy: fullname || '',
            assignedRole: userRole || ''
        });
    };

    const addTask = (e) => {
        e.preventDefault();

        if (!taskData.name.trim() || !taskData.desc.trim()) {
            setMessage('Task title and description are required');
            return;
        }

        const payload = {
            ...taskData,
            assignedBy: taskData.assignedBy || fullname || 'Self',
            assignedRole: taskData.assignedRole || userRole || '',
            createdAt: new Date().toLocaleString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        callApi('POST', apibaseurl + '/tasks/my/add', payload, null, (res) => {
            if (res.id || res.code === 200) {
                setMessage('Task added to your list');
                resetForm();
                loadTasks();
            } else {
                setMessage(res.message || 'Failed to add task');
            }
        }, token);
    };

    const updateStatus = (task, status) => {
        callApi('POST', apibaseurl + '/tasks/my/add', { ...task, status }, null, (res) => {
            if (res.id || res.code === 200) {
                setMessage('Task status updated');
                loadTasks();
            } else {
                setMessage(res.message || 'Failed to update task');
            }
        }, token);
    };

    const progress = useMemo(() => {
        const total = tasks.length;
        const completed = tasks.filter(task => task.status === 'Completed').length;
        const inProgress = tasks.filter(task => task.status === 'In Progress').length;
        const percent = total ? Math.round((completed / total) * 100) : 0;

        return { total, completed, inProgress, percent };
    }, [tasks]);

    return (
        <div className="my-tasks">
            <div className="my-tasks-header">
                <div>
                    <p className="my-tasks-kicker">Project work tracker</p>
                    <h2>My Tasks</h2>
                </div>
                <div className="my-tasks-progress">
                    <span>{progress.percent}%</span>
                    <div className="progress-track">
                        <div style={{ width: `${progress.percent}%` }} />
                    </div>
                </div>
            </div>

            {message && <div className="message">{message}</div>}

            <div className="task-summary-grid">
                <div className="task-summary-item">
                    <span>Total</span>
                    <strong>{progress.total}</strong>
                </div>
                <div className="task-summary-item">
                    <span>In Progress</span>
                    <strong>{progress.inProgress}</strong>
                </div>
                <div className="task-summary-item">
                    <span>Completed</span>
                    <strong>{progress.completed}</strong>
                </div>
            </div>

            <form className="my-task-form" onSubmit={addTask}>
                <input
                    type="text"
                    name="name"
                    value={taskData.name}
                    onChange={handleInputChange}
                    placeholder="Task title"
                />
                <input
                    type="text"
                    name="desc"
                    value={taskData.desc}
                    onChange={handleInputChange}
                    placeholder="What needs to be done?"
                />
                <select name="priority" value={taskData.priority} onChange={handleInputChange}>
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Urgent">Urgent</option>
                </select>
                <input type="date" name="dueDate" value={taskData.dueDate} onChange={handleInputChange} />
                <input
                    type="text"
                    name="remarks"
                    value={taskData.remarks}
                    onChange={handleInputChange}
                    placeholder="Notes or blockers"
                />
                <button type="submit">Add Task</button>
            </form>

            <div className="my-task-list">
                {tasks.length > 0 ? tasks.map(task => (
                    <div className="my-task-card" key={task.id || `${task.name}-${task.createdAt}`}>
                        <div className="task-card-main">
                            <div>
                                <span className={`priority-dot ${task.priority?.toLowerCase() || 'medium'}`} />
                                <h3>{task.name}</h3>
                            </div>
                            <p>{task.desc}</p>
                            <div className="task-meta">
                                <span>Due: {task.dueDate || 'No date'}</span>
                                <span>{task.remarks || 'No remarks'}</span>
                            </div>
                        </div>
                        <div className="task-card-actions">
                            <select value={task.status || 'Not Started'} onChange={(e) => updateStatus(task, e.target.value)}>
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                            <span className={`status-pill ${(task.status || 'Not Started').replace(/\s+/g, '-').toLowerCase()}`}>
                                {task.status || 'Not Started'}
                            </span>
                        </div>
                    </div>
                )) : (
                    <div className="empty-tasks">No tasks yet. Add your first project task above.</div>
                )}
            </div>
        </div>
    );
};

export default MyTasks;
