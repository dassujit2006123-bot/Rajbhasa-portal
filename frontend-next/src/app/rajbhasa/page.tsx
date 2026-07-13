'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface PolicyData {
    hiTitle: string;
    enTitle: string;
    hiContent: string;
    enContent: string;
}

const initialPolicies: Record<string, PolicyData> = {
    constitution: {
        hiTitle: 'संवैधानिक प्रावधान (अनुच्छेद 343 - 351)',
        enTitle: 'Constitutional Provisions (Articles 343 - 351)',
        hiContent: 'भारत के संविधान के भाग 17 में संघ की राजभाषा से संबंधित प्रावधान शामिल हैं। मुख्य धाराएं निम्नलिखित हैं:\n\n• अनुच्छेद 343(1): संघ की राजभाषा हिंदी और लिपि देवनागरी होगी।\n• अनुच्छेद 344: राजभाषा पर आयोग और संसद की समिति के गठन का प्रावधान है।\n• अनुच्छेद 351: हिंदी भाषा के विकास के लिए निर्देश देता है ताकि यह भारत की मिली-जुली संस्कृति के सभी तत्वों की अभिव्यक्ति का माध्यम बन सके।',
        enContent: 'Part 17 of the Constitution of India deals with the Official Language of the Union. The key provisions are:\n\n• Article 343(1): The official language of the Union shall be Hindi in Devanagari script.\n• Article 344: Provides for the constitution of a Commission and Committee of Parliament on Official Language.\n• Article 351: Directs the development and promotion of Hindi so that it may serve as a medium of expression for all elements of the composite culture of India.'
    },
    act: {
        hiTitle: 'राजभाषा अधिनियम, 1963',
        enTitle: 'Official Languages Act, 1963',
        hiContent: 'राजभाषा अधिनियम, 1963 (यथा संशोधित, 1967) उन भाषाओं का प्रावधान करता है जिनका उपयोग संघ के आधिकारिक उद्देश्यों, संसदीय कार्य, केंद्रीय और राज्य अधिनियमों और उच्च न्यायालयों में कतिपय प्रयोजनों के लिए किया जा सकता है।\n\nअधिनियम की धारा 3(3) के अनुसार, केंद्रीय सरकार के संकल्पों, सामान्य आदेशों, नियमों, अधिसूचनाओं, प्रशासनिक रिपोर्टों, प्रेस विज्ञप्तियों, संविदाओं, निविदाओं आदि के लिए हिंदी और अंग्रेजी दोनों भाषाओं का उपयोग अनिवार्य है।',
        enContent: 'The Official Languages Act, 1963 (as amended in 1967) provides for languages which may be used for the official purposes of the Union, for transaction of business in Parliament, for Central and State Acts and for certain purposes in High Courts.\n\nAccording to Section 3(3) of the Act, both Hindi and English must be used for resolutions, general orders, rules, notifications, administrative reports, press releases, contracts, tenders, etc. of the Central Government.'
    },
    rules: {
        hiTitle: 'राजभाषा नियम, 1976',
        enTitle: 'Official Languages Rules, 1976',
        hiContent: 'राजभाषा (संघ के शासकीय प्रयोजनों के लिए प्रयोग) नियम, 1976 देश भर के सरकारी कार्यालयों में हिंदी के प्रयोग की प्रगति की निगरानी के लिए अधिकृत नियम प्रदान करते हैं।\n\nइसके तहत देश को तीन क्षेत्रों में विभाजित किया गया है: क्षेत्र क (हिंदी भाषी राज्य), क्षेत्र ख (जैसे गुजरात, पंजाब, महाराष्ट्र), और क्षेत्र ग (दक्षिण और पूर्वोत्तर राज्य)। हिंदी में संचार का प्रतिशत इन क्षेत्रों के अनुसार निर्धारित होता है।',
        enContent: 'The Official Languages (Use for Official Purposes of the Union) Rules, 1976 provide a detailed framework to monitor the progress of Hindi usage across government departments.\n\nUnder these rules, the country is divided into three regions: Region A (Hindi-speaking states), Region B (e.g., Gujarat, Maharashtra, Punjab), and Region C (southern and north-eastern states). The target percentage of correspondence in Hindi is determined accordingly.'
    },
    annual: {
        hiTitle: 'गृह मंत्रालय का वार्षिक कार्यक्रम (2025-26)',
        enTitle: 'Annual Programme of the Ministry of Home Affairs (2025-26)',
        hiContent: 'राजभाषा विभाग हर साल केंद्रीय सरकारी कार्यालयों में हिंदी के प्रयोग को बढ़ावा देने के लिए एक वार्षिक कार्यक्रम जारी करता है। इसमें पत्राचार, फाइलों पर नोटिंग, और प्रशिक्षण संबंधी लक्ष्य निर्धारित होते हैं:\n\n• क्षेत्र क से पत्राचार लक्ष्य: 100%\n• क्षेत्र ख से पत्राचार लक्ष्य: 90%\n• क्षेत्र ग से पत्राचार लक्ष्य: 55%\n• फाइलों पर टिप्पणी (Noting): 75%',
        enContent: 'The Department of Official Language issues an Annual Programme every year outlining targets for Hindi correspondence, noting on files, training, and database bilingual setup:\n\n• Correspondence Targets for Region A: 100%\n• Correspondence Targets for Region B: 90%\n• Correspondence Targets for Region C: 55%\n• Noting on Files: 75%'
    }
};

