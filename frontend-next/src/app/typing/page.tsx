'use client';

import React, { useState, useEffect, useRef } from 'react';

export default function TypingPracticePage() {
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [text, setText] = useState('');
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    
    // Typing Test states
    const [testActive, setTestActive] = useState(false);
    const [testText, setTestText] = useState('भारतीय संविधान के अनुच्छेद 343(1) के अनुसार संघ की राजभाषा हिंदी और लिपि देवनागरी होगी।');
    const [startTime, setStartTime] = useState<number | null>(null);
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const practicePrompts = [
        'भारतीय संविधान के अनुच्छेद 343(1) के अनुसार संघ की राजभाषा हिंदी और लिपि देवनागरी होगी।',
        'राजभाषा विभाग द्वारा प्रतिवर्ष सरकारी कार्यालयों में हिंदी के प्रचार-प्रसार के लिए वार्षिक कार्यक्रम जारी किया जाता है।',
        'निज भाषा उन्नति अहै, सब उन्नति को मूल, बिन निज भाषा ज्ञान के, मिटत न हिय को शूल।',
        'नगर राजभाषा कार्यान्वयन समिति (नराकास) की बैठक वर्ष में दो बार आयोजित करना अनिवार्य है।'
    ];

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);
        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    // Update statistics when text changes
    useEffect(() => {
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        setWordCount(words);
        setCharCount(text.length);

        if (testActive && startTime) {
            const timeElapsed = (Date.now() - startTime) / 60000; // in minutes
            if (timeElapsed > 0.05) {
                const calculatedWpm = Math.round(words / timeElapsed);
                setWpm(calculatedWpm);
            }

            // Calculate accuracy
            let correctChars = 0;
            const target = testText;
            for (let i = 0; i < text.length; i++) {
                if (text[i] === target[i]) {
                    correctChars++;
                }
            }
            const acc = text.length > 0 ? Math.round((correctChars / text.length) * 100) : 100;
            setAccuracy(acc);
        }
    }, [text, testActive, startTime, testText]);

    const handleKeyInsert = (char: string) => {
        if (textareaRef.current) {
            const start = textareaRef.current.selectionStart;
            const end = textareaRef.current.selectionEnd;
            const val = textareaRef.current.value;
            const newVal = val.substring(0, start) + char + val.substring(end);
            setText(newVal);
            
            // Reposition cursor
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + char.length;
                    textareaRef.current.focus();
                }
            }, 5);
        } else {
            setText(prev => prev + char);
        }
    };

    const handleBackspace = () => {
        if (textareaRef.current) {
            const start = textareaRef.current.selectionStart;
            const end = textareaRef.current.selectionEnd;
            const val = textareaRef.current.value;
            if (start === end && start > 0) {
                const newVal = val.substring(0, start - 1) + val.substring(end);
                setText(newVal);
                setTimeout(() => {
                    if (textareaRef.current) {
                        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start - 1;
                        textareaRef.current.focus();
                    }
                }, 5);
            } else if (start !== end) {
                const newVal = val.substring(0, start) + val.substring(end);
                setText(newVal);
                setTimeout(() => {
                    if (textareaRef.current) {
                        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start;
                        textareaRef.current.focus();
                    }
                }, 5);
            }
        }
    };

    const handleReset = () => {
        setText('');
        setWpm(0);
        setAccuracy(100);
        setTestActive(false);
        setStartTime(null);
    };

    const startTest = () => {
        setText('');
        setWpm(0);
        setAccuracy(100);
        setTestActive(true);
        setStartTime(Date.now());
        if (textareaRef.current) {
            textareaRef.current.focus();
        }
    };

    const changePracticePrompt = () => {
        const rand = practicePrompts[Math.floor(Math.random() * practicePrompts.length)];
        setTestText(rand);
        handleReset();
    };

    const vowelRow = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः'];
    const consonantRow1 = ['क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ', 'ट', 'ठ'];
    const consonantRow2 = ['ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न', 'प', 'फ', 'ब', 'भ'];
    const consonantRow3 = ['म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह', 'क्ष', 'त्र', 'ज्ञ'];
    const matraRow = ['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', 'ं', 'ः', 'ँ', '्'];

    return (
        <div style={{ padding: '30px 40px', background: 'var(--background)', flex: 1 }}>
            
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--accent)', paddingBottom: '10px', marginBottom: '25px' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fa-solid fa-keyboard" style={{ color: 'var(--accent)' }}></i>
                        <span>{lang === 'hi' ? 'हिंदी टंकण अभ्यास व मूल्यांकन' : 'Hindi Typing Practice & Evaluation'}</span>
                    </h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: '4px' }}>
                        {lang === 'hi' ? 'यूनिकोड देवनागरी टंकण अभ्यास, गति मापन एवं आभासी कीबोर्ड' : 'Unicode Devanagari typing layout training, speed metric & virtual keyboard'}
                    </p>
                </div>
                <button onClick={handleReset} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    <i className="fa-solid fa-rotate-right"></i> {lang === 'hi' ? 'रीसेट करें' : 'Reset'}
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'start' }}>
                
                {/* Typing Playground */}
                <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    
                    {/* Prompt Box */}
                    <div style={{
                        background: '#FFF8EB',
                        border: '1px solid #FEEBC8',
                        borderRadius: 'var(--radius-md)',
                        padding: '15px 20px',
                        position: 'relative'
                    }}>
                        <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
                            {lang === 'hi' ? 'अभ्यास हेतु वाक्य' : 'Practice Sentence'}
                        </span>
                        <p style={{ fontSize: '1.05rem', color: 'var(--text-dark)', fontWeight: 'bold', lineHeight: 1.5 }}>
                            {testText}
                        </p>
                        <button onClick={changePracticePrompt} style={{
                            position: 'absolute',
                            right: '15px',
                            top: '15px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--primary-light)',
                            fontSize: '0.9rem'
                        }} title={lang === 'hi' ? 'दूसरा वाक्य चुनें' : 'Change prompt'}>
                            <i className="fa-solid fa-arrows-rotate"></i>
                        </button>
                    </div>

                    {/* Stats summary bar */}
                    {testActive && (
                        <div style={{
                            display: 'flex',
                            gap: '20px',
                            background: 'var(--background)',
                            padding: '10px 15px',
                            borderRadius: 'var(--radius-md)'
                        }}>
                            <div>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', display: 'block' }}>WPM (गति)</span>
                                <strong style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{wpm}</strong>
                            </div>
                            <div>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', display: 'block' }}>Accuracy (सटीकता)</span>
                                <strong style={{ fontSize: '1.1rem', color: accuracy > 90 ? 'var(--green-success)' : '#EF4444' }}>{accuracy}%</strong>
                            </div>
                        </div>
                    )}

                    {/* Typing area */}
                    <div style={{ position: 'relative' }}>
                        <textarea
                            ref={textareaRef}
                            value={text}
                            onChange={e => {
                                setText(e.target.value);
                                if (!testActive) startTest();
                            }}
                            placeholder={lang === 'hi' ? 'यहाँ हिंदी में टाइप करना प्रारंभ करें (कीबोर्ड का उपयोग करें या आभासी बटनों को दबाएं)...' : 'Start typing here (use your physical keyboard or press virtual buttons)...'}
                            style={{ height: '150px', fontSize: '1.1rem', padding: '15px', lineHeight: 1.6 }}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-light)' }}>
                        <span>{lang === 'hi' ? `शब्द गणना: ${wordCount}` : `Words: ${wordCount}`}</span>
                        <span>{charCount} / 2000 {lang === 'hi' ? 'वर्ण' : 'chars'}</span>
                    </div>

                    {/* Virtual Devanagari Keyboard */}
                    <div style={{
                        background: 'var(--background)',
                        border: '1px solid var(--border-color)',
                        padding: '15px',
                        borderRadius: 'var(--radius-lg)'
                    }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', fontWeight: 'bold', marginBottom: '8px', textTransform: 'uppercase' }}>
                            {lang === 'hi' ? 'आभासी देवनागरी कीबोर्ड' : 'Virtual Devanagari Keyboard'}
                        </div>

                        {/* Vowels Row */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                            {vowelRow.map(char => (
                                <button key={char} onClick={() => handleKeyInsert(char)} style={{
                                    flex: 1, minWidth: '32px', height: '34px', background: 'white', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer'
                                }}>{char}</button>
                            ))}
                            <button onClick={handleBackspace} style={{
                                width: '45px', height: '34px', background: '#EF4444', border: '1px solid #EF4444', color: 'white', borderRadius: '4px', cursor: 'pointer'
                            }}><i className="fa-solid fa-delete-left"></i></button>
                        </div>

                        {/* Consonants Rows */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                            {consonantRow1.map(char => (
                                <button key={char} onClick={() => handleKeyInsert(char)} style={{
                                    flex: 1, minWidth: '32px', height: '34px', background: 'white', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer'
                                }}>{char}</button>
                            ))}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                            {consonantRow2.map(char => (
                                <button key={char} onClick={() => handleKeyInsert(char)} style={{
                                    flex: 1, minWidth: '32px', height: '34px', background: 'white', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer'
                                }}>{char}</button>
                            ))}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                            {consonantRow3.map(char => (
                                <button key={char} onClick={() => handleKeyInsert(char)} style={{
                                    flex: 1, minWidth: '32px', height: '34px', background: 'white', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer'
                                }}>{char}</button>
                            ))}
                        </div>

                        {/* Matras Row */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', borderTop: '1px dashed #CBD5E1', paddingTop: '8px', marginTop: '8px' }}>
                            {matraRow.map(char => (
                                <button key={char} onClick={() => handleKeyInsert(char)} style={{
                                    flex: 1, minWidth: '32px', height: '34px', background: '#FFFDF5', border: '1px solid #FCD34D', color: '#B45309', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer'
                                }}>{char}</button>
                            ))}
                            <button onClick={() => handleKeyInsert(' ')} style={{
                                flex: 3, height: '34px', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold'
                            }}>{lang === 'hi' ? 'स्पेस बार' : 'Space'}</button>
                        </div>

                    </div>
                </div>

                {/* Guidelines sidebar */}
                <div className="dashboard-card" style={{ padding: '20px' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '15px' }}>
                        {lang === 'hi' ? 'टंकण निर्देश व गाइड' : 'OL Typing Instructions'}
                    </h4>
                    <ul style={{ fontSize: '0.82rem', color: 'var(--text-dark)', display: 'flex', flexDirection: 'column', gap: '10px', paddingLeft: '15px', listStyleType: 'decimal' }}>
                        <li><strong>यूनिकोड फॉन्ट का उपयोग:</strong> सरकारी पत्राचार में यूनिकोड फॉन्ट (मंगला, कोकिला आदि) का उपयोग अनिवार्य है।</li>
                        <li><strong>इनपुट विधि:</strong> आप विंडोज में इनपुट विधि को (Indic Input Tool) इनास्क्रिप्ट या फोनेटिक लेआउट पर सेट करके आसानी से टाइप कर सकते हैं।</li>
                        <li><strong>आभासी कीबोर्ड:</strong> यदि आपके भौतिक कीबोर्ड पर देवनागरी अक्षर अंकित नहीं हैं, तो आप हमारे आभासी कीबोर्ड बटनों पर क्लिक करके वांछित मात्राएं या अक्षर सीधे डाल सकते हैं।</li>
                        <li><strong>गति मूल्यांकन:</strong> जब आप लिखना प्रारंभ करेंगे, तो हमारी टाइमर गणना सक्रिय हो जाएगी जो आपके द्वारा लिखे गए शब्दों प्रति मिनट (WPM) एवं सटीकता (Accuracy %) का रीयल-टाइम मापन करती है।</li>
                    </ul>
                </div>

            </div>
        </div>
    );
}
