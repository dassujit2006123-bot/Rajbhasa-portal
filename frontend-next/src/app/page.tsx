'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { apiUrl, JSON_HEADERS } from '@/lib/api';

export default function LoginPage() {
    const { login, isAuthenticated, loading } = useAuth();
    const router = useRouter();
    const [lang, setLang] = useState<'hi' | 'en'>('hi');

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('drdo-lang') as 'hi' | 'en';
        if (stored) setLang(stored);
    }, []);

    // Redirect if already logged in
    useEffect(() => {
        if (!loading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, loading, router]);

    const toggleLang = (l: 'hi' | 'en') => {
        setLang(l);
        localStorage.setItem('drdo-lang', l);
        window.dispatchEvent(new Event('languageChange'));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (!username || !password) {
            setMessage({
                type: 'error',
                text: lang === 'hi' ? 'कृपया यूज़रनेम और पासवर्ड दर्ज करें।' : 'Please enter your username and password.'
            });
            return;
        }

        setSubmitting(true);

        try {
            const res = await fetch(apiUrl('/api/login/'), {
                method: 'POST',
                headers: JSON_HEADERS,
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                login(data.role || 'user', data.username);
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'सफलतापूर्वक लॉगिन हुआ! डैशबोर्ड खुल रहा है...' : 'Login successful! Redirecting to dashboard...'
                });
                router.push('/dashboard');
            } else {
                throw new Error(data.message || 'Invalid credentials');
            }
        } catch (err: any) {
            // Offline fallback credentials
            const fallbackCredentials: Record<string, { password: string; role: 'admin' | 'user' }> = {
                'admin':       { password: 'DRDO-PXE-2026', role: 'admin' },
                'Chhaya':      { password: 'Chhaya@123',    role: 'admin' },
                'Chhayakanta': { password: 'Chhaya@123',    role: 'admin' },
                'user':        { password: 'DRDO-PXE-2026', role: 'user' },
            };

            const cred = fallbackCredentials[username];
            if (cred && cred.password === password) {
                login(cred.role, username);
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'ऑफ़लाइन मोड: लॉगिन सफल!' : 'Offline mode: Login successful!'
                });
                router.push('/dashboard');
            } else {
                setMessage({
                    type: 'error',
                    text: lang === 'hi'
                        ? 'अमान्य यूज़रनेम या पासवर्ड! कृपया पुनः प्रयास करें।'
                        : 'Invalid username or password! Please try again.'
                });
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return null;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0A255C 0%, #1A3E85 50%, #0D3272 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background decorative elements */}
            <div style={{
                position: 'absolute', top: '-100px', right: '-100px',
                width: '400px', height: '400px', borderRadius: '50%',
                background: 'rgba(229,169,60,0.06)', pointerEvents: 'none'
            }} />
            <div style={{
                position: 'absolute', bottom: '-120px', left: '-80px',
                width: '350px', height: '350px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.04)', pointerEvents: 'none'
            }} />

            {/* Language toggle */}
            <div style={{
                position: 'absolute', top: '20px', right: '24px',
                display: 'flex', alignItems: 'center', gap: '8px'
            }}>
                <button
                    onClick={() => toggleLang('hi')}
                    style={{
                        background: lang === 'hi' ? 'var(--accent, #E5A93C)' : 'rgba(255,255,255,0.12)',
                        color: lang === 'hi' ? '#0A255C' : 'rgba(255,255,255,0.8)',
                        border: 'none', borderRadius: '20px', padding: '5px 14px',
                        fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', transition: 'all .2s'
                    }}
                >हिंदी</button>
                <button
                    onClick={() => toggleLang('en')}
                    style={{
                        background: lang === 'en' ? 'var(--accent, #E5A93C)' : 'rgba(255,255,255,0.12)',
                        color: lang === 'en' ? '#0A255C' : 'rgba(255,255,255,0.8)',
                        border: 'none', borderRadius: '20px', padding: '5px 14px',
                        fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', transition: 'all .2s'
                    }}
                >English</button>
            </div>

            {/* DRDO Branding Header above card */}
            <div style={{ textAlign: 'center', marginBottom: '30px', color: 'white' }}>
                <div style={{
                    width: '72px', height: '72px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.12)',
                    border: '2px solid rgba(255,255,255,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                    fontSize: '1.2rem', fontWeight: 900, letterSpacing: '-0.5px',
                    color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                }}>DRDO</div>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 6px', letterSpacing: '0.3px' }}>
                    {lang === 'hi' ? 'राजभाषा प्रकोष्ठ, पी.एक्स.ई. (हिंदी सेल)' : 'Official Language Cell, PXE (Hindi Cell)'}
                </h1>
                <p style={{ fontSize: '0.88rem', opacity: 0.75, margin: 0 }}>
                    {lang === 'hi' ? 'रक्षा अनुसंधान एवं विकास संगठन (DRDO)' : 'Defence Research & Development Organisation (DRDO)'}
                </p>
            </div>

            {/* Login Card */}
            <div style={{
                background: 'rgba(255,255,255,0.97)',
                backdropFilter: 'blur(20px)',
                borderRadius: '16px',
                padding: '40px 36px',
                width: '100%',
                maxWidth: '420px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
                border: '1px solid rgba(255,255,255,0.3)'
            }}>
                {/* Card Header */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{
                        width: '52px', height: '52px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0A255C, #1A3E85)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 14px',
                        boxShadow: '0 4px 12px rgba(10,37,92,0.3)'
                    }}>
                        <i className="fa-solid fa-user-shield" style={{ fontSize: '1.4rem', color: 'white' }}></i>
                    </div>
                    <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0A255C', margin: '0 0 4px' }}>
                        {lang === 'hi' ? 'पोर्टल लॉगिन' : 'Portal Login'}
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                        {lang === 'hi'
                            ? 'अपने क्रेडेंशियल दर्ज करें'
                            : 'Enter your credentials to continue'}
                    </p>
                </div>

                {/* Alert message */}
                {message && (
                    <div style={{
                        padding: '11px 14px',
                        borderRadius: '8px',
                        marginBottom: '18px',
                        fontSize: '0.83rem',
                        fontWeight: 600,
                        background: message.type === 'success' ? '#ECFDF5' : '#FEF2F2',
                        color: message.type === 'success' ? '#065F46' : '#991B1B',
                        border: `1px solid ${message.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
                        display: 'flex', alignItems: 'flex-start', gap: '8px'
                    }}>
                        <i className={`fa-solid ${message.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`}
                            style={{ marginTop: '1px', flexShrink: 0 }}></i>
                        {message.text}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: '#374151' }}>
                            {lang === 'hi' ? 'यूज़रनेम / Username' : 'Username'}
                        </label>
                        <div style={{ position: 'relative' }}>
                            <i className="fa-solid fa-user" style={{
                                position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
                                color: '#9CA3AF', fontSize: '0.85rem'
                            }}></i>
                            <input
                                id="login-username"
                                type="text"
                                required
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder={lang === 'hi' ? 'जैसे: admin' : 'e.g. admin'}
                                style={{ paddingLeft: '36px' }}
                                autoComplete="username"
                            />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: '#374151' }}>
                            {lang === 'hi' ? 'पासवर्ड / Password' : 'Password'}
                        </label>
                        <div style={{ position: 'relative' }}>
                            <i className="fa-solid fa-lock" style={{
                                position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
                                color: '#9CA3AF', fontSize: '0.85rem'
                            }}></i>
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{ paddingLeft: '36px', paddingRight: '40px' }}
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(v => !v)}
                                style={{
                                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer', padding: '2px'
                                }}
                                title={showPassword ? 'Hide password' : 'Show password'}
                            >
                                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} style={{ fontSize: '0.85rem' }}></i>
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        style={{
                            width: '100%',
                            padding: '13px',
                            background: submitting
                                ? '#93A3B8'
                                : 'linear-gradient(135deg, #0A255C 0%, #1A3E85 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '0.95rem',
                            fontWeight: 700,
                            cursor: submitting ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            marginTop: '6px',
                            transition: 'all .2s',
                            boxShadow: submitting ? 'none' : '0 4px 15px rgba(10,37,92,0.35)'
                        }}
                    >
                        {submitting
                            ? <><i className="fa-solid fa-spinner fa-spin"></i> {lang === 'hi' ? 'लॉगिन हो रहा है...' : 'Logging in...'}</>
                            : <><i className="fa-solid fa-right-to-bracket"></i> {lang === 'hi' ? 'लॉगिन करें' : 'Log In'}</>
                        }
                    </button>
                </form>

                {/* Footer note */}
                <p style={{
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    color: '#9CA3AF',
                    marginTop: '20px',
                    lineHeight: 1.5
                }}>
                    {lang === 'hi'
                        ? 'लॉगिन क्रेडेंशियल के लिए अपने प्रशासक से संपर्क करें।'
                        : 'Contact your administrator for login credentials.'}
                </p>
            </div>

            {/* Bottom branding */}
            <p style={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: '0.75rem',
                marginTop: '28px',
                textAlign: 'center'
            }}>
                © 2026 DRDO | राजभाषा अनुभाग | Ministry of Defence, Govt. of India
            </p>
        </div>
    );
}
