import React, { useState, useEffect } from 'react';
import './TaskManager.css';
import { apibaseurl, callApi } from '../lib';

const TaskManager = ({ token, userRole }) => {
    const [tasks, setTasks] = useState([]);
    const [unassignedTasks, setUnassignedTasks] = useState([]);
    const [activeTab, setActiveTab] = useState('my');
    const [message, setMessage] = useState('');
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    
    // Form States
    const [taskData, setTaskData] = useState({
        name: '',
        desc: '',
        assignedBy: '',
        assignedRole: '',
        status: 'Not Started',
        priority: 'Medium',
        dueDate: '',
        remarks: ''
    });

    useEffect(() => {
        loadTasks();
        loadUnassignedTasks();
        loadUsers();
        loadRoles();
    }, [userRole]);

    const loadUsers = () => {
        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200) {
                setUsers(res.data);
            }
        }, token);
    };

    const loadRoles = () => {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200) {
                setRoles(res.data);
            }
        }, token);
    };

    const loadTasks = () => {
        let url = apibaseurl + "/tasks/list";
        if (userRole && userRole !== 3) {
            url += "?role=" + userRole;
        }
        callApi("GET", url, null, null, (res) => {
            if (Array.isArray(res)) {
                setTasks(res);
            } else if (res.code === 200) {
                setTasks(res.data);
            } else {
                setMessage(res.message || "Failed to load tasks");
            }
        }, token);
    };

    const loadUnassignedTasks = () => {
        callApi("GET", apibaseurl + "/tasks/unassigned", null, null, (res) => {
            if (res.code === 200) {
                setUnassignedTasks(res.data);
            }
        }, token, true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setTaskData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        if (!taskData.name.trim() || !taskData.desc.trim()) {
            setMessage('Task name and description are required');
            return;
        }

        const payload = {
            ...taskData,
            createdAt: new Date().toLocaleString('en-IN', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            })
        };

        callApi("POST", apibaseurl + "/tasks/add", payload, null, (res) => {
            if (res.id || res.code === 200) {
                setMessage('Task added successfully');
                setTaskData({
                    name: '',
                    desc: '',
                    assignedBy: '',
                    assignedRole: '',
                    status: 'Not Started',
                    priority: 'Medium',
                    dueDate: '',
                    remarks: ''
                });
                loadTasks();
                loadUnassignedTasks();
            } else {
                setMessage('Failed to add task');
            }
        }, token);
    };

    const handleDeleteTask = (id) => {
        callApi("DELETE", apibaseurl + `/tasks/delete/${id}`, null, null, (res) => {
            setMessage('Task deleted successfully');
            loadTasks();
            loadUnassignedTasks();
        }, token);
    };

    const handleCompleteTask = (task) => {
        const updatedTask = { ...task, status: 'Completed' };
        callApi("POST", apibaseurl + "/tasks/add", updatedTask, null, (res) => {
            if (res.id || res.code === 200) {
                setMessage('Task marked as completed');
                loadTasks();
                loadUnassignedTasks();
            } else {
                setMessage('Failed to complete task');
            }
        }, token);
    };

    const getRoleName = (roleId) => {
        const role = roles.find(r => r.role == roleId);
        return role ? role.rolename : 'None';
    };

    const renderTable = (data, showActions) => (
        <div className="table-container">
            <table className="tasks-table">
                <thead>
                    <tr>
                        <th>Task ID</th>
                        <th>Task Name</th>
                        <th>Description</th>
                        <th>Created At</th>
                        <th>Assigned By</th>
                        <th>Assigned Role</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Due Date</th>
                        <th>Remarks</th>
                        {showActions && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {data && data.length > 0 ? (
                        data.map((t, index) => (
                            <tr key={index}>
                                <td>TASK-{t.id.toString().padStart(3, '0')}</td>
                                <td>{t.name}</td>
                                <td>{t.desc}</td>
                                <td>{t.createdAt || '—'}</td>
                                <td>{t.assignedBy || '—'}</td>
                                <td><span className="role-badge">{getRoleName(t.assignedRole) || 'Unassigned'}</span></td>
                                <td><span className={`status-badge ${t.status.replace(/\s+/g, '-').toLowerCase()}`}>{t.status}</span></td>
                                <td>{t.priority}</td>
                                <td>{t.dueDate || '—'}</td>
                                <td>{t.remarks || '—'}</td>
                                {showActions && (
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {t.status !== 'Completed' && (
                                                <button className="complete-btn" onClick={() => handleCompleteTask(t)}>Complete</button>
                                            )}
                                            <button className="delete-btn" onClick={() => handleDeleteTask(t.id)}>Delete</button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={showActions ? "11" : "10"} style={{ textAlign: "center" }}>No tasks found</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="task-manager">
            <h2>Task Manager {userRole !== 3 && <span className="role-tag">(Role: {getRoleName(userRole)})</span>}</h2>
            {message && <div className="message">{message}</div>}

            {/* Add form for Admin / Manager */}
            {(userRole === 3 || userRole === 2) && (
                <form className="add-task-form" onSubmit={handleAddTask}>
                    <div className="form-row">
                        <div className="form-group">
                            <input type="text" name="name" value={taskData.name} onChange={handleInputChange} placeholder="Enter task name" />
                        </div>
                        <div className="form-group">
                            <input type="text" name="desc" value={taskData.desc} onChange={handleInputChange} placeholder="Enter task description" />
                        </div>
                        <div className="form-group">
                            <select name="assignedBy" value={taskData.assignedBy} onChange={handleInputChange}>
                                <option value="">Assigned by</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.fullname}>{u.fullname}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <select name="assignedRole" value={taskData.assignedRole} onChange={handleInputChange}>
                                <option value="">Assign to Role</option>
                                {roles.map(r => (
                                    <option key={r.role} value={r.role}>{r.rolename}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <select name="status" value={taskData.status} onChange={handleInputChange}>
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <select name="priority" value={taskData.priority} onChange={handleInputChange}>
                                <option value="Low">Low Priority</option>
                                <option value="Medium">Medium Priority</option>
                                <option value="High">High Priority</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <input type="date" name="dueDate" value={taskData.dueDate} onChange={handleInputChange} />
                        </div>
                        <div className="form-group">
                            <input type="text" name="remarks" value={taskData.remarks} onChange={handleInputChange} placeholder="Status remarks" />
                        </div>
                        <button type="submit" className="add-btn">Add Task</button>
                    </div>
                </form>
            )}

            {/* Tab bar */}
            <div className="task-tabs">
                <button
                    className={`task-tab ${activeTab === 'my' ? 'active' : ''}`}
                    onClick={() => setActiveTab('my')}
                >
                    {userRole === 3 ? 'All Tasks' : 'My Tasks'}
                    <span className="tab-count">{tasks.length}</span>
                </button>
                <button
                    className={`task-tab ${activeTab === 'unassigned' ? 'active' : ''}`}
                    onClick={() => setActiveTab('unassigned')}
                >
                    Unassigned
                    <span className="tab-count unassigned-count">{unassignedTasks.length}</span>
                </button>
            </div>

            {activeTab === 'my'
                ? renderTable(tasks, userRole === 3)
                : renderTable(unassignedTasks, userRole === 3)
            }
        </div>
    );
};

export default TaskManager;
