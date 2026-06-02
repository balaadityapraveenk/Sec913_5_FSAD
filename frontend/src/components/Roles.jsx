import React, { useState, useEffect } from 'react';
import { apibaseurl, callApi } from '../lib';
import './Roles.css';

const Roles = ({ token }) => {
    const [roles, setRoles] = useState([]);
    const [newRoleName, setNewRoleName] = useState("");
    const [newMenuName, setNewMenuName] = useState("");
    const [allMenus, setAllMenus] = useState([]);
    const [selectedRole, setSelectedRole] = useState("");
    const [roleMenus, setRoleMenus] = useState([]);
    const [editingRoleId, setEditingRoleId] = useState(null);
    const [editingRoleName, setEditingRoleName] = useState("");

    useEffect(() => {
        loadRoles();
        loadMenus();
    }, []);

    function loadRoles() {
        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200) {
                setRoles(res.data);
            }
        });
    }

    function loadMenus() {
        callApi("GET", apibaseurl + "/authservice/menus", null, null, (res) => {
            if (res.code === 200) {
                setAllMenus(res.data);
            }
        });
    }

    function handleAddRole() {
        if (!newRoleName) return;
        callApi("POST", apibaseurl + "/authservice/addRole", { rolename: newRoleName }, null, (res) => {
            if (res.code === 200) {
                setNewRoleName("");
                loadRoles();
            } else {
                alert(res.message);
            }
        });
    }

    function handleDeleteRole(roleId) {
        if (!window.confirm("Are you sure you want to delete this role?")) return;
        callApi("POST", apibaseurl + "/authservice/deleteRole", { roleId }, null, (res) => {
            if (res.code === 200) {
                loadRoles();
            } else {
                alert(res.message);
            }
        });
    }

    function handleEditStart(role) {
        setEditingRoleId(role.role);
        setEditingRoleName(role.rolename);
    }

    function handleEditSave() {
        if (!editingRoleName) return;
        callApi("POST", apibaseurl + "/authservice/updateRole", { role: editingRoleId, rolename: editingRoleName }, null, (res) => {
            if (res.code === 200) {
                setEditingRoleId(null);
                setEditingRoleName("");
                loadRoles();
            } else {
                alert(res.message);
            }
        });
    }

    function handleEditCancel() {
        setEditingRoleId(null);
        setEditingRoleName("");
    }

    function handleAddMenu() {
        if (!newMenuName) return;
        callApi("POST", apibaseurl + "/authservice/addMenu", { menu: newMenuName }, null, (res) => {
            if (res.code === 200) {
                setNewMenuName("");
                loadMenus();
            } else {
                alert(res.message);
            }
        });
    }

    function handleRoleSelect(e) {
        const roleId = e.target.value;
        setSelectedRole(roleId);
        if (roleId) {
            callApi("GET", apibaseurl + `/authservice/roleMenus?roleId=${roleId}`, null, null, (res) => {
                if (res.code === 200) {
                    setRoleMenus(res.data.map(m => m.mid || m[0]));
                }
            });
        } else {
            setRoleMenus([]);
        }
    }

    function handleMenuToggle(menuId) {
        setRoleMenus(prev => 
            prev.includes(menuId) ? prev.filter(id => id !== menuId) : [...prev, menuId]
        );
    }

    function handleSaveMappings() {
        if (!selectedRole) return;
        callApi("POST", apibaseurl + "/authservice/updateRoleMenus", { roleId: selectedRole, menuIds: roleMenus }, null, (res) => {
            alert(res.message);
        });
    }

    return (
        <div className="roles-container">
            <fieldset className="section-box">
                <legend className="section-title">Role Management</legend>
                <div className="section-content">
                    <label className="input-label">Roles</label>
                    <input 
                        type="text" 
                        value={newRoleName} 
                        onChange={e => setNewRoleName(e.target.value)} 
                        className="text-input"
                    />
                    <button className="action-btn" onClick={handleAddRole}>Add Role</button>
                </div>
                <div className="display-list">
                    <h4 className="list-title">Existing Roles</h4>
                    <ul className="roles-crud-list">
                        {roles.map(r => (
                            <li key={r.role} className="role-crud-item">
                                {editingRoleId === r.role ? (
                                    <div className="role-edit-form">
                                        <input 
                                            type="text" 
                                            value={editingRoleName} 
                                            onChange={e => setEditingRoleName(e.target.value)} 
                                            className="text-input" 
                                            style={{ minWidth: '150px' }}
                                        />
                                        <button className="action-btn small-btn" onClick={handleEditSave}>Save</button>
                                        <button className="action-btn small-btn cancel-btn" onClick={handleEditCancel}>Cancel</button>
                                    </div>
                                ) : (
                                    <div className="role-display-row">
                                        <span className="role-name-text"><strong>{r.role}</strong> - {r.rolename}</span>
                                        <div className="role-actions">
                                            <button className="action-btn small-btn" onClick={() => handleEditStart(r)}>Edit</button>
                                            <button className="action-btn small-btn delete-btn" onClick={() => handleDeleteRole(r.role)}>Delete</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </fieldset>

            <fieldset className="section-box">
                <legend className="section-title">Menu Management</legend>
                <div className="section-content">
                    <label className="input-label">Menu</label>
                    <input 
                        type="text" 
                        value={newMenuName} 
                        onChange={e => setNewMenuName(e.target.value)} 
                        className="text-input"
                    />
                    <button className="action-btn" onClick={handleAddMenu}>Add</button>
                </div>
            </fieldset>

            <fieldset className="section-box">
                <legend className="section-title">Role-Menu Mapping</legend>
                <div className="section-content map-section">
                    <div className="map-left">
                        <label className="input-label map-label">Map Menu with Roles</label>
                        <select className="role-dropdown" value={selectedRole} onChange={handleRoleSelect}>
                            <option value="" disabled>Select Role</option>
                            {roles.map(r => (
                                <option key={r.role} value={r.role}>{r.rolename}</option>
                            ))}
                        </select>
                    </div>
                    <div className="map-right">
                        <div className="menu-checkboxes">
                            {allMenus.map(m => (
                                <label key={m.mid} className="checkbox-item">
                                    <input 
                                        type="checkbox" 
                                        checked={roleMenus.includes(m.mid)} 
                                        onChange={() => handleMenuToggle(m.mid)} 
                                    />
                                    {m.menu}
                                </label>
                            ))}
                        </div>
                        <button className="action-btn map-add-btn" onClick={handleSaveMappings}>Add</button>
                    </div>
                </div>
            </fieldset>
        </div>
    );
};

export default Roles;
