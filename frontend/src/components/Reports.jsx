import React, { useState, useEffect } from 'react';
import './Reports.css';
import { apibaseurl, callApi } from '../lib';

const Reports = ({ token }) => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = () => {
        setLoading(true);
        // Admin or whoever views the report gets all tasks, or let's just fetch tasks
        // Assuming /tasks/list returns all tasks if no role is passed (which TasksController does if role parameter is missing)
        callApi("GET", apibaseurl + "/tasks/list", null, null, (res) => {
            if (Array.isArray(res)) {
                setTasks(res);
            } else if (res.code === 200) {
                setTasks(res.data);
            }
            setLoading(false);
        }, token);
    };

    // Derived statistics
    const totalTasks = tasks.length;
    const statusCounts = {
        'Not Started': 0,
        'In Progress': 0,
        'Completed': 0
    };
    const priorityCounts = {
        'Low': 0,
        'Medium': 0,
        'High': 0,
        'Urgent': 0
    };

    tasks.forEach(t => {
        if (statusCounts[t.status] !== undefined) statusCounts[t.status]++;
        if (priorityCounts[t.priority] !== undefined) priorityCounts[t.priority]++;
    });

    // Calculate percentages for progress bars
    const getPercent = (count) => totalTasks === 0 ? 0 : Math.round((count / totalTasks) * 100);

    const completedPct = getPercent(statusCounts['Completed']);
    const progressPct = getPercent(statusCounts['In Progress']);
    const pendingPct = getPercent(statusCounts['Not Started']);

    const p1 = completedPct;
    const p2 = p1 + progressPct;

    const pieStyle = totalTasks === 0 
        ? { background: '#e2e8f0' } 
        : { background: `conic-gradient(#10b981 0% ${p1}%, #3b82f6 ${p1}% ${p2}%, #94a3b8 ${p2}% 100%)` };

    return (
        <div className="reports-container">
            <h2 className="reports-title">System Reports</h2>
            <p className="reports-subtitle">Real-time overview of tasks and performance.</p>

            {loading ? (
                <div className="reports-loading">Loading reports...</div>
            ) : (
                <>
                    {/* TOP STATS */}
                    <div className="reports-top-stats">
                        <div className="report-stat-card">
                            <div className="stat-value">{totalTasks}</div>
                            <div className="stat-label">Total Tasks</div>
                        </div>
                        <div className="report-stat-card stat-completed">
                            <div className="stat-value">{statusCounts['Completed']}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                        <div className="report-stat-card stat-progress">
                            <div className="stat-value">{statusCounts['In Progress']}</div>
                            <div className="stat-label">In Progress</div>
                        </div>
                        <div className="report-stat-card stat-pending">
                            <div className="stat-value">{statusCounts['Not Started']}</div>
                            <div className="stat-label">Pending</div>
                        </div>
                    </div>

                    {/* CHARTS SECTION */}
                    <div className="reports-charts-grid">
                        
                        {/* STATUS BREAKDOWN WITH PIE CHART */}
                        <div className="report-chart-box status-box">
                            <h3 className="chart-title">Tasks by Status</h3>
                            
                            <div className="status-chart-container">
                                <div className="pie-chart-wrapper">
                                    <div className="pie-chart" style={pieStyle}></div>
                                    <div className="pie-hole">
                                        <div className="pie-total">{totalTasks}</div>
                                        <div className="pie-label">Tasks</div>
                                    </div>
                                </div>

                                <div className="bar-chart status-bars">
                                    <div className="bar-item">
                                        <div className="bar-info">
                                            <span><span className="dot dot-green"></span> Completed</span>
                                            <span>{statusCounts['Completed']} ({completedPct}%)</span>
                                        </div>
                                        <div className="bar-bg">
                                            <div className="bar-fill fill-green" style={{width: `${completedPct}%`}}></div>
                                        </div>
                                    </div>
                                    <div className="bar-item">
                                        <div className="bar-info">
                                            <span><span className="dot dot-blue"></span> In Progress</span>
                                            <span>{statusCounts['In Progress']} ({progressPct}%)</span>
                                        </div>
                                        <div className="bar-bg">
                                            <div className="bar-fill fill-blue" style={{width: `${progressPct}%`}}></div>
                                        </div>
                                    </div>
                                    <div className="bar-item">
                                        <div className="bar-info">
                                            <span><span className="dot dot-gray"></span> Pending</span>
                                            <span>{statusCounts['Not Started']} ({pendingPct}%)</span>
                                        </div>
                                        <div className="bar-bg">
                                            <div className="bar-fill fill-gray" style={{width: `${pendingPct}%`}}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* PRIORITY BREAKDOWN */}
                        <div className="report-chart-box">
                            <h3 className="chart-title">Tasks by Priority</h3>
                            <div className="bar-chart">
                                <div className="bar-item">
                                    <div className="bar-info">
                                        <span>Urgent</span>
                                        <span>{priorityCounts['Urgent']}</span>
                                    </div>
                                    <div className="bar-bg">
                                        <div className="bar-fill fill-red" style={{width: `${getPercent(priorityCounts['Urgent'])}%`}}></div>
                                    </div>
                                </div>
                                <div className="bar-item">
                                    <div className="bar-info">
                                        <span>High</span>
                                        <span>{priorityCounts['High']}</span>
                                    </div>
                                    <div className="bar-bg">
                                        <div className="bar-fill fill-orange" style={{width: `${getPercent(priorityCounts['High'])}%`}}></div>
                                    </div>
                                </div>
                                <div className="bar-item">
                                    <div className="bar-info">
                                        <span>Medium</span>
                                        <span>{priorityCounts['Medium']}</span>
                                    </div>
                                    <div className="bar-bg">
                                        <div className="bar-fill fill-blue" style={{width: `${getPercent(priorityCounts['Medium'])}%`}}></div>
                                    </div>
                                </div>
                                <div className="bar-item">
                                    <div className="bar-info">
                                        <span>Low</span>
                                        <span>{priorityCounts['Low']}</span>
                                    </div>
                                    <div className="bar-bg">
                                        <div className="bar-fill fill-gray" style={{width: `${getPercent(priorityCounts['Low'])}%`}}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </>
            )}
        </div>
    );
};

export default Reports;
