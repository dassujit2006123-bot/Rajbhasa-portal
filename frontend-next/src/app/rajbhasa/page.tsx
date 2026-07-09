'use client';

import React, { useState, useEffect } from 'react';

export default function RajbhasaPolicyPage() {
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [activeTab, setActiveTab] = useState<string>('constitution');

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

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ borderBottom: '2px solid var(--accent)', paddingBottom: '10px', marginBottom: '25px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <i className="fa-solid fa-building-columns" style={{ color: 'var(--accent)' }}></i>
                    <span>{c.title}</span>
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                    {c.subtitle}
                </p>
            </div>

            <div className="dashboard-card" style={{ padding: '25px' }}>
                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '20px', overflowX: 'auto', gap: '10px' }}>
                    <button 
                        onClick={() => setActiveTab('constitution')}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'constitution' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'constitution' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabConstitution}
                    </button>
                    <button 
                        onClick={() => setActiveTab('act')}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'act' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'act' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabAct}
                    </button>
                    <button 
                        onClick={() => setActiveTab('rules')}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'rules' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'rules' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabRules}
                    </button>
                    <button 
                        onClick={() => setActiveTab('annual')}
                        style={{
                            padding: '12px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'annual' ? '3px solid var(--accent)' : 'none',
                            color: activeTab === 'annual' ? 'var(--primary)' : 'var(--text-light)', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap'
                        }}
                    >
                        {c.tabAnnual}
                    </button>
                </div>

                {/* Tab Contents */}
                <div style={{ fontSize: '0.95rem', color: 'var(--text-dark)', lineHeight: 1.7, textAlign: 'justify' }}>
                    {activeTab === 'constitution' && (
                        <div>
                            <h4 style={{ color: 'var(--primary-light)', fontWeight: 'bold', marginBottom: '12px', fontSize: '1.1rem' }}>
                                {lang === 'hi' ? 'संवैधानिक प्रावधान (अनुच्छेद 343 - 351)' : 'Constitutional Provisions (Articles 343 - 351)'}
                            </h4>
                            <p>
                                {lang === 'hi'
                                    ? 'भारत के संविधान के भाग 17 में संघ की राजभाषा से संबंधित प्रावधान शामिल हैं। मुख्य धाराएं निम्नलिखित हैं:'
                                    : 'Part 17 of the Constitution of India deals with the Official Language of the Union. The key provisions are:'}
                            </p>
                            <ul style={{ paddingLeft: '20px', margin: '15px 0' }}>
                                <li><strong>{lang === 'hi' ? 'अनुच्छेद 343(1):' : 'Article 343(1):'}</strong> {lang === 'hi' ? 'संघ की राजभाषा हिंदी और लिपि देवनागरी होगी।' : 'The official language of the Union shall be Hindi in Devanagari script.'}</li>
                                <li><strong>{lang === 'hi' ? 'अनुच्छेद 344:' : 'Article 344:'}</strong> {lang === 'hi' ? 'राजभाषा पर आयोग और संसद की समिति के गठन का प्रावधान है।' : 'Provides for the constitution of a Commission and Committee of Parliament on Official Language.'}</li>
                                <li><strong>{lang === 'hi' ? 'अनुच्छेद 351:' : 'Article 351:'}</strong> {lang === 'hi' ? 'हिंदी भाषा के विकास के लिए निर्देश देता है ताकि यह भारत की मिली-जुली संस्कृति के सभी तत्वों की अभिव्यक्ति का माध्यम बन सके।' : 'Directs the development and promotion of Hindi so that it may serve as a medium of expression for all elements of the composite culture of India.'}</li>
                            </ul>
                        </div>
                    )}

                    {activeTab === 'act' && (
                        <div>
                            <h4 style={{ color: 'var(--primary-light)', fontWeight: 'bold', marginBottom: '12px', fontSize: '1.1rem' }}>
                                {lang === 'hi' ? 'राजभाषा अधिनियम, 1963' : 'Official Languages Act, 1963'}
                            </h4>
                            <p>
                                {lang === 'hi'
                                    ? 'राजभाषा अधिनियम, 1963 (यथा संशोधित, 1967) उन भाषाओं का प्रावधान करता है जिनका उपयोग संघ के आधिकारिक उद्देश्यों, संसदीय कार्य, केंद्रीय और राज्य अधिनियमों और उच्च न्यायालयों में कतिपय प्रयोजनों के लिए किया जा सकता है।'
                                    : 'The Official Languages Act, 1963 (as amended in 1967) provides for languages which may be used for the official purposes of the Union, for transaction of business in Parliament, for Central and State Acts and for certain purposes in High Courts.'}
                            </p>
                            <p>
                                {lang === 'hi'
                                    ? 'अधिनियम की धारा 3(3) के अनुसार, केंद्रीय सरकार के संकल्पों, सामान्य आदेशों, नियमों, अधिसूचनाओं, प्रशासनिक रिपोर्टों, प्रेस विज्ञप्तियों, संविदाओं, निविदाओं आदि के लिए हिंदी और अंग्रेजी दोनों भाषाओं का उपयोग अनिवार्य है।'
                                    : 'According to Section 3(3) of the Act, both Hindi and English must be used for resolutions, general orders, rules, notifications, administrative reports, press releases, contracts, tenders, etc. of the Central Government.'}
                            </p>
                        </div>
                    )}

                    {activeTab === 'rules' && (
                        <div>
                            <h4 style={{ color: 'var(--primary-light)', fontWeight: 'bold', marginBottom: '12px', fontSize: '1.1rem' }}>
                                {lang === 'hi' ? 'राजभाषा नियम, 1976' : 'Official Languages Rules, 1976'}
                            </h4>
                            <p>
                                {lang === 'hi'
                                    ? 'राजभाषा (संघ के शासकीय प्रयोजनों के लिए प्रयोग) नियम, 1976 देश भर के सरकारी कार्यालयों में हिंदी के प्रयोग की प्रगति की निगरानी के लिए अधिकृत नियम प्रदान करते हैं।'
                                    : 'The Official Languages (Use for Official Purposes of the Union) Rules, 1976 provide a detailed framework to monitor the progress of Hindi usage across government departments.'}
                            </p>
                            <p>
                                {lang === 'hi'
                                    ? 'इसके तहत देश को तीन क्षेत्रों में विभाजित किया गया है: क्षेत्र क (हिंदी भाषी राज्य), क्षेत्र ख (जैसे गुजरात, पंजाब, महाराष्ट्र), और क्षेत्र ग (दक्षिण और पूर्वोत्तर राज्य)। हिंदी में संचार का प्रतिशत इन क्षेत्रों के अनुसार निर्धारित होता है।'
                                    : 'Under these rules, the country is divided into three regions: Region A (Hindi-speaking states), Region B (e.g., Gujarat, Maharashtra, Punjab), and Region C (southern and north-eastern states). The target percentage of correspondence in Hindi is determined accordingly.'}
                            </p>
                        </div>
                    )}

                    {activeTab === 'annual' && (
                        <div>
                            <h4 style={{ color: 'var(--primary-light)', fontWeight: 'bold', marginBottom: '12px', fontSize: '1.1rem' }}>
                                {lang === 'hi' ? 'गृह मंत्रालय का वार्षिक कार्यक्रम (2025-26)' : 'Annual Programme of the Ministry of Home Affairs (2025-26)'}
                            </h4>
                            <p>
                                {lang === 'hi'
                                    ? 'राजभाषा विभाग हर साल केंद्रीय सरकारी कार्यालयों में हिंदी के प्रयोग को बढ़ावा देने के लिए एक वार्षिक कार्यक्रम जारी करता है। इसमें पत्राचार, फाइलों पर नोटिंग, और प्रशिक्षण संबंधी लक्ष्य निर्धारित होते हैं।'
                                    : 'The Department of Official Language issues an Annual Programme every year outlining targets for Hindi correspondence, noting on files, training, and database bilingual setup.'}
                            </p>
                            <ul style={{ paddingLeft: '20px', margin: '15px 0' }}>
                                <li><strong>{lang === 'hi' ? 'क्षेत्र क से पत्राचार लक्ष्य:' : 'Correspondence Targets for Region A:'}</strong> 100%</li>
                                <li><strong>{lang === 'hi' ? 'क्षेत्र ख से पत्राचार लक्ष्य:' : 'Correspondence Targets for Region B:'}</strong> 90%</li>
                                <li><strong>{lang === 'hi' ? 'क्षेत्र ग से पत्राचार लक्ष्य:' : 'Correspondence Targets for Region C:'}</strong> 55%</li>
                                <li><strong>{lang === 'hi' ? 'फाइलों पर टिप्पणी (Noting):' : 'Noting on Files:'}</strong> 75%</li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}
