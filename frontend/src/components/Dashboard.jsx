import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { apibaseurl, callApi } from '../lib';

const Dashboard = ({ fullname, userRole, menuList, onNavigate }) => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    const [stats, setStats] = useState({
        tasks: '—',
        users: '—',
        roles: '—',
        menus: '—'
    });
    const [rolesList, setRolesList] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        // Load counts silently
        callApi("GET", apibaseurl + "/tasks/list", null, null, (res) => {
            let data = Array.isArray(res) ? res : res.data;
            if (data) setStats(s => ({ ...s, tasks: data.length }));
        }, token, true);

        callApi("GET", apibaseurl + "/authservice/listusers", null, null, (res) => {
            if (res.code === 200 && res.data) setStats(s => ({ ...s, users: res.data.length }));
        }, token, true);

        callApi("GET", apibaseurl + "/authservice/roles", null, null, (res) => {
            if (res.code === 200 && res.data) {
                setStats(s => ({ ...s, roles: res.data.length }));
                setRolesList(res.data);
            }
        }, token, true);

        callApi("GET", apibaseurl + "/authservice/menus", null, null, (res) => {
            if (res.code === 200 && res.data) setStats(s => ({ ...s, menus: res.data.length }));
        }, token, true);
    }, []);

    const STAT_CARDS = [
        {
            id: 'tasks',
            label: 'Total Tasks',
            value: stats.tasks,
            icon: '✅',
            color: 'purple',
            desc: 'Across all users'
        },
        {
            id: 'users',
            label: 'Registered Users',
            value: stats.users,
            icon: '👥',
            color: 'blue',
            desc: 'Active accounts'
        },
        {
            id: 'roles',
            label: 'Roles Defined',
            value: stats.roles,
            icon: '🛡️',
            color: 'teal',
            desc: 'Permission groups'
        },
        {
            id: 'menus',
            label: 'Menu Items',
            value: stats.menus,
            icon: '📋',
            color: 'rose',
            desc: 'Navigation entries'
        },
    ];

    const QUICK_LINKS = [
        { label: 'Manage Roles',    menu: 'Roles',        icon: '🛡️', desc: 'Add, edit or delete roles' },
        { label: 'Manage Users',   menu: 'User Manager',  icon: '👥', desc: 'View all registered users' },
        { label: 'My Tasks',       menu: 'My Tasks',      icon: '✅', desc: 'Add and track your project tasks' },
        { label: 'Task Board',     menu: 'Task Manager',  icon: '✅', desc: 'Create and track tasks' },
        { label: 'View Reports',   menu: 'Reports',       icon: '📊', desc: 'View system analytics and task metrics' },
    ];

    const allowedMenuNames = menuList.map(m => m.menu || (Array.isArray(m) ? m[1] : ''));

    const displayRoleName = rolesList.find(r => String(r.role) === String(userRole))?.rolename || userRole || '…';

    return (
        <div className="dashboard">

            {/* ── WELCOME BANNER ── */}
            <div className="dash-banner">
                <div className="dash-banner-text">
                    <p className="dash-greeting">{greeting} 👋</p>
                    <h1 className="dash-name">{fullname || 'Welcome back'}</h1>
                    <p className="dash-sub">
                        You're logged in as <span className="dash-role-tag">{displayRoleName}</span>.
                        Here's a quick overview of your workspace.
                    </p>
                </div>
                <div className="dash-banner-art">
                    <div className="dash-orb dash-orb-1" />
                    <div className="dash-orb dash-orb-2" />
                    <div className="dash-orb dash-orb-3" />
                </div>
            </div>

            {/* ── STAT CARDS ── */}
            <div className="dash-stats">
                {STAT_CARDS.map(card => (
                    <div key={card.id} className={`dash-stat-card dash-stat-${card.color}`}>
                        <div className="dash-stat-icon">{card.icon}</div>
                        <div className="dash-stat-info">
                            <div className="dash-stat-value">{card.value}</div>
                            <div className="dash-stat-label">{card.label}</div>
                            <div className="dash-stat-desc">{card.desc}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── QUICK LINKS ── */}
            <div className="dash-section-title">Quick Access</div>
            <div className="dash-quick">
                {QUICK_LINKS.filter(l => allowedMenuNames.includes(l.menu)).map(link => (
                    <button
                        key={link.menu}
                        className="dash-quick-card"
                        onClick={() => onNavigate(link.menu)}
                    >
                        <span className="dash-quick-icon">{link.icon}</span>
                        <div>
                            <div className="dash-quick-label">{link.label}</div>
                            <div className="dash-quick-desc">{link.desc}</div>
                        </div>
                        <span className="dash-quick-arrow">→</span>
                    </button>
                ))}
            </div>

            {/* ── SYSTEM INFO ── */}
            <div className="dash-section-title">System Info</div>
            <div className="dash-info-grid">
                <div className="dash-info-item">
                    <span className="dash-info-key">App</span>
                    <span className="dash-info-val">MicroTaskHub</span>
                </div>
                <div className="dash-info-item">
                    <span className="dash-info-key">Version</span>
                    <span className="dash-info-val">1.0.0</span>
                </div>
                <div className="dash-info-item">
                    <span className="dash-info-key">Role</span>
                    <span className="dash-info-val">{displayRoleName}</span>
                </div>
                <div className="dash-info-item">
                    <span className="dash-info-key">Session</span>
                    <span className="dash-info-val">Active ✅</span>
                </div>
                <div className="dash-info-item">
                    <span className="dash-info-key">Date</span>
                    <span className="dash-info-val">{new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
                </div>
                <div className="dash-info-item">
                    <span className="dash-info-key">Time</span>
                    <span className="dash-info-val">{new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}</span>
                </div>
            </div>

        </div>
    );
};

export default Dashboard;
