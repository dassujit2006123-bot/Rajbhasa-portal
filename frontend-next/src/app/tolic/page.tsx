'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, JSON_HEADERS } from '@/lib/api';

interface TolicCardItem {
    id: number;
    title: string;
    ref: string;
    date?: string;
    icon: string;
    iconClass: string;
}

interface TolicApiItem {
    id: number;
    title_hi: string;
    title_en: string;
    ref_number: string;
    date?: string;
}

export default function TolicPage() {
    const { isAuthenticated, userRole } = useAuth();
    const isAdmin = isAuthenticated && userRole === 'admin';
    const [lang, setLang] = useState<'hi' | 'en'>('hi');

    const [activeCards, setActiveCards] = useState<TolicCardItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    const [newTitle, setNewTitle] = useState('');
    const [newDate, setNewDate] = useState('');
    const [showAdminForm, setShowAdminForm] = useState(false);
    const [editingTolicId, setEditingTolicId] = useState<number | null>(null);

    const initialTolicCards: TolicCardItem[] = [
        {
            id: 1,
            title: "नराकास अर्धवार्षिक बैठक सूचना व एजेंडा (45वीं बैठक)",
            ref: "संदर्भ: नराकास/दिल्ली/2026/04 | 12 जून 2026",
            icon: "blue",
            iconClass: "fa-regular fa-file-lines"
        },
        {
            id: 2,
            title: "पिछली बैठक की कार्यवृत्त (Minutes of Meeting)",
            ref: "दिनांक: 15 जनवरी 2026",
            icon: "green",
            iconClass: "fa-solid fa-handshake"
        },
        {
            id: 3,
            title: "छमाही प्रगति रिपोर्ट फॉर्म",
            ref: "सदस्य कार्यालयों हेतु प्रपत्र",
            icon: "amber",
            iconClass: "fa-solid fa-chart-pie"
        }
    ];

    const formatDate = useCallback((dateStr: string) => {
        if (!dateStr) return '';
        if (/[a-zA-Z]/.test(dateStr) || /[\u0900-\u097F]/.test(dateStr)) return dateStr;
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const year = parts[0];
            const monthIndex = parseInt(parts[1], 10) - 1;
            const day = parseInt(parts[2], 10);
            const monthsHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
            const monthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const months = currentLang === 'en' ? monthsEn : monthsHi;
            if (monthIndex >= 0 && monthIndex < 12) {
                return `${day} ${months[monthIndex]} ${year}`;
            }
        }
        return dateStr;
    }, []);

    const loadTolicCards = useCallback(async () => {
        try {
            const res = await apiFetch('/api/tolic-meetings/');
            if (!res.ok) throw new Error('API server returned error');
            const data: TolicApiItem[] = await res.json();
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const mapped = data.map((item) => ({
                id: item.id,
                title: currentLang === 'en' ? item.title_en : item.title_hi,
                ref: `${currentLang === 'en' ? 'Ref' : 'संदर्भ'}: ${item.ref_number} | ${formatDate(item.date || '')}`,
                icon: "blue",
                iconClass: "fa-regular fa-file-lines"
            }));
            setActiveCards(mapped);
        } catch {
            console.log('Django API offline, loading TOLIC from localStorage...');
            const local = localStorage.getItem('drdo-tolic-cards');
            const parsed: TolicCardItem[] = local ? JSON.parse(local) : initialTolicCards;
            if (!local) localStorage.setItem('drdo-tolic-cards', JSON.stringify(parsed));
            
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const formatted = parsed.map(item => {
                if (item.date) {
                    return {
                        ...item,
                        ref: `${currentLang === 'en' ? 'Ref' : 'संदर्भ'}: ${item.ref || 'TOLIC-LOCAL'} | ${formatDate(item.date)}`
                    };
                }
                return item;
            });
            setActiveCards(formatted);
        }
    }, [formatDate, initialTolicCards]);

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        loadTolicCards();
        return () => window.removeEventListener('languageChange', updateLang);
    }, [loadTolicCards]);

    // Admin Action: Create TOLIC Card
    const handleCreateTolic = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle || !newDate) return;

        const payload = {
            title_hi: newTitle,
            title_en: newTitle,
            date: newDate,
            ref_number: "TOLIC-" + Math.floor(Math.random() * 900 + 100)
        };

        try {
            const res = await apiFetch('/api/tolic-meetings/', {
                method: editingTolicId ? 'PUT' : 'POST',
                headers: JSON_HEADERS,
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'TOLIC बैठक सूचना सफलतापूर्वक लाइव प्रकाशित कर दी गई है!' : 'TOLIC meeting published successfully!');
            setNewTitle('');
            setNewDate('');
            setShowAdminForm(false);
            setEditingTolicId(null);
            loadTolicCards();
        } catch {
            console.log('Django API offline, saving TOLIC card locally...');
            const local = localStorage.getItem('drdo-tolic-cards');
            let parsed: TolicCardItem[] = local ? JSON.parse(local) : initialTolicCards;
            if (editingTolicId) {
                parsed = parsed.map(item => item.id === editingTolicId ? { ...item, title: newTitle, date: newDate, ref: `TOLIC-LOCAL | ${newDate}` } : item);
            } else {
                const nextId = parsed.length > 0 ? Math.max(...parsed.map(c => c.id)) + 1 : 1;
                parsed.unshift({ id: nextId, title: newTitle, date: newDate, ref: 'TOLIC-LOCAL', icon: 'amber', iconClass: 'fa-regular fa-file-lines' });
            }
            localStorage.setItem('drdo-tolic-cards', JSON.stringify(parsed));
            alert(lang === 'hi' ? 'सफलता: बैठक सूचना को (Local Storage) में सहेज लिया गया है।' : 'Success: meeting notice saved locally.');
            setNewTitle('');
            setNewDate('');
            setShowAdminForm(false);
            setEditingTolicId(null);
            loadTolicCards();
        }
    };

    const handleEditTolic = (card: TolicCardItem) => {
        setEditingTolicId(card.id);
        setNewTitle(card.title);
        setNewDate(card.date || '');
        setShowAdminForm(true);
    };

    const handleDeleteTolic = async (id: number) => {
        if (!window.confirm(lang === 'hi' ? 'क्या आप इस TOLIC प्रविष्टि को हटाना चाहते हैं?' : 'Delete this TOLIC entry?')) return;
        try {
            const res = await apiFetch(`/api/tolic-meetings/${id}/`, { method: 'DELETE' });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'TOLIC प्रविष्टि हटा दी गई।' : 'TOLIC entry deleted.');
            loadTolicCards();
        } catch {
            const local = localStorage.getItem('drdo-tolic-cards');
            if (local) {
                const parsed = JSON.parse(local).filter((item: TolicCardItem) => item.id !== id);
                localStorage.setItem('drdo-tolic-cards', JSON.stringify(parsed));
                loadTolicCards();
            }
        }
    };

    // Client-side PDF download for TOLIC meetings
    const downloadTolicPDF = (title: string, ref: string) => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const html = `
            <html>
            <head>
                <title>${title}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; color: #1E293B; line-height: 1.6; }
                    .header { text-align: center; border-bottom: 3px double #0A255C; padding-bottom: 15px; margin-bottom: 30px; }
                    .org-title { font-size: 1.4rem; font-weight: 800; color: #0A255C; letter-spacing: 0.5px; margin: 0; }
                    .dept-title { font-size: 1.1rem; font-weight: 600; color: #E5A93C; margin: 5px 0 0 0; }
                    .title { font-size: 1.6rem; font-weight: 800; color: #0A255C; margin: 25px 0 15px 0; text-align: center; }
                    .meta { display: flex; justify-content: space-between; font-size: 0.95rem; color: #64748B; border-bottom: 1px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 30px; }
                    .content { font-size: 1.15rem; color: #1E293B; margin-bottom: 60px; }
                    .footer-sign { float: right; text-align: center; margin-top: 30px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1 class="org-title">नगर राजभाषा कार्यान्वयन समिति (नराकास)</h1>
                    <h2 class="org-title" style="font-size:1.2rem; margin-top:5px;">TOWN OFFICIAL LANGUAGE IMPLEMENTATION COMMITTEE (TOLIC)</h2>
                    <h3 class="dept-title">संबद्ध सदस्य कार्यालय: रक्षा अनुसंधान एवं विकास संगठन (DRDO)</h3>
                </div>
                <div class="title">${title}</div>
                <div class="meta">
                    <span><strong>विवरण / Ref:</strong> ${ref}</span>
                    <span><strong>समिति:</strong> नराकास सचिवालय</span>
                </div>
                <div class="content">
                    <p>सभी सदस्य कार्यालयों को सूचित किया जाता है कि नगर राजभाषा कार्यान्वयन समिति (नराकास) की बैठक से संबंधित विवरण ऊपर अंकित है।</p>
                    <p>बैठक की कार्यसूची, प्रगति समीक्षा और राजभाषा नीति के अनुपालन के संबंध में विस्तृत दिशा-निर्देश इस प्रपत्र के साथ संलग्न हैं। सभी सदस्य प्रमुखों से अनुरोध है कि बैठक में नियत समय पर अपनी उपस्थिति सुनिश्चित करें तथा अर्धवार्षिक प्रगति रिपोर्ट प्रस्तुत करें।</p>
                </div>
                <div class="footer-sign">
                    <strong>सदस्य सचिव, नराकास</strong><br/>
                    DRDO मुख्यालय, नई दिल्ली
                </div>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        setTimeout(() => {
            printWindow.close();
        }, 500);
    };

    // Client-side Word download for TOLIC meetings
    const downloadTolicWord = (title: string, ref: string) => {
        const html = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <title>${title}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; }
                    .header { text-align: center; border-bottom: 2px solid #0A255C; padding-bottom: 10px; margin-bottom: 25px; }
                    .org-title { font-size: 16pt; font-weight: bold; color: #0A255C; text-align: center; }
                    .dept-title { font-size: 12pt; font-weight: bold; color: #E5A93C; text-align: center; margin-top: 5px; }
                    .title { font-size: 18pt; font-weight: bold; color: #0A255C; text-align: center; margin-top: 20px; margin-bottom: 15px; }
                    .meta-table { width: 100%; border-bottom: 1px solid #E2E8F0; padding-bottom: 8px; margin-bottom: 20px; }
                    .meta-cell { font-size: 10pt; color: #64748B; }
                    .content { font-size: 11pt; line-height: 1.6; margin-top: 20px; margin-bottom: 40px; }
                    .footer-sign { text-align: right; margin-top: 40px; font-size: 11pt; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="org-title">TOWN OFFICIAL LANGUAGE IMPLEMENTATION COMMITTEE (TOLIC)</div>
                    <div class="dept-title">Member Office: DRDO HQ / नराकास सचिवालय</div>
                </div>
                <div class="title">${title}</div>
                <table class="meta-table">
                    <tr>
                        <td class="meta-cell"><strong>विवरण / Ref:</strong> ${ref}</td>
                        <td class="meta-cell" style="text-align: right;"><strong>समिति:</strong> नराकास सचिवालय</td>
                    </tr>
                </table>
                <div class="content">
                    <p>सभी सदस्य कार्यालयों को सूचित किया जाता है कि नगर राजभाषा कार्यान्वयन समिति (नराकास) की बैठक से संबंधित विवरण ऊपर अंकित है।</p>
                    <p>बैठक की कार्यसूची, प्रगति समीक्षा और राजभाषा नीति के अनुपालन के संबंध में विस्तृत दिशा-निर्देश इस प्रपत्र के साथ संलग्न हैं। सभी सदस्य प्रमुखों से अनुरोध है कि बैठक में नियत समय पर अपनी उपस्थिति सुनिश्चित करें तथा अर्धवार्षिक प्रगति रिपोर्ट प्रस्तुत करें।</p>
                </div>
                <div class="footer-sign">
                    <strong>सदस्य सचिव, नराकास</strong><br/>
                    DRDO मुख्यालय, नई दिल्ली
                </div>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const cleanTitle = title.replace(/[^a-zA-Z0-9\u0900-\u097F\s]/g, '').trim().replace(/\s+/g, '_');
        a.download = `${cleanTitle}_Document.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Filter meeting cards
    const filteredCards = activeCards.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--accent)', paddingBottom: '10px', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-users-gear" style={{ color: 'var(--accent)' }}></i>
                        <span>{lang === 'hi' ? 'नगर राजभाषा कार्यान्वयन समिति (नराकास)' : 'Town Official Language Implementation Committee (TOLIC)'}</span>
                    </h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'नराकास बैठक सूचना, कार्यसूची, एजेंडा एवं कार्यवृत्त पोर्टल' : 'TOLIC meeting alerts, schedules, agendas & minutes archive'}
                    </p>
                </div>

                {/* Admin controls toggle */}
                {isAdmin && (
                    <button 
                        onClick={() => setShowAdminForm(!showAdminForm)} 
                        className="btn-primary" 
                        style={{ background: showAdminForm ? '#EF4444' : 'var(--primary)', borderColor: showAdminForm ? '#EF4444' : 'var(--primary)' }}
                    >
                        <i className={`fa-solid ${showAdminForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                        <span>{showAdminForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'एडमिन बैठक जोड़ें' : 'Add TOLIC Meeting')}</span>
                    </button>
                )}
            </div>

            {/* Admin Add Meeting Card Form */}
            {isAdmin && showAdminForm && (
                <div className="dashboard-card" style={{ marginBottom: '25px' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '15px' }}>
                        {lang === 'hi' ? 'नई नराकास बैठक / एजेंडा की प्रविष्टि' : 'Add New TOLIC Meeting Card'}
                    </h4>
                    <form onSubmit={handleCreateTolic} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', alignItems: 'end' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                {lang === 'hi' ? 'शीर्षक / बैठक का नाम *' : 'Meeting Title / Description *'}
                            </label>
                            <input 
                                type="text" 
                                required 
                                value={newTitle}
                                onChange={e => setNewTitle(e.target.value)}
                                placeholder={lang === 'hi' ? 'जैसे: 46वीं नराकास अर्धवार्षिक बैठक' : 'e.g. 46th TOLIC Half-yearly Meeting'}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                {lang === 'hi' ? 'बैठक दिनांक *' : 'Meeting Date *'}
                            </label>
                            <input 
                                type="date" 
                                required 
                                value={newDate}
                                onChange={e => setNewDate(e.target.value)}
                            />
                        </div>
                        <div style={{ gridColumn: 'span 3', display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                            <button type="submit" className="btn-primary">
                                <i className="fa-solid fa-cloud-arrow-up"></i>
                                <span>{lang === 'hi' ? 'पोर्टल पर लाइव पब्लिश करें' : 'Publish Live to Portal'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search filter bar */}
            <div style={{ marginBottom: '25px', display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ position: 'relative', width: '300px' }}>
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder={lang === 'hi' ? 'बैठक का नाम खोजें...' : 'Search meeting files...'}
                        style={{ padding: '8px 12px', fontSize: '0.88rem' }}
                    />
                </div>
            </div>

            {/* Cards Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '25px'
            }}>
                {filteredCards.map(c => (
                    <div 
                        key={c.id} 
                        style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-lg)',
                            padding: '20px',
                            boxShadow: 'var(--shadow-sm)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            minHeight: '180px'
                        }}
                    >
                        <div>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                background: c.icon === 'blue' ? '#EAF3FC' : (c.icon === 'green' ? '#EBF7EC' : '#FFF8EB'),
                                color: c.icon === 'blue' ? 'var(--primary-light)' : (c.icon === 'green' ? 'var(--green-success)' : 'var(--accent)'),
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                marginBottom: '15px'
                            }}>
                                <i className={c.iconClass}></i>
                            </div>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.3, marginBottom: '6px' }}>{c.title}</h4>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-light)', fontWeight: 600 }}>{c.ref}</p>
                        </div>
                        
                        {/* Download buttons */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '10px',
                            borderTop: '1px solid var(--border-color)',
                            paddingTop: '15px',
                            marginTop: '15px'
                        }}>
                            {isAdmin && (
                                <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '8px' }}>
                                    <button onClick={() => handleEditTolic(c)} style={{ padding: '5px 8px', fontSize: '0.72rem', border: '1px solid #2563EB', color: '#2563EB', borderRadius: 'var(--radius-md)', background: 'white' }}><i className="fa-solid fa-pen"></i></button>
                                    <button onClick={() => handleDeleteTolic(c.id)} style={{ padding: '5px 8px', fontSize: '0.72rem', border: '1px solid #EF4444', color: '#EF4444', borderRadius: 'var(--radius-md)', background: 'white' }}><i className="fa-solid fa-trash"></i></button>
                                </div>
                            )}
                            <button 
                                onClick={() => downloadTolicPDF(c.title, c.ref)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    padding: '6px 0',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold',
                                    background: '#FFF5F5',
                                    border: '1px solid #FEB2B2',
                                    color: '#E53E3E',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fa-regular fa-file-pdf"></i> PDF
                            </button>
                            <button 
                                onClick={() => downloadTolicWord(c.title, c.ref)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    padding: '6px 0',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold',
                                    background: '#F0F4F8',
                                    border: '1px solid #CBD5E0',
                                    color: '#2B579A',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer'
                                }}
                            >
                                <i className="fa-regular fa-file-word"></i> Word
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
