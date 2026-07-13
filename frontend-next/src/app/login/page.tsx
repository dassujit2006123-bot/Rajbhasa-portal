'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const router = useRouter();
    const [lang, setLang] = useState<'hi' | 'en'>('hi');

    // Login Form State
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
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
            router.push('/');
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
                login(data.role || 'user', data.username);
                setMessage({
                    type: 'success',
                    text: lang === 'hi' ? 'सफलतापूर्वक लॉगिन किया गया!' : 'Successfully logged in!'
                });
                router.push('/');
            } else {
                throw new Error(data.message || 'अमान्य क्रेडेंशियल (Invalid credentials)');
            }
        } catch (err: any) {
            console.log('Django auth offline, applying local validation fallback...', err);
            // Fallback Mock authentication
            if (loginUsername === 'admin' && loginPassword === 'admin123') {
                login('admin', 'admin');
                router.push('/');
            } else {
                setMessage({
                    type: 'error',
                    text: lang === 'hi' 
                        ? 'त्रुटि: अमान्य यूज़रनेम या पासवर्ड! (ऑफ़लाइन फ़ॉलबैक सक्रिय है - यूज़रनेम "admin" और पासवर्ड "admin123" का उपयोग करें)' 
                        : 'Error: Invalid credentials! (Offline fallback active - Use username "admin" and password "admin123")'
                });
            }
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
                        {lang === 'hi' ? 'आधिकारिक लॉगिन पोर्टल' : 'Official Login Portal'}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'रक्षा अनुसंधान एवं विकास संगठन (DRDO)' : 'Defence Research & Development Organisation'}
                    </p>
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

                {/* Login Form */}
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
                            placeholder={lang === 'hi' ? 'जैसे: admin' : 'e.g. admin'}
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
            </div>
        </div>
    );
}
