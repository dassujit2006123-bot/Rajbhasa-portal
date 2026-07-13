'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

interface UserItem {
    id: number;
    username: string;
    email: string;
    role: 'admin' | 'user';
    date_joined: string;
}

export default function ManageUsersPage() {
    const { isAuthenticated, userRole, username } = useAuth();
    const router = useRouter();
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [users, setUsers] = useState<UserItem[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Form states
    const [newUsername, setNewUsername] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState<'admin' | 'user'>('user');
    const [showCreateForm, setShowCreateForm] = useState(false);

    const initialUsers: UserItem[] = [
        { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin', date_joined: '2026-07-13T03:00:00Z' },
        { id: 2, username: 'Chhaya', email: 'chhaya@drdo.res.in', role: 'admin', date_joined: '2026-07-13T03:01:00Z' },
        { id: 3, username: 'Chhayakanta', email: 'chhayakanta@drdo.res.in', role: 'admin', date_joined: '2026-07-13T03:02:00Z' },
        { id: 4, username: 'Sujit Das', email: 'dassujit2006123@gmail.com', role: 'admin', date_joined: '2026-07-13T03:03:00Z' }
    ];

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    useEffect(() => {
        if (isAuthenticated && userRole !== 'admin') {
            router.push('/');
        }
    }, [isAuthenticated, userRole, router]);

    useEffect(() => {
        if (isAuthenticated && userRole === 'admin') {
            loadUsers();
        }
    }, [isAuthenticated, userRole]);

    const loadUsers = async () => {
        try {
            const res = await fetch('http://127.0.0.1:8000/api/users/');
            if (!res.ok) throw new Error('API server returned error');
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.log('Django API offline, loading users from localStorage fallback...');
            const local = localStorage.getItem('drdo-users');
            const parsed = local ? JSON.parse(local) : initialUsers;
            if (!local) localStorage.setItem('drdo-users', JSON.stringify(parsed));
            setUsers(parsed);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!newUsername || !newPassword) {
            setMessage({
                type: 'error',
                text: lang === 'hi' ? 'कृपया यूज़रनेम और पासवर्ड भरें!' : 'Please fill in Username and Password!'
            });
            return;
        }

        const payload = {
            username: newUsername,
            email: newEmail,
            password: newPassword,
            role: newRole
        };

        try {
            const res = await fetch('http://127.0.0.1:8000/api/users/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok && data.status === 'success') {
                setMessage({
                    type: 'success',
                    text: lang === 'hi' 
                        ? `यूज़र ${newUsername} को सफलतापूर्वक पंजीकृत किया गया!` 
                        : `User ${newUsername} successfully registered!`
                });
                setNewUsername('');
                setNewEmail('');
                setNewPassword('');
                setNewRole('user');
                setShowCreateForm(false);
                loadUsers();
            } else {
                throw new Error(data.message || 'पंजीकरण विफल (Registration failed)');
            }
        } catch (err: any) {
            console.log('Django API offline, saving user to localStorage fallback...');
            const local = localStorage.getItem('drdo-users');
            const parsed: UserItem[] = local ? JSON.parse(local) : initialUsers;
            
            if (parsed.some(u => u.username.toLowerCase() === newUsername.toLowerCase())) {
                setMessage({
                    type: 'error',
                    text: lang === 'hi' ? 'यह यूज़रनेम पहले से मौजूद है!' : 'Username already exists!'
                });
                return;
            }

            const nextId = parsed.length > 0 ? Math.max(...parsed.map(u => u.id)) + 1 : 1;
            const newUser: UserItem = {
                id: nextId,
                username: newUsername,
                email: newEmail || 'no-email@drdo.res.in',
                role: newRole,
                date_joined: new Date().toISOString()
            };
            parsed.unshift(newUser);
            localStorage.setItem('drdo-users', JSON.stringify(parsed));
            
            setMessage({
                type: 'success',
                text: lang === 'hi' 
                    ? `यूज़र ${newUsername} को सफलतापूर्वक (Local Storage) में जोड़ दिया गया है!` 
                    : `User ${newUsername} added successfully to Local Storage fallback!`
            });
            setNewUsername('');
            setNewEmail('');
            setNewPassword('');
            setNewRole('user');
            setShowCreateForm(false);
            loadUsers();
        }
    };

    const handleDeleteUser = async (userId: number, targetUsername: string) => {
        if (targetUsername === username) {
            setMessage({
                type: 'error',
                text: lang === 'hi' ? 'आप स्वयं का खाता नहीं हटा सकते!' : 'You cannot delete your own account!'
            });
            return;
        }

        const confirmMsg = lang === 'hi' 
            ? `क्या आप वाकई यूज़र "${targetUsername}" को हटाना चाहते हैं?` 
            : `Are you sure you want to delete user "${targetUsername}"?`;
        
        if (!window.confirm(confirmMsg)) return;

        setMessage(null);

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/users/${userId}/?requester_username=${username}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'यूज़र को सफलतापूर्वक हटा दिया गया है!' : 'User deleted successfully!'
                });
                loadUsers();
            } else {
                const data = await res.json();
                throw new Error(data.message || 'हटाने में विफलता (Failed to delete)');
            }
        } catch (err: any) {
            console.log('Django API offline, deleting user from localStorage fallback...');
            const local = localStorage.getItem('drdo-users');
            if (local) {
                let parsed: UserItem[] = JSON.parse(local);
                parsed = parsed.filter(u => u.id !== userId);
                localStorage.setItem('drdo-users', JSON.stringify(parsed));
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'यूज़र को (Local Storage) से हटा दिया गया है!' : 'User deleted from Local Storage!'
                });
                loadUsers();
            }
        }
    };

    if (userRole !== 'admin') {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--primary)', flex: 1 }}>
                <h3>{lang === 'hi' ? 'अनधिकृत पहुंच! केवल व्यवस्थापक ही इस पृष्ठ को देख सकते हैं।' : 'Unauthorized Access! Only Administrators can view this page.'}</h3>
            </div>
        );
    }

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                borderBottom: '2px solid var(--accent)', 
                paddingBottom: '10px', 
                marginBottom: '25px', 
                flexWrap: 'wrap', 
                gap: '15px' 
            }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-users-gear" style={{ color: 'var(--accent)' }}></i>
                        <span>{lang === 'hi' ? 'पोर्टल यूज़र प्रबंधन' : 'Portal User Management'}</span>
                    </h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'नया यूज़र जोड़ें, क्रेडेंशियल प्रबंधित करें और मौजूदा यूज़र देखें' : 'Register new portal users, manage roles, and view current accounts'}
                    </p>
                </div>
                <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn-primary">
                    <i className={`fa-solid ${showCreateForm ? 'fa-circle-xmark' : 'fa-user-plus'}`}></i>
                    <span>{showCreateForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'नया यूज़र जोड़ें' : 'Add New User')}</span>
                </button>
            </div>

            {/* Alert Message */}
            {message && (
                <div style={{
                    padding: '12px 15px',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '25px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    background: message.type === 'success' ? '#DEF7EC' : '#FDE8E8',
                    color: message.type === 'success' ? '#03543F' : '#9B1C1C',
                    border: `1px solid ${message.type === 'success' ? '#BCF0DA' : '#F8B4B4'}`
                }}>
                    {message.text}
                </div>
            )}

            {/* Create User Form Section */}
            {showCreateForm && (
                <div className="dashboard-card" style={{ marginBottom: '25px', padding: '25px' }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>
                        <i className="fa-solid fa-user-plus" style={{ marginRight: '8px', color: 'var(--accent)' }}></i>
                        {lang === 'hi' ? 'नया पोर्टल यूज़र क्रेडेंशियल बनाएं' : 'Create New Portal User Credentials'}
                    </h4>
                    
                    <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', alignItems: 'end' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'यूज़रनेम (लॉगिन हेतु) *' : 'Username (for login) *'}
                            </label>
                            <input 
                                type="text"
                                required
                                value={newUsername}
                                onChange={e => setNewUsername(e.target.value.replace(/\s+/g, ''))} // No spaces allowed
                                placeholder="जैसे: ravindra"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'पासवर्ड *' : 'Password *'}
                            </label>
                            <input 
                                type="password"
                                required
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'ईमेल आईडी' : 'Email ID'}
                            </label>
                            <input 
                                type="email"
                                value={newEmail}
                                onChange={e => setNewEmail(e.target.value)}
                                placeholder="name@drdo.res.in"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'भूमिका (Role) *' : 'Role *'}
                            </label>
                            <select 
                                value={newRole}
                                onChange={e => setNewRole(e.target.value as 'admin' | 'user')}
                                style={{
                                    width: '100%',
                                    padding: '8px 12px',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-md)',
                                    background: '#fff',
                                    fontSize: '0.875rem'
                                }}
                            >
                                <option value="user">{lang === 'hi' ? 'सामान्य यूज़र (Regular User)' : 'Regular User'}</option>
                                <option value="admin">{lang === 'hi' ? 'सिस्टम एडमिन (Admin)' : 'Administrator'}</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                            <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary" style={{ background: '#e2e8f0', color: '#334155', border: 'none', padding: '8px 16px', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer' }}>
                                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                            </button>
                            <button type="submit" className="btn-primary" style={{ padding: '8px 20px' }}>
                                <i className="fa-solid fa-user-check"></i>
                                {lang === 'hi' ? 'सहेजें और जोड़ें' : 'Save & Create'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Users List Table */}
            <div className="dashboard-card" style={{ padding: '25px', overflowX: 'auto' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-users" style={{ color: 'var(--accent)' }}></i>
                    <span>{lang === 'hi' ? 'पंजीकृत यूज़र सूची' : 'Registered Users List'}</span>
                </h4>
                
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)', background: '#F8FAFC' }}>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {lang === 'hi' ? 'क्र. सं.' : 'S.No.'}
                            </th>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {lang === 'hi' ? 'यूज़रनेम' : 'Username'}
                            </th>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {lang === 'hi' ? 'ईमेल' : 'Email'}
                            </th>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {lang === 'hi' ? 'भूमिका (Role)' : 'Role'}
                            </th>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {lang === 'hi' ? 'पंजीकरण तिथि' : 'Date Registered'}
                            </th>
                            <th style={{ padding: '12px 10px', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', textAlign: 'center' }}>
                                {lang === 'hi' ? 'कार्रवाई' : 'Action'}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ padding: '30px 10px', textAlign: 'center', color: '#94A3B8', fontStyle: 'italic' }}>
                                    {lang === 'hi' ? 'कोई यूज़र नहीं मिला।' : 'No users found.'}
                                </td>
                            </tr>
                        ) : (
                            users.map((u, idx) => {
                                const isSelf = u.username === username;
                                return (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s' }}>
                                        <td style={{ padding: '12px 10px', fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>
                                            {idx + 1}
                                        </td>
                                        <td style={{ padding: '12px 10px', fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary)' }}>
                                            {u.username} {isSelf && (
                                                <span style={{ fontSize: '0.7rem', background: '#DBEAFE', color: '#1E40AF', padding: '2px 6px', borderRadius: '10px', marginLeft: '5px' }}>
                                                    {lang === 'hi' ? 'आप स्वयं' : 'You'}
                                                </span>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px 10px', fontSize: '0.875rem', color: '#64748B' }}>
                                            {u.email}
                                        </td>
                                        <td style={{ padding: '12px 10px' }}>
                                            <span style={{
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                padding: '3px 8px',
                                                borderRadius: '12px',
                                                background: u.role === 'admin' ? '#FEE2E2' : '#D1FAE5',
                                                color: u.role === 'admin' ? '#991B1B' : '#065F46'
                                            }}>
                                                {u.role === 'admin' 
                                                    ? (lang === 'hi' ? 'एडमिन' : 'Admin') 
                                                    : (lang === 'hi' ? 'यूज़र' : 'User')}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 10px', fontSize: '0.875rem', color: '#64748B' }}>
                                            {new Date(u.date_joined).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', {
                                                year: 'numeric', month: 'short', day: 'numeric'
                                            })}
                                        </td>
                                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                                            <button 
                                                onClick={() => handleDeleteUser(u.id, u.username)}
                                                disabled={isSelf}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    color: isSelf ? '#CBD5E1' : '#EF4444',
                                                    cursor: isSelf ? 'not-allowed' : 'pointer',
                                                    fontSize: '1rem',
                                                    transition: 'color 0.15s'
                                                }}
                                                title={isSelf ? (lang === 'hi' ? 'आप स्वयं का खाता नहीं हटा सकते' : 'You cannot delete yourself') : (lang === 'hi' ? 'यूज़र हटाएं' : 'Delete User')}
                                            >
                                                <i className="fa-solid fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}
