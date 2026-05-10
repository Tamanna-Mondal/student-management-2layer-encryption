import React, { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import './App.css';

type View = 'login' | 'register' | 'dashboard';

interface User { id: string; fullName: string; email: string; }
interface Toast { message: string; type: 'success' | 'error'; id: number; }

let toastCounter = 0;

const App: React.FC = () => {
  const [view, setView]   = useState<View>('login');
  const [user, setUser]   = useState<User | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeTab, setActiveTab] = useState<'register' | 'students'>('students');

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { message, type, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('dashboard');
    addToast(`Welcome back, ${loggedInUser.fullName}! 🎉`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    setView('login');
    addToast('Logged out successfully', 'success');
  };

  useEffect(() => {
    document.title = 'Student Portal — Encrypted CRUD';
  }, []);

  return (
    <div className="app">
      {/* Toasts */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span>{toast.type === 'success' ? '✅' : '❌'}</span>
            {toast.message}
          </div>
        ))}
      </div>

      {view === 'login' && (
        <div className="auth-page">
          <div className="auth-bg">
            <div className="auth-blob blob-1" />
            <div className="auth-blob blob-2" />
          </div>
          <LoginForm
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setView('register')}
          />
        </div>
      )}

      {view === 'register' && (
        <div className="auth-page">
          <div className="auth-bg">
            <div className="auth-blob blob-1" />
            <div className="auth-blob blob-2" />
          </div>
          <StudentForm
            onSuccess={(msg) => {
              addToast(msg, 'success');
              setView('login');
            }}
            onCancel={() => setView('login')}
          />
        </div>
      )}

      {view === 'dashboard' && user && (
        <div className="dashboard">
          {/* Navbar */}
          <nav className="navbar">
            <div className="navbar-brand">
              <span className="brand-icon">🎓</span>
              <span className="brand-text">StudentPortal</span>
            </div>
            <div className="navbar-center">
              <button
                className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
                onClick={() => setActiveTab('students')}
              >
                📋 All Students
              </button>
              <button
                className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => setActiveTab('register')}
              >
                ➕ Add Student
              </button>
            </div>
            <div className="navbar-right">
              <div className="user-info">
                <div className="user-avatar">{user.fullName[0]?.toUpperCase()}</div>
                <div>
                  <div className="user-name">{user.fullName}</div>
                  <div className="user-email">{user.email}</div>
                </div>
              </div>
              <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </div>
          </nav>

          {/* Encryption info banner */}
          <div className="enc-banner">
            <span>🔐</span>
            <span>
              <strong>2-Layer Encryption Active:</strong> Data is AES-encrypted client-side (Layer 1)
              before transmission, then re-encrypted server-side (Layer 2) before MongoDB storage.
            </span>
          </div>

          {/* Content */}
          <main className="dashboard-content">
            {activeTab === 'register' ? (
              <div className="register-section">
                <StudentForm
                  onSuccess={(msg) => {
                    addToast(msg, 'success');
                    setActiveTab('students');
                  }}
                />
              </div>
            ) : (
              <StudentList
                onMessage={(msg, type) => addToast(msg, type)}
              />
            )}
          </main>
        </div>
      )}
    </div>
  );
};

export default App;
