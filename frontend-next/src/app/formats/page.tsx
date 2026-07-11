'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiUrl, apiFetch, JSON_HEADERS } from '@/lib/api';

interface FormatItem {
    id: number;
    title: string;
    description: string;
    category: string;
    downloadUrl: string;
    fileSize: string;
}

export default function FormatsPage() {
    const { isAuthenticated, userRole } = useAuth();
    const isAdmin = isAuthenticated && userRole === 'admin';
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const [activeFormats, setActiveFormats] = useState<FormatItem[]>([]);
    
    // Admin fields
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newCategory, setNewCategory] = useState('पत्राचार');
    const [showAdminForm, setShowAdminForm] = useState(false);
    const [editingFormatId, setEditingFormatId] = useState<number | null>(null);

    const initialFormats: FormatItem[] = [
        {
            id: 1,
            title: "सरकारी पत्राचार प्रारूप (Official Letter Format)",
            description: "डीआरडीओ मुख्यालय एवं अन्य प्रयोगशालाओं के साथ पत्राचार हेतु मानक हिंदी/द्विभाषी प्रारूप।",
            category: "पत्राचार",
            downloadUrl: "#",
            fileSize: "140 KB"
        },
        {
            id: 2,
            title: "कार्यालय आदेश प्रारूप (Office Order Template)",
            description: "सामान्य प्रशासनिक आदेशों एवं सूचनाओं के लिए मानक द्विभाषी कार्यालय आदेश फ़ॉर्मेट।",
            category: "कार्यालय आदेश",
            downloadUrl: "#",
            fileSize: "95 KB"
        },
        {
            id: 3,
            title: "छमाही प्रगति रिपोर्ट प्रपत्र (Half-Yearly Progress Report Form)",
            description: "राजभाषा कार्यान्वयन की छमाही प्रगति रिपोर्ट दर्ज करने के लिए अधिकृत एक्सेल/वर्ड प्रपत्र।",
            category: "रिपोर्ट",
            downloadUrl: "#",
            fileSize: "280 KB"
        },
        {
            id: 4,
            title: "हिंदी पखवाड़ा प्रतियोगिता भागीदारी फॉर्म",
            description: "वार्षिक हिंदी पखवाड़ा प्रतियोगिताओं में ऑनलाइन/ऑफलाइन नामांकन हेतु आवेदन प्रपत्र।",
            category: "प्रतियोगिता",
            downloadUrl: "#",
            fileSize: "85 KB"
        }
    ];

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        loadFormats();
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    const loadFormats = async () => {
        try {
            const res = await apiFetch('/api/document-formats/');
            if (!res.ok) throw new Error('API server returned error');
            const data = await res.json();
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const mapped = data.map((item: any) => ({
                id: item.id,
                title: currentLang === 'en' ? item.title_en : item.title_hi,
                description: currentLang === 'en' ? item.description_en : item.description_hi,
                category: item.category,
                downloadUrl: item.file || "#",
                fileSize: item.file_size || "120 KB"
            }));
            setActiveFormats(mapped);
        } catch (err) {
            console.log('Django API offline, loading formats from localStorage...');
            let local = localStorage.getItem('drdo-formats');
            let parsed = local ? JSON.parse(local) : initialFormats;
            if (!local) localStorage.setItem('drdo-formats', JSON.stringify(parsed));
            setActiveFormats(parsed);
        }
    };

    const handleCreateFormat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle || !newDesc) return;

        const payload = {
            title_hi: newTitle,
            title_en: newTitle,
            description_hi: newDesc,
            description_en: newDesc,
            category: newCategory,
            file_size: "120 KB"
        };

        try {
            const res = await apiFetch(editingFormatId ? `/api/document-formats/${editingFormatId}/` : '/api/document-formats/', {
                method: editingFormatId ? 'PUT' : 'POST',
                headers: JSON_HEADERS,
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'प्रपत्र प्रारूप सफलतापूर्वक अपडेट कर दिया गया है!' : 'Format updated successfully!');
            setNewTitle('');
            setNewDesc('');
            setShowAdminForm(false);
            setEditingFormatId(null);
            loadFormats();
        } catch (err) {
            console.log('Django API offline, saving format locally...');
            let local = localStorage.getItem('drdo-formats');
            let parsed: FormatItem[] = local ? JSON.parse(local) : initialFormats;
            if (editingFormatId) {
                parsed = parsed.map(item => item.id === editingFormatId ? { ...item, title: newTitle, description: newDesc, category: newCategory } : item);
            } else {
                const nextId = parsed.length > 0 ? Math.max(...parsed.map(f => f.id)) + 1 : 1;
                parsed.unshift({ id: nextId, title: newTitle, description: newDesc, category: newCategory, downloadUrl: '#', fileSize: '120 KB' });
            }
            localStorage.setItem('drdo-formats', JSON.stringify(parsed));
            alert(lang === 'hi' ? 'सफलता: प्रपत्र प्रारूप को (Local Storage) में सहेज लिया गया है।' : 'Success: Format saved locally.');
            setNewTitle('');
            setNewDesc('');
            setShowAdminForm(false);
            setEditingFormatId(null);
            loadFormats();
        }
    };

    const handleEditFormat = (format: FormatItem) => {
        setEditingFormatId(format.id);
        setNewTitle(format.title);
        setNewDesc(format.description);
        setNewCategory(format.category);
        setShowAdminForm(true);
    };

    const handleDeleteFormat = async (id: number) => {
        if (!window.confirm(lang === 'hi' ? 'क्या आप इस प्रारूप को हटाना चाहते हैं?' : 'Delete this format?')) return;
        try {
            const res = await apiFetch(`/api/document-formats/${id}/`, { method: 'DELETE' });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'प्रारूप हटा दिया गया।' : 'Format deleted.');
            loadFormats();
        } catch (err) {
            let local = localStorage.getItem('drdo-formats');
            if (local) {
                const parsed = JSON.parse(local).filter((item: FormatItem) => item.id !== id);
                localStorage.setItem('drdo-formats', JSON.stringify(parsed));
                loadFormats();
            }
        }
    };

    const categories = ['All', 'पत्राचार', 'कार्यालय आदेश', 'रिपोर्ट', 'प्रतियोगिता'];

    const filteredFormats = activeFormats.filter(f => {
        const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              f.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || f.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--accent)', paddingBottom: '10px', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-regular fa-folder-open" style={{ color: 'var(--accent)' }}></i>
                        <span>{lang === 'hi' ? 'उपयोगी आधिकारिक प्रपत्र एवं प्रारूप' : 'Useful Office Forms & Formats'}</span>
                    </h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'राजभाषा सरकारी पत्राचार, कार्यालय ज्ञापनों एवं रिपोर्ट के मानक प्रारूप' : 'Standard templates for correspondence, notes, and report structures'}
                    </p>
                </div>
                {isAdmin && (
                    <button onClick={() => setShowAdminForm(!showAdminForm)} className="btn-primary">
                        <i className={`fa-solid ${showAdminForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                        <span>{showAdminForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'नया प्रपत्र जोड़ें' : 'Add New Format')}</span>
                    </button>
                )}
            </div>

            {/* Admin Form */}
            {isAdmin && showAdminForm && (
                <div className="dashboard-card" style={{ marginBottom: '25px' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '15px' }}>
                        {lang === 'hi' ? 'एडमिन: नया राजभाषा प्रपत्र प्रारूप जोड़ें' : 'Admin: Upload New Format Template'}
                    </h4>
                    <form onSubmit={handleCreateFormat} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', alignItems: 'end' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                {lang === 'hi' ? 'प्रपत्र का नाम / शीर्षक *' : 'Format Title *'}
                            </label>
                            <input 
                                type="text" 
                                required 
                                value={newTitle}
                                onChange={e => setNewTitle(e.target.value)}
                                placeholder={lang === 'hi' ? 'जैसे: अवकाश आवेदन द्विभाषी प्रारूप' : 'e.g. Bilingual Leave Application Form'}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                {lang === 'hi' ? 'श्रेणी *' : 'Category *'}
                            </label>
                            <select 
                                value={newCategory}
                                onChange={e => setNewCategory(e.target.value)}
                            >
                                <option value="पत्राचार">पत्राचार (Letters)</option>
                                <option value="कार्यालय आदेश">कार्यालय आदेश (Orders)</option>
                                <option value="रिपोर्ट">रिपोर्ट (Reports)</option>
                                <option value="प्रतियोगिता">प्रतियोगिता (Contests)</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: 'span 3' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>
                                {lang === 'hi' ? 'संक्षिप्त विवरण *' : 'Short Description *'}
                            </label>
                            <textarea 
                                required 
                                value={newDesc}
                                onChange={e => setNewDesc(e.target.value)}
                                style={{ height: '70px' }}
                                placeholder={lang === 'hi' ? 'प्रारूप का संक्षिप्त विवरण लिखें...' : 'Enter a brief description...'}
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

            {/* Filter Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px', marginBottom: '25px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '5px' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}
                            style={{ padding: '6px 15px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                        >
                            {cat === 'All' ? (lang === 'hi' ? 'सभी प्रारूप' : 'All Formats') : cat}
                        </button>
                    ))}
                </div>
                <div style={{ width: '300px' }}>
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder={lang === 'hi' ? 'यहाँ खोजें...' : 'Search formats...'}
                        style={{ padding: '8px 12px', fontSize: '0.88rem' }}
                    />
                </div>
            </div>

            {/* Formats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '20px'
            }}>
                {filteredFormats.map(f => (
                    <div 
                        key={f.id}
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
                            <span style={{
                                background: '#EAF3FC', color: 'var(--primary-light)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold'
                            }}>{f.category}</span>
                            <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--primary)', marginTop: '10px', marginBottom: '8px', lineHeight: 1.3 }}>{f.title}</h4>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-light)', lineHeight: 1.4 }}>{f.description}</p>
                        </div>
                        
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            borderTop: '1px solid var(--border-color)',
                            paddingTop: '12px',
                            marginTop: '15px'
                        }}>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 600 }}>
                                <i className="fa-regular fa-file"></i> {f.fileSize}
                            </span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {isAdmin && (
                                    <>
                                        <button onClick={() => handleEditFormat(f)} style={{ padding: '5px 8px', fontSize: '0.72rem', border: '1px solid #2563EB', color: '#2563EB', borderRadius: 'var(--radius-md)', background: 'white' }}><i className="fa-solid fa-pen"></i></button>
                                        <button onClick={() => handleDeleteFormat(f.id)} style={{ padding: '5px 8px', fontSize: '0.72rem', border: '1px solid #EF4444', color: '#EF4444', borderRadius: 'var(--radius-md)', background: 'white' }}><i className="fa-solid fa-trash"></i></button>
                                    </>
                                )}
                                <button 
                                    onClick={() => downloadFormat(f, 'pdf', lang)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '5px 10px',
                                        fontSize: '0.72rem',
                                        fontWeight: 'bold',
                                        background: '#DC2626',
                                        border: 'none',
                                        color: 'white',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        transition: 'background .15s'
                                    }}
                                    title={lang === 'hi' ? 'PDF डाउनलोड करें' : 'Download PDF'}
                                >
                                    <i className="fa-solid fa-file-pdf"></i> PDF
                                </button>
                                <button 
                                    onClick={() => downloadFormat(f, 'doc', lang)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '5px 10px',
                                        fontSize: '0.72rem',
                                        fontWeight: 'bold',
                                        background: '#1E40AF',
                                        border: 'none',
                                        color: 'white',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'pointer',
                                        transition: 'background .15s'
                                    }}
                                    title={lang === 'hi' ? 'वर्ड (.doc) डाउनलोड करें' : 'Download Word (.doc)'}
                                >
                                    <i className="fa-solid fa-file-word"></i> DOC
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}

// ── Document generator for various DRDO/OL templates ──
function getDocumentContent(id: number, lang: 'hi' | 'en'): string {
    const today = new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    if (id === 1) {
        // Official Letter Format
        return `
        <div style="font-family:'Noto Sans Devanagari', Arial, sans-serif; padding: 20px; color: #1e293b; line-height: 1.6;">
            <div style="text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 20px; color:#0f172a;">भारत सरकार / Government of India</h2>
                <h3 style="margin: 5px 0 0; font-size: 16px; color:#0f172a;">रक्षा मंत्रालय / Ministry of Defence</h3>
                <h3 style="margin: 5px 0 0; font-size: 16px; color:#0A255C;">रक्षा अनुसंधान एवं विकास संगठन / Defence Research & Development Organisation (DRDO)</h3>
                <p style="margin: 5px 0 0; font-size: 12px; color: #475569;">डीआरडीओ भवन, राजाजी मार्ग, नई दिल्ली - 110011 / DRDO Bhawan, Rajaji Marg, New Delhi - 110011</p>
            </div>

            <table style="width: 100%; border: none; margin-bottom: 20px; font-size: 14px;">
                <tr>
                    <td style="border: none; padding: 0;"><strong>पत्र संख्या / Ref No:</strong> DRDO/HQ/OL/2026/102</td>
                    <td style="border: none; padding: 0; text-align: right;"><strong>दिनांक / Date:</strong> ${today}</td>
                </tr>
            </table>

            <div style="margin-bottom: 20px; font-size: 14px;">
                <strong>सेवा में / To,</strong><br/>
                निदेशक / The Director,<br/>
                संबद्ध प्रयोगशाला / Associated Laboratory,<br/>
                डीआरडीओ (रक्षा मंत्रालय) / DRDO (Ministry of Defence).
            </div>

            <div style="margin-bottom: 20px; font-size: 14px; background: #f8fafc; padding: 10px; border-left: 4px solid #0A255C;">
                <strong>विषय / Subject:</strong> राजभाषा नीति का पूर्ण अनुपालन एवं द्विभाषी रिपोर्ट प्रेषण। / Full compliance of Official Language Policy and submission of bilingual report.
            </div>

            <div style="margin-bottom: 20px; font-size: 14px;">
                महोदय / महोदया (Dear Sir / Madam),
            </div>

            <div style="text-align: justify; text-indent: 40px; margin-bottom: 15px; font-size: 14px;">
                उपरोक्त विषय के संदर्भ में सूचित किया जाता है कि गृह मंत्रालय, राजभाषा विभाग द्वारा जारी वार्षिक कार्यक्रम के अनुसार सभी कार्यालयीन कार्यवाहियों में हिंदी के प्रयोग को बढ़ावा देना अनिवार्य है। सभी प्रयोगशालाओं से अनुरोध है कि वे अपनी मासिक एवं छमाही प्रगति रिपोर्ट द्विभाषी रूप में ही प्रेषित करें।
            </div>
            <div style="text-align: justify; text-indent: 40px; margin-bottom: 30px; font-size: 14px; color: #334155;">
                In reference to the above subject, it is informed that as per the annual programme issued by the Ministry of Home Affairs, Department of Official Language, it is mandatory to promote the use of Hindi in all official proceedings. All laboratories are requested to send their monthly and half-yearly progress reports in bilingual form only.
            </div>

            <table style="width: 100%; border: none; margin-top: 40px; font-size: 14px;">
                <tr>
                    <td style="border: none; padding: 0; vertical-align: bottom;">संलग्न: यथोक्त / Encl: As above.</td>
                    <td style="border: none; padding: 0; text-align: right;">
                        भवदीय / Yours faithfully,<br/><br/><br/>
                        <strong>(राजीव शर्मा / Rajiv Sharma)</strong><br/>
                        निदेशक (राजभाषा) / Director (Official Language)
                    </td>
                </tr>
            </table>
        </div>`;
    } else if (id === 2) {
        // Office Order
        return `
        <div style="font-family:'Noto Sans Devanagari', Arial, sans-serif; padding: 20px; color: #1e293b; line-height: 1.6;">
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="margin: 0; font-size: 18px; color: #0A255C;">रक्षा अनुसंधान एवं विकास संगठन (DRDO)</h2>
                <h3 style="margin: 5px 0 0; font-size: 15px;">मुख्यालय, राजभाषा प्रभाग / OL Division, HQ</h3>
                <p style="margin: 5px 0 0; font-size: 12px; color: #475569;">नई दिल्ली / New Delhi</p>
            </div>

            <table style="width: 100%; border: none; margin-bottom: 20px; font-size: 14px; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px;">
                <tr>
                    <td style="border: none; padding: 0;"><strong>आदेश संख्या / Order No:</strong> DRDO/OL/ORDER/2026/45</td>
                    <td style="border: none; padding: 0; text-align: right;"><strong>दिनांक / Date:</strong> ${today}</td>
                </tr>
            </table>

            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="margin: 0; font-size: 16px; text-decoration: underline; color: #0f172a;">कार्यालय आदेश / OFFICE ORDER</h3>
            </div>

            <div style="text-align: justify; margin-bottom: 15px; font-size: 14px; line-height: 1.7;">
                राजभाषा अधिनियम, 1963 की धारा 3(3) के प्रावधानों के अनुपालन हेतु यह आदेश दिया जाता है कि मुख्यालय द्वारा जारी किए जाने वाले सभी सामान्य आदेश, परिपत्र, निविदाएं, और आधिकारिक सूचनाएं अनिवार्य रूप से द्विभाषी (हिंदी एवं अंग्रेजी) रूप में जारी की जाएंगी। सभी अनुभाग प्रमुख इसे तत्काल प्रभाव से लागू करना सुनिश्चित करें।
            </div>
            <div style="text-align: justify; margin-bottom: 30px; font-size: 14px; line-height: 1.7; color: #334155;">
                In compliance with the provisions of Section 3(3) of the Official Language Act, 1963, it is hereby ordered that all general orders, circulars, tenders, and official notifications issued by the Headquarters must be issued in bilingual (Hindi & English) form. All Section Heads shall ensure implementation of this with immediate effect.
            </div>

            <table style="width: 100%; border: none; margin-top: 40px; font-size: 14px;">
                <tr>
                    <td style="border: none; padding: 0;"></td>
                    <td style="border: none; padding: 0; text-align: right;">
                        आदेशानुसार / By Order,<br/><br/><br/>
                        <strong>(अमित कुमार / Amit Kumar)</strong><br/>
                        प्रशासनिक अधिकारी / Administrative Officer
                    </td>
                </tr>
            </table>

            <div style="margin-top: 30px; font-size: 12px; border-top: 1px dashed #cbd5e1; padding-top: 10px; color: #475569;">
                <strong>प्रतिलिपि प्रेषित / Distribution:</strong><br/>
                1. महानिदेशक (प्रशासन) के निजी सचिव / PS to DG (Admin)<br/>
                2. सभी अनुभाग प्रमुख / All Division Heads<br/>
                3. सूचना पटल / Notice Board<br/>
                4. गार्ड फाइल / Guard File
            </div>
        </div>`;
    } else if (id === 3) {
        // Half-Yearly Report
        return `
        <div style="font-family:'Noto Sans Devanagari', Arial, sans-serif; padding: 20px; color: #1e293b; line-height: 1.6;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 18px; color: #0A255C;">छमाही प्रगति रिपोर्ट प्रपत्र / Half-Yearly Progress Report</h2>
                <h3 style="margin: 5px 0 0; font-size: 14px; color: #475569;">राजभाषा हिंदी के प्रगामी प्रयोग के मूल्यांकन हेतु / Evaluation of Progressive Use of Hindi</h3>
            </div>

            <table style="width: 100%; border: none; margin-bottom: 15px; font-size: 13px;">
                <tr>
                    <td style="border: none; padding: 0;"><strong>प्रयोगशाला का नाम / Lab Name:</strong> ______________________</td>
                    <td style="border: none; padding: 0; text-align: right;"><strong>रिपोर्टिंग अवधि / Period:</strong> 1 अप्रैल से 30 सितंबर, 2026</td>
                </tr>
            </table>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 30px;">
                <thead>
                    <tr style="background-color: #f1f5f9;">
                        <th style="border: 1px solid #94a3b8; padding: 8px; text-align: center; width: 8%;">क्र.सं.<br/>S.No.</th>
                        <th style="border: 1px solid #94a3b8; padding: 8px; text-align: left; width: 52%;">मूल्यांकन मद / Evaluation Item</th>
                        <th style="border: 1px solid #94a3b8; padding: 8px; text-align: center; width: 20%;">लक्ष्य / Target</th>
                        <th style="border: 1px solid #94a3b8; padding: 8px; text-align: center; width: 20%;">वास्तविक स्थिति / Actual</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">1</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px;">हिंदी में पत्राचार का प्रतिशत (Correspondence in Hindi)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">80% ("क" क्षेत्र)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">_______ %</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">2</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px;">द्विभाषी रूप में जारी धारा 3(3) के दस्तावेज (Documents under Sec 3(3))</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">100%</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">_______ %</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">3</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px;">हिंदी में काम करने वाले कर्मचारियों की संख्या (Staff working in Hindi)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">100% (कार्यसाधक)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">_______</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">4</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px;">आयोजित हिंदी कार्यशालाओं की संख्या (Hindi Workshops conducted)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">न्यूनतम 4 प्रति वर्ष</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">_______</td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">5</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px;">हिंदी पुस्तकों की खरीद पर व्यय (Expenditure on Hindi Books)</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">पुस्तकालय बजट का 50%</td>
                        <td style="border: 1px solid #94a3b8; padding: 8px; text-align: center;">_______ %</td>
                    </tr>
                </tbody>
            </table>

            <table style="width: 100%; border: none; margin-top: 40px; font-size: 14px;">
                <tr>
                    <td style="border: none; padding: 0;">
                        <strong>हस्ताक्षर (राजभाषा अधिकारी)</strong><br/>
                        Signature (Rajbhasha Officer)
                    </td>
                    <td style="border: none; padding: 0; text-align: right;">
                        <strong>हस्ताक्षर (प्रयोगशाला निदेशक)</strong><br/>
                        Signature (Director of Lab) & Seal
                    </td>
                </tr>
            </table>
        </div>`;
    } else {
        // Hindi Pakhwada Form (id === 4)
        return `
        <div style="font-family:'Noto Sans Devanagari', Arial, sans-serif; padding: 20px; color: #1e293b; line-height: 1.6;">
            <div style="text-align: center; margin-bottom: 25px; border-bottom: 2px double #334155; padding-bottom: 12px;">
                <h2 style="margin: 0; font-size: 18px; color: #0A255C;">डीआरडीओ हिंदी पखवाड़ा प्रतियोगिता - 2026</h2>
                <h3 style="margin: 5px 0 0; font-size: 14px; color: #475569;">भागीदारी एवं नामांकन आवेदन प्रपत्र / Contest Registration Form</h3>
            </div>

            <div style="font-size: 13px; line-height: 2.2;">
                <div><strong>1. प्रतिभागी का पूरा नाम (Name in block letters):</strong> ___________________________________</div>
                <div><strong>2. पदनाम (Designation):</strong> _______________________ <strong>कर्मचारी संख्या (ID No):</strong> ______________</div>
                <div><strong>3. प्रयोगशाला/स्थापना (Lab/Establishment):</strong> ______________________________________</div>
                <div><strong>4. अनुभाग/विभाग (Section/Department):</strong> _________________________________________</div>
                <div><strong>5. ईमेल/दूरभाष (Email / Intercom Phone):</strong> _________________________________________</div>
            </div>

            <div style="margin-top: 20px; font-size: 13px;">
                <strong>6. उन प्रतियोगिताओं के नाम जिनमें आप भाग लेना चाहते हैं (Select Contests):</strong>
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <thead>
                        <tr style="background-color: #f1f5f9;">
                            <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; width: 15%;">चुनें / Tick</th>
                            <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: left;">प्रतियोगिता का नाम / Contest Name</th>
                            <th style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; width: 30%;">दिनांक व समय / Date & Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">[  ]</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px;">हिंदी निबंध लेखन (Hindi Essay Writing)</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">14 Sep, 10:00 AM</td>
                        </tr>
                        <tr>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">[  ]</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px;">तात्कालिक भाषण (Debate / Elocution)</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">15 Sep, 02:00 PM</td>
                        </tr>
                        <tr>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">[  ]</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px;">हिंदी टंकण (Hindi Speed Typing Contest)</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">16 Sep, 11:00 AM</td>
                        </tr>
                        <tr>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">[  ]</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px;">राजभाषा प्रश्नोत्तरी (Official Language Quiz)</td>
                            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">17 Sep, 03:00 PM</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div style="margin-top: 20px; font-size: 12px; color: #64748b; font-style: italic;">
                * कृपया विधिवत भरा हुआ प्रपत्र 10 सितंबर 2026 तक राजभाषा अनुभाग में जमा कराना सुनिश्चित करें।
            </div>

            <table style="width: 100%; border: none; margin-top: 40px; font-size: 13px;">
                <tr>
                    <td style="border: none; padding: 0;">दिनांक: ______________</td>
                    <td style="border: none; padding: 0; text-align: right;">
                        ________________________<br/>
                        <strong>प्रतिभागी के हस्ताक्षर / Signature</strong>
                    </td>
                </tr>
            </table>
        </div>`;
    }
}

// ── Triggers download of selected document in PDF (print window) or Word doc format ──
function downloadFormat(f: FormatItem, type: 'pdf' | 'doc', lang: 'hi' | 'en') {
    const content = getDocumentContent(f.id, lang);

    if (type === 'pdf') {
        const win = window.open('', '_blank', 'width=950,height=750');
        if (!win) {
            alert(lang === 'hi' 
                ? 'पॉप-अप अवरुद्ध है! कृपया ब्राउज़र सेटिंग्स में पॉप-अप विंडो की अनुमति दें।' 
                : 'Pop-up is blocked! Please allow pop-ups in your browser settings.');
            return;
        }

        const printableHtml = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8"/>
    <title>${f.title}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap');
        body { font-family: 'Noto Sans Devanagari', Arial, sans-serif; background: white; margin: 0; padding: 30px; }
        @media print {
            body { padding: 0; }
        }
    </style>
</head>
<body>
    ${content}
    <script>
        window.onload = function() {
            setTimeout(function() { window.print(); }, 800);
        };
    <\/script>
</body>
</html>`;

        win.document.write(printableHtml);
        win.document.close();
    } else {
        // MS Word HTML-based document format (highly compatible with Word, LibreOffice)
        const wordHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
    <meta charset="UTF-8"/>
    <title>${f.title}</title>
    <!--[if gte mso 9]>
    <xml>
        <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
        </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.6; padding: 20px; }
    </style>
</head>
<body>
    ${content}
</body>
</html>`;

        const blob = new Blob(['\ufeff' + wordHtml], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${f.title.trim().replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '_')}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

