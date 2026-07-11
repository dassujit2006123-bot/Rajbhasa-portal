'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
    const { isAuthenticated, userRole } = useAuth();
    const isAdmin = isAuthenticated && userRole === 'admin';
    const [lang, setLang] = useState<'hi' | 'en'>('hi');

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    const content = {
        hi: {
            heroTitle: 'राजभाषा (हिंदी सेल)',
            heroSubtitle: 'रक्षा अनुसंधान एवं विकास संगठन (DRDO)',
            heroDesc: 'राजभाषा हिंदी के प्रोत्साहन, परिधारण और प्रचार-प्रसार के लिए हम सतत प्रयासरत हैं। राष्ट्र की सुरक्षा में समर्पित विज्ञान।',
            linksTitle: 'महत्वपूर्ण लिंक एवं सुविधाएं',
            latestNews: 'नवीनतम सूचनाएं',
            quickAccess: 'त्वरित पहुंच',
            statsTitle: 'राजभाषा उपयोग के आंकड़े (2025-26)',
            statOl: 'कुल पत्राचार (हिंदी में)',
            statBi: 'कुल पत्राचार (द्विभाषी)',
            statEn: 'कुल पत्राचार (अंग्रेजी में)',
            viewAll: 'और देखें »',
            viewReport: 'विस्तृत रिपोर्ट देखें »',
        },
        en: {
            heroTitle: 'Official Language (Hindi Cell)',
            heroSubtitle: 'Defence Research & Development Organisation (DRDO)',
            heroDesc: 'We are constantly working towards the promotion, implementation, and propagation of Official Language Hindi. Science Dedicated to National Security.',
            linksTitle: 'Important Links & Portals',
            latestNews: 'Latest Notifications',
            quickAccess: 'Quick Access',
            statsTitle: 'Official Language Usage Statistics (2025-26)',
            statOl: 'Total Correspondence (Hindi)',
            statBi: 'Total Correspondence (Bilingual)',
            statEn: 'Total Correspondence (English)',
            viewAll: 'View All »',
            viewReport: 'View Detailed Report »',
        }
    };

    const c = content[lang];
    const roleSummary = isAdmin
        ? {
            titleHi: 'आप प्रशासक मोड में हैं',
            titleEn: 'You are in administrator mode',
            bodyHi: 'आप परिपत्र/नोटिस प्रकाशित, ड्राफ्ट प्रबंधित, उपयोगकर्ता अनुमोदन और सामग्री संपादन कर सकते हैं।',
            bodyEn: 'You can publish circulars, manage drafts, approve users, and edit content.'
        }
        : {
            titleHi: 'आप उपयोगकर्ता मोड में हैं',
            titleEn: 'You are in user mode',
            bodyHi: 'आप केवल सूचनाएं, परिपत्र और डाउनलोड किए जाने वाले दस्तावेज़ देख सकते हैं।',
            bodyEn: 'You can only view notices, circulars, and downloadable documents.'
        };

    const roleActions = isAdmin
        ? [
            { labelHi: 'नया नोटिस/परिपत्र बनाएं', labelEn: 'Create new notice', icon: 'fa-circle-plus', href: '/notice' },
            { labelHi: 'ड्राफ्ट प्रबंधित करें', labelEn: 'Manage drafts', icon: 'fa-bookmark', href: '/notice' },
            { labelHi: 'उपयोगकर्ता पंजीकरण', labelEn: 'Register users', icon: 'fa-user-plus', href: '/register-user' }
        ]
        : [
            { labelHi: 'सूचनाएं देखें', labelEn: 'View notices', icon: 'fa-bullhorn', href: '/notice' },
            { labelHi: 'दस्तावेज़ डाउनलोड करें', labelEn: 'Download documents', icon: 'fa-download', href: '/notice' },
            { labelHi: 'प्रतिक्रिया भेजें', labelEn: 'Submit feedback', icon: 'fa-comment-dots', href: '/notice' }
        ];

    const linkCards = [
        { href: '/rajbhasa', labelHi: 'राजभाषा नीति', labelEn: 'Language Policy', icon: 'fa-file-invoice', color: '#1E3A8A' },
        { href: '/notice', labelHi: 'परिपत्र / अधिसूचनाएं', labelEn: 'Circulars / Notices', icon: 'fa-paste', color: '#3B82F6' },
        { href: '/e-dictionary', labelHi: 'ई-शब्दकोश (Glossary)', labelEn: 'E-Dictionary', icon: 'fa-spell-check', color: '#10B981' },
        { href: '/anubad', labelHi: 'अनुवाद सहायक (कंठस्थ)', labelEn: 'Translation Tool', icon: 'fa-language', color: '#8B5CF6' },
        { href: '/typing', labelHi: 'हिंदी टंकण (Indic Input)', labelEn: 'Hindi Typing Tool', icon: 'fa-keyboard', color: '#EC4899' },
        { href: '/tolic', labelHi: 'नराकास (TOLIC Portal)', labelEn: 'TOLIC Committee', icon: 'fa-users-gear', color: '#F59E0B' },
        { href: '/formats', labelHi: 'उपयोगी प्रपत्र एवं नमूने', labelEn: 'Office Formats', icon: 'fa-folder-open', color: '#6366F1' },
        { href: '/guideline', labelHi: 'मार्गदर्शन (Indic Input Guides)', labelEn: 'PDF Guidelines', icon: 'fa-file-pdf', color: '#EF4444' },
        { href: '/award', labelHi: 'राजभाषा पुरस्कार योजना', labelEn: 'Awards & Schemes', icon: 'fa-medal', color: '#14B8A6' },
        { href: '/winners', labelHi: 'प्रतियोगिता विजेता सूची', labelEn: 'Winners List', icon: 'fa-trophy', color: '#84CC16' },
        { href: '/gallery', labelHi: 'समारोह चित्र वीथिका', labelEn: 'Photo Gallery', icon: 'fa-camera', color: '#64748B' },
        { href: '/misc', labelHi: 'विविध राजभाषा गतिविधियां', labelEn: 'MiscOL Activities', icon: 'fa-list-check', color: '#06B6D4' }
    ];

    const latestNotices = [
        { titleHi: 'राजभाषा कार्यान्वयन संबंधी नवीन दिशा-निर्देश जारी', titleEn: 'New guidelines issued for official language implementation', date: '02 जून 2026' },
        { titleHi: 'आगामी हिंदी पखवाड़ा – 2026 कार्यक्रम की रूपरेखा', titleEn: 'Upcoming Hindi Pakhwada – 2026 program framework', date: '28 मई 2026' },
        { titleHi: 'कंप्यूटर यूनिकोड और हिंदी टाइपिंग कार्यशाला का आयोजन', titleEn: 'Organization of Computer Unicode and Hindi Typing Workshop', date: '20 मई 2026' }
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            
            {/* Professional Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, #0A255C 0%, #1A3E85 100%)',
                color: 'white',
                padding: '50px 30px',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '30px',
                boxShadow: 'inset 0 -5px 15px rgba(0,0,0,0.1)'
            }}>
                <div style={{ maxWidth: '650px' }}>
                    <span style={{
                        background: 'rgba(229, 169, 60, 0.2)',
                        color: 'var(--accent)',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        display: 'inline-block',
                        marginBottom: '15px'
                    }}>
                        {lang === 'hi' ? 'राजभाषा अनुभाग' : 'Official Language Section'}
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '15px', color: 'white' }}>{c.heroTitle}</h2>
                    <h3 style={{ fontSize: '1.2rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '15px' }}>{c.heroSubtitle}</h3>
                    <p style={{ fontSize: '1rem', opacity: 0.9, lineHeight: 1.6 }}>{c.heroDesc}</p>
                </div>
                <div style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    padding: '30px 40px',
                    borderRadius: 'var(--radius-lg)',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-lg)'
                }}>
                    <p style={{ fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 600 }}>
                        {lang === 'hi' ? '"निज भाषा उन्नति अहै,' : '"The progress of native language'}
                    </p>
                    <p style={{ fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 600 }}>
                        {lang === 'hi' ? 'सब उन्नति को मूल"' : 'is the root of all progress"'}
                    </p>
                    <p style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '10px' }}>
                        {lang === 'hi' ? '— भारतेंदु हरिश्चंद्र' : '— Bhartendu Harishchandra'}
                    </p>
                </div>
            </section>

            <section style={{ padding: '0 30px 20px', background: 'var(--surface)' }}>
                <div style={{
                    background: 'linear-gradient(135deg, rgba(10,37,92,0.06), rgba(229,169,60,0.14))',
                    border: '1px solid rgba(10,37,92,0.12)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className={`fa-solid ${isAdmin ? 'fa-user-shield' : 'fa-user'}`} style={{ color: isAdmin ? '#0A255C' : '#3B82F6', fontSize: '1.1rem' }}></i>
                        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)', margin: 0 }}>
                            {lang === 'hi' ? roleSummary.titleHi : roleSummary.titleEn}
                        </h3>
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-dark)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                        {lang === 'hi' ? roleSummary.bodyHi : roleSummary.bodyEn}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {roleActions.map((action, idx) => (
                            <a key={idx} href={action.href} style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 12px',
                                borderRadius: '999px',
                                background: 'white',
                                border: '1px solid var(--border-color)',
                                color: 'var(--primary)',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                textDecoration: 'none'
                            }}>
                                <i className={`fa-solid ${action.icon}`}></i>
                                {lang === 'hi' ? action.labelHi : action.labelEn}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* Quick Links Portal Grid */}
            <section style={{ padding: '30px 30px 40px', background: 'var(--surface)' }}>
                <h3 style={{
                    fontSize: '1.25rem',
                    color: 'var(--primary)',
                    fontWeight: 800,
                    marginBottom: '25px',
                    borderBottom: '3px solid var(--accent)',
                    display: 'inline-block',
                    paddingBottom: '5px'
                }}>{c.linksTitle}</h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: '15px'
                }}>
                    {linkCards.map((card, i) => (
                        <a 
                            key={i} 
                            href={card.href}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '20px 10px',
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--radius-lg)',
                                textAlign: 'center',
                                background: 'var(--surface)',
                                transition: 'all var(--transition-normal)',
                                boxShadow: 'var(--shadow-sm)',
                                minHeight: '120px',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.borderColor = card.color;
                                e.currentTarget.style.transform = 'translateY(-3px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.borderColor = 'var(--border-color)';
                                e.currentTarget.style.transform = 'none';
                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                            }}
                        >
                            <i className={`fa-solid ${card.icon}`} style={{ fontSize: '1.8rem', color: card.color, marginBottom: '12px' }}></i>
                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                                {lang === 'hi' ? card.labelHi : card.labelEn}
                            </span>
                        </a>
                    ))}
                </div>
            </section>

            {/* Information Dashboards */}
            <section style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '25px',
                padding: '0 30px 40px 30px',
                background: 'var(--surface)'
            }}>
                {/* News Card */}
                <div style={{
                    background: 'var(--background)',
                    border: '1px solid var(--border-color)',
                    padding: '25px',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <h4 style={{ fontSize: '1.05rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fa-solid fa-bullhorn" style={{ color: 'var(--accent)' }}></i>
                        {c.latestNews}
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {latestNotices.map((n, i) => (
                            <div key={i} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                                <a href="/notice" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)' }}>
                                    {lang === 'hi' ? n.titleHi : n.titleEn}
                                </a>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '4px' }}>{n.date}</div>
                            </div>
                        ))}
                    </div>
                    <a href="/notice" style={{ color: 'var(--primary-light)', fontWeight: 700, fontSize: '0.85rem', marginTop: '15px', display: 'inline-block' }}>
                        {c.viewAll}
                    </a>
                </div>

                {/* Quick Access Actions */}
                <div style={{
                    background: 'var(--background)',
                    border: '1px solid var(--border-color)',
                    padding: '25px',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <h4 style={{ fontSize: '1.05rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fa-solid fa-link" style={{ color: 'var(--accent)' }}></i>
                        {c.quickAccess}
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <a href="/guideline" style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--surface)',
                            border: '1px solid var(--border-color)',
                            padding: '12px 15px',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--primary-light)',
                            fontWeight: 600,
                            fontSize: '0.88rem'
                        }}>
                            <span>हिंदी टाइपिंग टूल्स डाउनलोड</span>
                            <i className="fa-solid fa-download"></i>
                        </a>
                        <a href="/guideline" style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--surface)',
                            border: '1px solid var(--border-color)',
                            padding: '12px 15px',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--primary-light)',
                            fontWeight: 600,
                            fontSize: '0.88rem'
                        }}>
                            <span>यूनिकोड फॉन्ट गाइड</span>
                            <i className="fa-solid fa-file-pdf"></i>
                        </a>
                        <a href="/e-dictionary" style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: 'var(--surface)',
                            border: '1px solid var(--border-color)',
                            padding: '12px 15px',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--primary-light)',
                            fontWeight: 600,
                            fontSize: '0.88rem'
                        }}>
                            <span>कार्यालयी शब्दावली (Glossary)</span>
                            <i className="fa-solid fa-chevron-right"></i>
                        </a>
                    </div>
                </div>

                {/* OL Usage Stats Chart */}
                <div style={{
                    background: 'var(--background)',
                    border: '1px solid var(--border-color)',
                    padding: '25px',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <h4 style={{ fontSize: '1.05rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fa-solid fa-chart-pie" style={{ color: 'var(--accent)' }}></i>
                        {c.statsTitle}
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold', marginBottom: '4px' }}>
                                <span>{c.statOl}</span>
                                <span style={{ float: 'right' }}>62.45%</span>
                            </div>
                            <div style={{ background: '#CBD5E1', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ background: 'var(--primary)', width: '62.45%', height: '100%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold', marginBottom: '4px' }}>
                                <span>{c.statBi}</span>
                                <span style={{ float: 'right' }}>28.18%</span>
                            </div>
                            <div style={{ background: '#CBD5E1', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ background: 'var(--accent)', width: '28.18%', height: '100%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold', marginBottom: '4px' }}>
                                <span>{c.statEn}</span>
                                <span style={{ float: 'right' }}>9.37%</span>
                            </div>
                            <div style={{ background: '#CBD5E1', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ background: '#EF4444', width: '9.37%', height: '100%' }}></div>
                            </div>
                        </div>
                    </div>
                    <a href="/misc" style={{ color: 'var(--primary-light)', fontWeight: 700, fontSize: '0.85rem', marginTop: '15px', display: 'inline-block', textAlign: 'center' }}>
                        {c.viewReport}
                    </a>
                </div>
            </section>
        </div>
    );
}
