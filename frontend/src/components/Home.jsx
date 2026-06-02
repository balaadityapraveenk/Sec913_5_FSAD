import React, { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import Roles from './Roles';
import UserManager from './UserManager';
import TaskManager from './TaskManager';
import MyTasks from './MyTasks';
import Dashboard from './Dashboard';
import Reports from './Reports';
import JwtUtility from './JwtUtility';

// Maps a menu name to a relevant emoji icon
const MENU_ICONS = {
    'dashboard':    '🏠',
    'roles':        '🛡️',
    'user manager': '👥',
    'task manager': '✅',
    'my tasks':     '✅',
    'tasks':        '✅',
    'users':        '👤',
    'settings':     '⚙️',
    'reports':      '📊',
    'analytics':    '📈',
    'profile':      '👤',
    'menus':        '📋',
    'logs':         '📝',
    'notifications':'🔔',
    'jwt utility':  '🔑',
};

// Maps a menu name to a short description of its function
const MENU_DESC = {
    'dashboard':    'Overview & stats',
    'roles':        'Manage permissions',
    'user manager': 'View all users',
    'task manager': 'Create & track tasks',
    'my tasks':     'Your project work',
    'tasks':        'Create & track tasks',
    'users':        'User accounts',
    'settings':     'App configuration',
    'reports':      'View reports',
    'analytics':    'Data insights',
    'profile':      'Your account',
    'menus':        'Navigation items',
    'logs':         'Activity history',
    'notifications':'Alerts & updates',
    'jwt utility':  'Test & analyze JWTs',
};

function menuIcon(name = '') {
    const key = name.toLowerCase();
    for (const [k, v] of Object.entries(MENU_ICONS)) {
        if (key.includes(k)) return v;
    }
    return '📌';
}

function menuDesc(name = '') {
    const key = name.toLowerCase();
    for (const [k, v] of Object.entries(MENU_DESC)) {
        if (key.includes(k)) return v;
    }
    return 'Open module';
}

const Home = () => {
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [token, setToken] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [selectedMenu, setSelectedMenu] = useState("Dashboard");
    const [userRole, setUserRole] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(()=>{
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(!token)
            logout();
        else{
            setToken(token);
            setIsProgress(true);
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, token);
        }
    }, []);

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setUserRole(res.role);
        
        let menus = res.menulist || [];
        const hasRoles = menus.some(m => m.menu === "Roles" || (Array.isArray(m) && m[1] === "Roles"));
        if (!hasRoles) {
            menus.push({ mid: 999, menu: "Roles", icon: "dashboard.png" });
        }
        const hasReports = menus.some(m => m.menu === "Reports" || (Array.isArray(m) && m[1] === "Reports"));
        if (!hasReports) {
            menus.push({ mid: 1000, menu: "Reports", icon: "dashboard.png" });
        }
        const hasMyTasks = menus.some(m => m.menu === "My Tasks" || (Array.isArray(m) && m[1] === "My Tasks"));
        if (!hasMyTasks) {
            menus.push({ mid: 1001, menu: "My Tasks", icon: "mytask.png" });
        }
        const hasJwt = menus.some(m => m.menu === "JWT Utility" || (Array.isArray(m) && m[1] === "JWT Utility"));
        if (!hasJwt) {
            menus.push({ mid: 1002, menu: "JWT Utility", icon: "dashboard.png" });
        }
        setMenuList(menus);
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    function renderContent() {
        switch(selectedMenu) {
            case "Roles":        return <Roles token={token} />;
            case "User Manager": return <UserManager token={token} />;
            case "Task Manager": return <TaskManager token={token} userRole={userRole} />;
            case "My Tasks":     return <MyTasks token={token} fullname={fullname} userRole={userRole} />;
            case "Reports":      return <Reports token={token} />;
            case "JWT Utility":  return <JwtUtility token={token} />;
            default:             return <Dashboard fullname={fullname} userRole={userRole} menuList={menuList} onNavigate={setSelectedMenu} />;
        }
    }

    const SUPPORTED_MENUS = ["Dashboard", "Roles", "User Manager", "Task Manager", "My Tasks", "Reports", "JWT Utility"];

    const allMenus = [
        { key: "Dashboard", label: "Dashboard" },
        ...menuList
            .map(m => ({ key: m.menu || (Array.isArray(m) ? m[1] : ''), label: m.menu || (Array.isArray(m) ? m[1] : 'Unknown') }))
            .filter(m => m.key !== 'Dashboard' && SUPPORTED_MENUS.includes(m.key))
    ];

    return (
        <div className='home'>
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='home-header-time' style={{ flex: 1, textAlign: 'center', fontWeight: '600', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
                    {currentTime.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} • {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {allMenus.map(({ key, label }) => (
                            <li
                                key={key}
                                onClick={() => setSelectedMenu(key)}
                                className={selectedMenu === key ? 'active' : ''}
                            >
                                <span className="menu-emoji">{menuIcon(label)}</span>
                                <span className="menu-text">
                                    <span className="menu-label">{label}</span>
                                    <span className="menu-desc">{menuDesc(label)}</span>
                                </span>
                                {selectedMenu === key && <span className="menu-active-dot" />}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    {renderContent()}
                </div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
