'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const router = useRouter();
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

    // Login Form State
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Signup Form State
    const [signupUsername, setSignupUsername] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupRegKey, setSignupRegKey] = useState('');

    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/notice');
        }
    }, [isAuthenticated, router]);

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!loginUsername || !loginPassword) {
            setMessage({
                type: 'error',
                text: lang === 'hi' ? 'कृपया सभी क्षेत्र भरें!' : 'Please fill out all fields!'
            });
            return;
        }

        try {
            const res = await fetch('http://127.0.0.1:8000/api/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: loginUsername, password: loginPassword })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                login(data.role || 'admin', data.username);
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'सफलतापूर्वक लॉगिन किया गया!' : 'Successfully logged in!'
                });
                router.push('/notice');
            } else {
                throw new Error(data.message || 'अमान्य क्रेडेंशियल (Invalid credentials)');
            }
        } catch (err: any) {
            console.log('Django auth offline, applying local validation fallback...', err);
            // Fallback Mock authentication
            if (
                (loginUsername === 'admin' && loginPassword === 'DRDO-PXE-2026') ||
                (loginUsername === 'Chhaya' && loginPassword === 'Chhaya@123') ||
                (loginUsername === 'Chhayakanta' && loginPassword === 'Chhaya@123')
            ) {
                login('admin', loginUsername);
                router.push('/notice');
            } else {
                setMessage({
                    type: 'error',
                    text: lang === 'hi' 
                        ? 'त्रुटि: अमान्य यूज़रनेम या पासवर्ड! (ऑफ़लाइन फ़ॉलबैक सक्रिय है - यूज़रनेम "admin" और पासवर्ड "DRDO-PXE-2026" का उपयोग करें)' 
                        : 'Error: Invalid credentials! (Offline fallback active - Use username "admin" and password "DRDO-PXE-2026")'
                });
            }
        }
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!signupUsername || !signupEmail || !signupPassword || !signupRegKey) {
            setMessage({
                type: 'error',
                text: lang === 'hi' ? 'कृपया सभी फ़ील्ड भरें!' : 'Please fill out all fields!'
            });
            return;
        }

        try {
            const res = await fetch('http://127.0.0.1:8000/api/signup/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: signupUsername,
                    email: signupEmail,
                    password: signupPassword,
                    registration_key: signupRegKey
                })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'पंजीकरण सफल! अब आप लॉगिन कर सकते हैं।' : 'Signup successful! You can now log in.'
                });
                setActiveTab('login');
                setLoginUsername(signupUsername);
                // Clear fields
                setSignupUsername('');
                setSignupEmail('');
                setSignupPassword('');
                setSignupRegKey('');
            } else {
                throw new Error(data.message || 'पंजीकरण विफल (Registration failed)');
            }
        } catch (err: any) {
            console.error('Signup error', err);
            setMessage({
                type: 'error',
                text: err.message || (lang === 'hi' ? 'त्रुटि: पंजीकरण सर्वर ऑफ़लाइन है।' : 'Error: Registration API is offline.')
            });
        }
    };

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            padding: '40px 20px',
            background: 'var(--background)'
        }}>
            <div className="dashboard-card" style={{ width: '100%', maxWidth: '420px', padding: '30px' }}>
                
                {/* Header branding */}
                <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                    <i className="fa-solid fa-user-shield" style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '10px' }}></i>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {lang === 'hi' ? 'प्रशासक पोर्टल' : 'Administrator Portal'}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'रक्षा अनुसंधान एवं विकास संगठन (DRDO)' : 'Defence Research & Development Organisation'}
                    </p>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
                    <button 
                        onClick={() => { setActiveTab('login'); setMessage(null); }}
                        style={{
                            flex: 1,
                            padding: '10px',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'login' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'login' ? 'var(--primary)' : 'var(--text-light)',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        {lang === 'hi' ? 'लॉगिन (Log In)' : 'Log In'}
                    </button>
                    <button 
                        onClick={() => { setActiveTab('signup'); setMessage(null); }}
                        style={{
                            flex: 1,
                            padding: '10px',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === 'signup' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'signup' ? 'var(--primary)' : 'var(--text-light)',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        {lang === 'hi' ? 'पंजीकरण (Sign Up)' : 'Sign Up'}
                    </button>
                </div>

                {/* Alert message */}
                {message && (
                    <div style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '15px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        background: message.type === 'success' ? '#DEF7EC' : '#FDE8E8',
                        color: message.type === 'success' ? '#03543F' : '#9B1C1C',
                        border: `1px solid ${message.type === 'success' ? '#BCF0DA' : '#F8B4B4'}`
                    }}>
                        {message.text}
                    </div>
                )}

                {/* Login Tab */}
                {activeTab === 'login' ? (
                    <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'यूज़रनेम / Username' : 'Username'}
                            </label>
                            <input 
                                type="text" 
                                required
                                value={loginUsername}
                                onChange={e => setLoginUsername(e.target.value)}
                                placeholder="जैसे: admin"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                                {lang === 'hi' ? 'पासवर्ड / Password' : 'Password'}
                            </label>
                            <input 
                                type="password" 
                                required
                                value={loginPassword}
                                onChange={e => setLoginPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                            <i className="fa-solid fa-right-to-bracket"></i>
                            {lang === 'hi' ? 'लॉगिन करें' : 'Log In'}
                        </button>
                    </form>
                ) : (
                    /* Signup Tab */
                    <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                                {lang === 'hi' ? 'यूज़रनेम *' : 'Username *'}
                            </label>
                            <input 
                                type="text" 
                                required
                                value={signupUsername}
                                onChange={e => setSignupUsername(e.target.value)}
                                placeholder="बिना स्पेस का नाम (जैसे: Chhaya)"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                                {lang === 'hi' ? 'ईमेल आईडी *' : 'Email ID *'}
                            </label>
                            <input 
                                type="email" 
                                required
                                value={signupEmail}
                                onChange={e => setSignupEmail(e.target.value)}
                                placeholder="username@drdo.in"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                                {lang === 'hi' ? 'पासवर्ड *' : 'Password *'}
                            </label>
                            <input 
                                type="password" 
                                required
                                value={signupPassword}
                                onChange={e => setSignupPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                                {lang === 'hi' ? 'सुरक्षा पंजीकरण कोड *' : 'Security Registration Code *'}
                            </label>
                            <input 
                                type="text" 
                                required
                                value={signupRegKey}
                                onChange={e => setSignupRegKey(e.target.value)}
                                placeholder="जैसे: DRDO-PXE-2026"
                            />
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px', background: 'var(--green-success)', borderColor: 'var(--green-success)' }}>
                            <i className="fa-solid fa-user-plus"></i>
                            {lang === 'hi' ? 'नया खाता पंजीकृत करें' : 'Sign Up Admin'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
