import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../Context/AuthContext';
import {
    Cpu,
    Terminal,
    LogOut,
    FileText,
    PlusCircle,
    Loader2,
    Layers,
    Trash2
} from 'lucide-react';

function Dashboard() {
    const { user, logout, token } = useContext(AuthContext);
    const [techStack, setTechStack] = useState('');
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [questions, setQuestions] = useState([]);
    const [history, setHistory] = useState([]);

    // Modal tracking state mechanisms
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [sheetToDelete, setSheetToDelete] = useState(null);

    const handleLogoClick = () => {
        setTechStack('');
        setQuestions([]);
        setProgress(0);
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/sheets/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistory(res.data);
        } catch (err) {
            console.error('Failed to load sheet cache logs');
        }
    };

    const generateCheatSheet = async (e) => {
        e.preventDefault();
        if (!techStack) return;

        setLoading(true);
        setQuestions([]);
        setProgress(5);

        let accumulatedQuestions = [];

        try {
            for (let batch = 1; batch <= 5; batch++) {
                const response = await axios.post(
                    `http://localhost:5000/api/sheets/generate?batch=${batch}`,
                    { tech_stack: techStack },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (response.data.questions) {
                    accumulatedQuestions = [...accumulatedQuestions, ...response.data.questions];
                    setQuestions(accumulatedQuestions);
                }
                setProgress(batch * 20);
            }

            await axios.post('http://localhost:5000/api/sheets/save', {
                tech_stack: techStack,
                questions: accumulatedQuestions
            }, { headers: { Authorization: `Bearer ${token}` } });

            fetchHistory();
        } catch (err) {
            alert('Generation bottleneck hit. Resuming or retrying connection recommended.');
        } finally {
            setLoading(false);
        }
    };

    const loadCachedSheet = (sheet) => {
        setTechStack(sheet.tech_stack);
        setQuestions(sheet.questions);
        setProgress(100);
    };

    // Open confirmation orchestration
    const triggerDeleteRequest = (e, sheet) => {
        e.stopPropagation(); // Stops parent container click from loading the sheet
        setSheetToDelete(sheet);
        setShowDeleteModal(true);
    };

    // Execute database drop action
    const confirmDeleteSheet = async () => {
        if (!sheetToDelete) return;
        try {
            await axios.delete(`http://localhost:5000/api/sheets/${sheetToDelete._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // If the sheet currently displayed is the one deleted, clear the workspace view
            if (techStack === sheetToDelete.tech_stack) {
                setQuestions([]);
                setTechStack('');
            }

            setShowDeleteModal(false);
            setSheetToDelete(null);
            fetchHistory();
        } catch (err) {
            alert('Unable to drop data resource node. Please retry.');
        }
    };

    return (
        <div className="dashboard-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <nav className="navbar" style={{ flexShrink: 0 }}>
                <div
                    className="nav-brand"
                    onClick={handleLogoClick}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer', 
                        userSelect: 'none'
                    }}
                >
                    <Cpu style={{ width: '24px', height: '24px', color: '#10b981' }} />
                    PrepAI <span>Engine</span>
                </div>
                <div className="nav-profile">
                    <span>Welcome, {user?.username}</span>
                    <button onClick={logout} className="custom-green-logout-btn">
                        <LogOut style={{ width: '16px', height: '16px' }} />
                        Logout
                    </button>
                </div>
            </nav>

            <div className="dashboard-grid" style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                <aside className="sidebar" style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto', flexShrink: 0 }}>
                    <div className="panel-card">
                        <h3>Configuration Panel</h3>
                        <form onSubmit={generateCheatSheet}>
                            <div className="input-group">
                                <label>Target Framework / Language</label>
                                <input
                                    type="text"
                                    placeholder="e.g. React, Node.js, FastAPI"
                                    value={techStack}
                                    onChange={(e) => setTechStack(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                            </div>
                            <button type="submit" disabled={loading} className="gen-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}>
                                {loading ? (
                                    <>
                                        <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
                                        Building Engine...
                                    </>
                                ) : (
                                    <>
                                        <PlusCircle style={{ width: '16px', height: '16px' }} />
                                        Generate 75 Questions
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <div className="panel-card history-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <h3>Saved Cheat Sheets</h3>
                        <div className="history-list" style={{ flex: 1, overflowY: 'auto' }}>
                            {history.length === 0 ? (
                                <p className="empty-msg">No stored modules detected</p>
                            ) : (
                                history.map((sheet, index) => (
                                    <div key={index} className="history-item sheet-card-row" onClick={() => loadCachedSheet(sheet)}>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                                            <FileText style={{ width: '18px', height: '18px', color: '#94a3b8', flexShrink: 0, marginTop: '2px' }} />
                                            <div>
                                                <h4>{sheet.tech_stack}</h4>
                                                <p>{sheet.questions?.length || 75} Qs • {new Date(sheet.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <button
                                            className="sheet-delete-action-btn"
                                            onClick={(e) => triggerDeleteRequest(e, sheet)}
                                            title="Delete module history record"
                                        >
                                            <Trash2 style={{ width: '16px', height: '16px' }} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </aside>

                <main className="content-area" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '24px' }}>
                    {loading && (
                        <div className="progress-container" style={{ flexShrink: 0, marginBottom: '16px' }}>
                            <div className="progress-meta">
                                <span>Asynchronous Pipeline Streaming...</span>
                                <span>{progress}% Completed</span>
                            </div>
                            <div className="progress-track">
                                <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    )}

                    <div className="workspace-scroll-viewport" style={{ flex: 1, overflowY: 'auto', width: '100%', paddingRight: '4px' }}>
                        {questions.length === 0 ? (
                            <div className="empty-display" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <div className="icon-placeholder" style={{ width: '64px', height: '64px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ecfdf5', color: '#10b981', marginBottom: '16px', border: '1px solid #a7f3d0' }}>
                                    <Terminal style={{ width: '32px', height: '32px' }} />
                                </div>
                                <h2>Ready for Synthesis</h2>
                                <p>Provide a software domain profile on the left to stream 75 programmatic interview technical deep dives.</p>
                            </div>
                        ) : (
                            <div className="questions-scroll-grid" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                                {/* REFACTORED INLINE PARALLEL HEADER GRID AREA */}
                                <div className="content-title-header" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderBottom: '1px solid #e2e8f0',
                                    paddingBottom: '20px',
                                    width: '100%'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <Layers style={{ width: '24px', height: '24px', color: '#10b981', flexShrink: 0 }} />
                                        <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', textAlign: 'left' }}>
                                            {techStack} Master Guide Matrix
                                        </h2>
                                    </div>

                                    {/* PARALLEL ASSEMBLED CHIP PIPELINE STATUS */}
                                    <span style={{
                                        fontSize: '0.85rem',
                                        color: '#0284c7',
                                        fontWeight: 600,
                                        background: '#e0f2fe',
                                        padding: '6px 14px',
                                        borderRadius: '9999px',
                                        border: '1px solid #bae6fd',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {questions.length} Questions Assembled
                                    </span>
                                </div>

                                <div className="cards-stack" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {questions.map((q, idx) => (
                                        <div className="q-card" key={idx}>
                                            <div className="q-num">Question {q.number || idx + 1}</div>
                                            <h4 className="q-text">{q.q}</h4>
                                            <div className="a-divider"></div>
                                            <p className="a-text">{q.a}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* MODAL SYSTEM CONTAINER PORTAL */}
            {showDeleteModal && (
                <div className="modal-overlay-shroud">
                    <div className="modal-content-card animate-modal-entrance">
                        <div className="modal-header-icon-box">
                            <Trash2 style={{ width: '24px', height: '24px', color: '#ef4444' }} />
                        </div>
                        <h3>Delete Cheat Sheet?</h3>
                        <p>
                            Are you sure you want to permanently delete the <strong>{sheetToDelete?.tech_stack}</strong> master interview guide? This action cannot be undone.
                        </p>
                        <div className="modal-actions-wrapper">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="modal-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteSheet}
                                className="modal-btn-danger"
                            >
                                Delete Record
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;