export default function RajbhasaPolicyPage() {
    const { isAuthenticated, userRole } = useAuth();
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [activeTab, setActiveTab] = useState<string>('constitution');
    const [policies, setPolicies] = useState<Record<string, PolicyData>>({});
    
    // Edit Form State
    const [isEditing, setIsEditing] = useState(false);
    const [editHiTitle, setEditHiTitle] = useState('');
    const [editEnTitle, setEditEnTitle] = useState('');
    const [editHiContent, setEditHiContent] = useState('');
    const [editEnContent, setEditEnContent] = useState('');

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        loadPolicies();
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    const loadPolicies = () => {
        const local = localStorage.getItem('drdo-policies');
        const parsed = local ? JSON.parse(local) : initialPolicies;
        if (!local) localStorage.setItem('drdo-policies', JSON.stringify(parsed));
        setPolicies(parsed);
    };

    // Load active tab values into edit form fields
    const startEditing = () => {
        const activePol = policies[activeTab];
        if (activePol) {
            setEditHiTitle(activePol.hiTitle);
            setEditEnTitle(activePol.enTitle);
            setEditHiContent(activePol.hiContent);
            setEditEnContent(activePol.enContent);
            setIsEditing(true);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        const updated = { ...policies };
        updated[activeTab] = {
            hiTitle: editHiTitle,
            enTitle: editEnTitle,
            hiContent: editHiContent,
            enContent: editEnContent
        };
        localStorage.setItem('drdo-policies', JSON.stringify(updated));
        setPolicies(updated);
        setIsEditing(false);
        alert(lang === 'hi' ? 'नीति प्रपत्र सफलतापूर्वक अपडेट हो गया है!' : 'Policy content updated successfully!');
    };

    const content = {
        hi: {
            title: 'राजभाषा नीति (Language Policy)',
            subtitle: 'संवैधानिक प्रावधान, अधिनियम, नियम एवं नीतियां',
            tabConstitution: 'संवैधानिक प्रावधान',
            tabAct: 'राजभाषा अधिनियम',
            tabRules: 'राजभाषा नियम, 1976',
            tabAnnual: 'वार्षिक कार्यक्रम'
        },
        en: {
            title: 'Official Language Policy',
            subtitle: 'Constitutional provisions, Acts, Rules, and Guidelines',
            tabConstitution: 'Constitutional Provisions',
            tabAct: 'Official Languages Act',
            tabRules: 'Official Language Rules 1976',
            tabAnnual: 'Annual Program'
        }
    };

    const c = content[lang];
    const activePolicy = policies[activeTab];

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--accent)', paddingBottom: '10px', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-building-columns" style={{ color: 'var(--accent)' }}></i>
                        <span>{c.title}</span>
                    </h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {c.subtitle}
                    </p>
                </div>
                {isAuthenticated && userRole === 'admin' && !isEditing && (
                    <button onClick={startEditing} className="btn-primary">
                        <i className="fa-solid fa-pen-to-square"></i>
                        <span>{lang === 'hi' ? 'नीति संपादित करें' : 'Edit Policy'}</span>
                    </button>
                )}
            </div>

            <div className="dashboard-card" style={{ padding: '25px' }}>
                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '20px', overflowX: 'auto', gap: '10px' }}>
                    <button 
                        onClick={() => { setActiveTab('constitution'); setIsEditing(false); }}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'constitution' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'constitution' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabConstitution}
                    </button>
                    <button 
                        onClick={() => { setActiveTab('act'); setIsEditing(false); }}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'act' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'act' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabAct}
                    </button>
                    <button 
                        onClick={() => { setActiveTab('rules'); setIsEditing(false); }}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'rules' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'rules' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabRules}
                    </button>
                    <button 
                        onClick={() => { setActiveTab('annual'); setIsEditing(false); }}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'annual' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'annual' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabAnnual}
                    </button>
                </div>

                {/* Tab Contents */}
                {isEditing ? (
                    /* Admin Edit Form */
                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>शीर्षक (Hindi) *</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={editHiTitle} 
                                    onChange={e => setEditHiTitle(e.target.value)} 
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>Title (English) *</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={editEnTitle} 
                                    onChange={e => setEditEnTitle(e.target.value)} 
                                />
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>सामग्री विवरण (Hindi) *</label>
                                <textarea 
                                    required 
                                    rows={8}
                                    style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid var(--border-color)', resize: 'vertical' }}
                                    value={editHiContent} 
                                    onChange={e => setEditHiContent(e.target.value)} 
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '5px' }}>Content (English) *</label>
                                <textarea 
                                    required 
                                    rows={8}
                                    style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid var(--border-color)', resize: 'vertical' }}
                                    value={editEnContent} 
                                    onChange={e => setEditEnContent(e.target.value)} 
                                />
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary" style={{ background: '#e2e8f0', color: '#334155', border: 'none', padding: '8px 16px', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer' }}>
                                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                            </button>
                            <button type="submit" className="btn-primary" style={{ padding: '8px 20px' }}>
                                <i className="fa-solid fa-cloud-arrow-up"></i>
                                {lang === 'hi' ? 'अपडेट सहेजें' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                ) : (
                    /* Display Content */
                    activePolicy && (
                        <div style={{ fontSize: '0.95rem', color: 'var(--text-dark)', lineHeight: 1.7 }}>
                            <h4 style={{ color: 'var(--primary-light)', fontWeight: 'bold', marginBottom: '15px', fontSize: '1.1rem' }}>
                                {lang === 'hi' ? activePolicy.hiTitle : activePolicy.enTitle}
                            </h4>
                            <div style={{ whiteSpace: 'pre-wrap', textAlign: 'justify' }}>
                                {lang === 'hi' ? activePolicy.hiContent : activePolicy.enContent}
                            </div>
                        </div>
                    )
                )}
            </div>

        </div>
    );
}
