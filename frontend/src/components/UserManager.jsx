import React, { useState, useEffect } from 'react';
import './UserManager.css';
import { apibaseurl, callApi } from '../lib';

const UserManager = ({ token }) => {
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = () => {
        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200) {
                setUsers(res.data);
            } else {
                setMessage(res.message || "Failed to load users");
            }
        }, token);
    };

    return (
        <div className="user-manager">
            <h2>User Manager</h2>
            {message && <div className="error-message">{message}</div>}
            
            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Contact No</th>
                            <th>Role ID</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users && users.length > 0 ? (
                            users.map((u, index) => (
                                <tr key={index}>
                                    <td>{u.id}</td>
                                    <td>{u.fullname}</td>
                                    <td>{u.email}</td>
                                    <td>{u.phone}</td>
                                    <td><span className="role-badge">{u.role}</span></td>
                                    <td>
                                        <span className={`status-badge ${u.status === 1 ? 'active-badge' : 'inactive-badge'}`}>
                                            {u.status === 1 ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: "center" }}>No users found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManager;
