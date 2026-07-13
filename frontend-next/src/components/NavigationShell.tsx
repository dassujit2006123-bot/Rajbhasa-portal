'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function NavigationShell({ children }: { children: React.ReactNode }) {
    const pathname  = usePathname();
    const router    = useRouter();
    const { isAuthenticated, username, logout, isLoading, userRole } = useAuth();

    const [lang, setLang]             = useState<'hi' | 'en'>('hi');
    const [dateTimeStr, setDateTimeStr] = useState('');
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [scrolled, setScrolled]       = useState(false);

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated && pathname !== '/login') {
                router.push('/login');
            }
        }
    }, [isLoading, isAuthenticated, pathname, router]);

    useEffect(() => {
        const stored = localStorage.getItem('drdo-lang') as 'hi' | 'en';
        if (stored) setLang(stored);
        else localStorage.setItem('drdo-lang', 'hi');

        const tick = () => {
            const now = new Date();
            const opts: Intl.DateTimeFormatOptions = {
                weekday: 'short', year: 'numeric', month: 'short',
                day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
            };
            setDateTimeStr(now.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', opts));
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [lang]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toggleLang = (l: 'hi' | 'en') => {
        setLang(l);
        localStorage.setItem('drdo-lang', l);
        window.dispatchEvent(new Event('languageChange'));
    };

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    const baseMenuItems = [
        { path: '/',            labelHi: 'मुख्य पृष्ठ',        labelEn: 'Home',             icon: 'fa-house' },
        { path: '/rajbhasa',    labelHi: 'राजभाषा नीति',        labelEn: 'Policy',           icon: 'fa-building-columns' },
        { path: '/notice',      labelHi: 'सूचना पटल',           labelEn: 'Notice Board',     icon: 'fa-bullhorn' },
        { path: '/anubad',      labelHi: 'अनुवाद',               labelEn: 'Translation',      icon: 'fa-language' },
        { path: '/typing',      labelHi: 'हिंदी टंकण',           labelEn: 'Typing',           icon: 'fa-keyboard' },
        { path: '/e-dictionary',labelHi: 'ई-शब्दकोश',           labelEn: 'Dictionary',       icon: 'fa-book-open' },
        { path: '/tolic',       labelHi: 'नराकास',               labelEn: 'TOLIC',            icon: 'fa-people-group' },
        { path: '/gallery',     labelHi: 'गैलरी',                labelEn: 'Gallery',          icon: 'fa-images' },
        { path: '/formats',     labelHi: 'प्रारूप',              labelEn: 'Formats',          icon: 'fa-file-lines' },
        { path: '/guideline',   labelHi: 'मार्गदर्शन',           labelEn: 'Guidelines',       icon: 'fa-circle-info' },
        { path: '/award',       labelHi: 'पुरस्कार',             labelEn: 'Awards',           icon: 'fa-award' },
        { path: '/winners',     labelHi: 'विजेता',               labelEn: 'Winners',          icon: 'fa-trophy' },
        { path: '/misc',        labelHi: 'विविध',                labelEn: 'Activities',       icon: 'fa-shapes' },
    ];

    const menuItems = [...baseMenuItems];
    if (isAuthenticated && userRole === 'admin') {
        menuItems.push({
            path: '/manage-users',
            labelHi: 'यूज़र प्रबंधन',
            labelEn: 'User Management',
            icon: 'fa-users-cog'
        });
    }

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'radial-gradient(circle at center, #0F172A 0%, #020617 100%)',
                color: 'white',
                flexDirection: 'column',
                gap: '20px',
                fontFamily: 'Inter, system-ui, sans-serif'
            }}>
                <i className="fa-solid fa-circle-notch fa-spin" style={{ fontSize: '3rem', color: '#E5A93C' }}></i>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.5px' }}>लोड हो रहा है... / Loading...</div>
            </div>
        );
    }

    return (
        <>
            <style>{`
                /* ── DRDO Logo circle ── */
                .drdo-logo-circle {
                    width: 58px;
                    height: 58px;
                    border-radius: 50%;
                    background: rgba(255,255,255,.15);
                    border: 2px solid rgba(255,255,255,.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1rem;
                    font-weight: 900;
                    letter-spacing: -.5px;
                    color: #fff;
                    flex-shrink: 0;
                    box-shadow: 0 2px 8px rgba(0,0,0,.25);
                }

                /* ── Header title block ── */
                .header-titles h1 { font-size: 1.3rem; font-weight: 800; line-height: 1.2; letter-spacing: .2px; }
                .header-titles h2 { font-size: .82rem; color: var(--accent-light); font-weight: 500; margin-top: 2px; }
                .header-titles h3 { font-size: .72rem; opacity: .75; font-weight: 400; margin-top: 1px; }

                /* ── Ashoka emblem mini ── */
                .india-flag {
                    width: 30px;
                    height: 20px;
                    border-radius: 2px;
                    overflow: hidden;
                    flex-shrink: 0;
                    box-shadow: 0 1px 4px rgba(0,0,0,.3);
                }
                .flag-top    { height: 33.3%; background: #FF9933; }
                .flag-middle { height: 33.3%; background: #fff; display: flex; align-items: center; justify-content: center; }
                .flag-bottom { height: 33.3%; background: #138808; }
                .flag-wheel  { width: 10px; height: 10px; border: 1.5px solid #000080; border-radius: 50%; }

                /* ── User chip ── */
                .user-chip {
                    background: rgba(255,255,255,.12);
                    border: 1px solid rgba(255,255,255,.25);
                    border-radius: 20px;
                    padding: 5px 14px;
                    font-size: .8rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    color: #fff;
                }
                .user-chip i { color: var(--accent-light); }

                /* ── Logout btn ── */
                .logout-btn {
                    background: rgba(239,68,68,.85);
                    color: #fff;
                    border: none;
                    border-radius: var(--radius-md);
                    padding: 6px 14px;
                    font-size: .8rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    transition: background .15s;
                }
                .logout-btn:hover { background: #DC2626; }

                /* ── Login link ── */
                .login-link {
                    background: var(--accent);
                    color: var(--primary-dark);
                    border-radius: var(--radius-md);
                    padding: 6px 16px;
                    font-size: .82rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    transition: background .15s, transform .15s;
                    box-shadow: 0 2px 6px rgba(0,0,0,.18);
                }
                .login-link:hover { background: var(--accent-light); transform: translateY(-1px); }

                /* ── Nav menu ── */
                .nav-menu {
                    overflow: visible !important;
                }

                /* ── Sticky header wrapper ── */
                .sticky-header {
                    position: sticky;
                    top: 0;
                    z-index: 1000;
                    transition: box-shadow .3s ease;
                }
                /* Add subtle shadow when scrolled — no layout change */
                .sticky-header.scrolled {
                    box-shadow: 0 4px 24px rgba(0,0,0,.25);
                }

                /* ── Hamburger ── */
                .hamburger {
                    display: none;
                    background: none;
                    border: none;
                    color: #fff;
                    font-size: 1.2rem;
                    cursor: pointer;
                    padding: 4px 8px;
                }

                /* ── Mobile nav drawer ── */
                .mobile-nav {
                    display: none;
                }

                /* ── Divider line in footer ── */
                .footer-links-sep { color: rgba(255,255,255,.3); margin: 0 2px; }

                @media (max-width: 900px) {
                    .hamburger { display: flex; align-items: center; }
                    .nav-menu   { display: none !important; }
                    .mobile-nav {
                        display: flex;
                        flex-direction: column;
                        background: var(--primary);
                        border-bottom: 2px solid rgba(255,255,255,.1);
                        padding: 8px 0;
                    }
                    .mobile-nav .nav-link { padding: 10px 20px; }
                    .header-titles h1 { font-size: 1.05rem; }
                    .header-titles h2 { display: none; }
                    .header-titles h3 { display: none; }
                }
            `}</style>

            <div className="site-container">
                {/* ── Sticky wrapper: Top Bar + Header + Nav ── */}
                <div className={`sticky-header${scrolled ? ' scrolled' : ''}`}>

                {/* ── Top Utility Bar ── */}
                <div className="top-bar">
                    <span>
                        <i className="fa-regular fa-clock" style={{ marginRight: '5px', color: '#8FA3C5' }}></i>
                        {dateTimeStr}
                    </span>
                    <div className="top-bar-right">
                        <span
                            onClick={() => toggleLang('hi')}
                            style={{ color: lang === 'hi' ? 'var(--primary)' : undefined, fontWeight: lang === 'hi' ? 700 : 500 }}
                        >हिंदी</span>
                        <span style={{ color: '#cbd5e1' }}>|</span>
                        <span
                            onClick={() => toggleLang('en')}
                            style={{ color: lang === 'en' ? 'var(--primary)' : undefined, fontWeight: lang === 'en' ? 700 : 500 }}
                        >English</span>
                        <div className="india-flag">
                            <div className="flag-top"></div>
                            <div className="flag-middle"><div className="flag-wheel"></div></div>
                            <div className="flag-bottom"></div>
                        </div>
                    </div>
                </div>

                {/* ── Main Branding Header ── */}
                <header className="main-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <img 
                            src="/logo.png" 
                            alt="PXE - DRDO Logo" 
                            style={{ 
                                width: '58px', 
                                height: '58px', 
                                objectFit: 'contain', 
                                borderRadius: '50%',
                                border: '2px solid rgba(255,255,255,.3)',
                                background: '#fff',
                                flexShrink: 0,
                                boxShadow: '0 2px 8px rgba(0,0,0,.25)'
                            }} 
                        />
                        <div className="header-titles">
                            <h1>{lang === 'hi' ? 'राजभाषा विभाग — हिंदी सेल' : 'Official Language Dept. — Hindi Cell'}</h1>
                            <h2>{lang === 'hi' ? 'रक्षा अनुसंधान एवं विकास संगठन (DRDO)' : 'Defence Research & Development Organisation'}</h2>
                            <h3>{lang === 'hi' ? 'रक्षा मंत्रालय, भारत सरकार' : 'Ministry of Defence, Govt. of India'}</h3>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {isAuthenticated ? (
                            <>
                                <div className="user-chip">
                                    <i className="fa-solid fa-user-shield"></i>
                                    {lang === 'hi' ? `नमस्ते, ${username}` : `Welcome, ${username}`}
                                </div>
                                <button className="logout-btn" onClick={handleLogout}>
                                    <i className="fa-solid fa-power-off"></i>
                                    {lang === 'hi' ? 'लॉगआउट' : 'Logout'}
                                </button>
                            </>
                        ) : (
                            pathname !== '/login' && (
                                <a href="/login" className="login-link">
                                    <i className="fa-solid fa-right-to-bracket"></i>
                                    {lang === 'hi' ? 'लॉगिन' : 'Log In'}
                                </a>
                            )
                        )}
                        {isAuthenticated && (
                            <button className="hamburger" onClick={() => setMobileNavOpen(v => !v)}>
                                <i className={`fa-solid ${mobileNavOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
                            </button>
                        )}
                    </div>
                </header>

                {/* ── Desktop Navigation Bar ── */}
                {isAuthenticated && (
                    <nav className="nav-menu">
                        {menuItems.map(item => (
                            <a
                                key={item.path}
                                href={item.path}
                                className={`nav-link ${pathname === item.path ? 'active' : ''}`}
                            >
                                <i className={`fa-solid ${item.icon}`}></i>
                                {lang === 'hi' ? item.labelHi : item.labelEn}
                            </a>
                        ))}
                    </nav>
                )}

                {/* ── Mobile Navigation Drawer ── */}
                {isAuthenticated && mobileNavOpen && (
                    <nav className="mobile-nav">
                        {menuItems.map(item => (
                            <a
                                key={item.path}
                                href={item.path}
                                className={`nav-link ${pathname === item.path ? 'active' : ''}`}
                                onClick={() => setMobileNavOpen(false)}
                            >
                                <i className={`fa-solid ${item.icon}`}></i>
                                {lang === 'hi' ? item.labelHi : item.labelEn}
                            </a>
                        ))}
                    </nav>
                )}

                </div>{/* end sticky-header */}

                {/* ── Page Content ── */}
                <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {children}
                </main>

                {/* ── Footer ── */}
                <footer className="site-footer">
                    <span>
                        {lang === 'hi'
                            ? '© 2026 रक्षा अनुसंधान एवं विकास संगठन (DRDO) | राजभाषा अनुभाग, भारत सरकार'
                            : '© 2026 Defence Research & Development Organisation (DRDO) | Official Language Section, Govt. of India'}
                    </span>
                    {isAuthenticated && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                            <a href="/rajbhasa">{lang === 'hi' ? 'राजभाषा नीति' : 'Language Policy'}</a>
                            <span className="footer-links-sep">|</span>
                            <a href="/guideline">{lang === 'hi' ? 'मार्गदर्शन' : 'Guidelines'}</a>
                        </div>
                    )}
                </footer>
            </div>
        </>
    );
}
