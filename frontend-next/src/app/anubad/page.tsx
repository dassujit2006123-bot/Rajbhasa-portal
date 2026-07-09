'use client';

import React, { useState, useEffect } from 'react';

// Google Translate free client API – accurate, no API key needed
// Returns JSON: [[["translated","original",...],null,...],...]
async function translateText(text: string): Promise<string> {
    if (!text.trim()) return '';

    const url =
        `https://translate.googleapis.com/translate_a/single` +
        `?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(text)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = await res.json();

    // data[0] is an array of sentence-level translation arrays
    // Each entry: [translatedSentence, originalSentence, ...]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const translated: string = (data[0] as any[])
        .filter(Boolean)
        .map((part) => part[0] ?? '')
        .join('');

    if (!translated) throw new Error('Empty response from translation API');
    return translated;
}

export default function TranslationPage() {
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [sourceText,  setSourceText]  = useState('');
    const [targetText,  setTargetText]  = useState('');
    const [charCount,   setCharCount]   = useState(0);
    const [isTranslating, setIsTranslating] = useState(false);
    const [error,       setError]       = useState('');
    const [showCopied,  setShowCopied]  = useState(false);


    useEffect(() => {
        const onLangChange = () => setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        onLangChange();
        window.addEventListener('languageChange', onLangChange);
        return () => window.removeEventListener('languageChange', onLangChange);
    }, []);

    const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value.slice(0, 5000);
        setSourceText(val);
        setCharCount(val.length);
        setError('');
    };

    const handleTranslate = async () => {
        if (!sourceText.trim()) {
            setError(lang === 'hi'
                ? 'कृपया अनुवाद करने के लिए पहले कुछ टेक्स्ट लिखें।'
                : 'Please enter some text before translating.');
            return;
        }

        setIsTranslating(true);
        setError('');
        setTargetText('');

        try {
            const translated = await translateText(sourceText);
            setTargetText(translated);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Unknown error';
            setError(
                lang === 'hi'
                    ? `अनुवाद में त्रुटि: ${msg}. कृपया इंटरनेट कनेक्शन जाँचें।`
                    : `Translation error: ${msg}. Please check your internet connection.`
            );
        } finally {
            setIsTranslating(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleTranslate();
    };

    const handleClear = () => {
        setSourceText('');
        setTargetText('');
        setCharCount(0);
        setError('');
    };

    const handleCopy = async () => {
        if (!targetText) return;
        await navigator.clipboard.writeText(targetText);
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2500);
    };

    const handleSwap = () => {
        setSourceText(targetText);
        setTargetText(sourceText);
        setCharCount(targetText.length);
        setError('');
    };

    return (
        <>
            <style>{`
                .tl-wrap {
                    max-width: 1100px;
                    margin: 0 auto;
                    padding: 28px 32px;
                    flex: 1;
                }
                .tl-header {
                    border-bottom: 2px solid var(--accent);
                    padding-bottom: 12px;
                    margin-bottom: 22px;
                }
                .tl-header h2 {
                    font-size: 1.4rem;
                    font-weight: 800;
                    color: var(--primary);
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin: 0;
                }
                .tl-header h2 i { color: var(--accent); }
                .tl-header p  { font-size: .82rem; color: var(--text-light); margin: 5px 0 0; }

                /* Card */
                .tl-card {
                    background: var(--surface);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    padding: 26px;
                    box-shadow: var(--shadow-md);
                }

                /* Language pair badges */
                .lang-pair {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 16px;
                }
                .lang-badge {
                    background: var(--primary);
                    color: #fff;
                    border-radius: 6px;
                    padding: 5px 14px;
                    font-size: .82rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    letter-spacing: .02em;
                }
                .lang-arrow {
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    background: var(--background);
                    border: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    color: var(--primary);
                    font-size: .9rem;
                    transition: all .15s;
                }
                .lang-arrow:hover {
                    background: var(--primary);
                    color: #fff;
                    border-color: var(--primary);
                    transform: rotate(180deg);
                }

                /* Panels */
                .tl-panels {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 18px;
                    margin-bottom: 18px;
                }
                .panel-label {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 7px;
                }
                .panel-label span { font-size: .82rem; font-weight: 700; color: var(--primary); }
                .panel-label .char-count { font-size: .75rem; color: var(--text-light); font-weight: 400; }
                .tl-textarea {
                    width: 100%;
                    height: 230px;
                    padding: 13px;
                    border: 1.5px solid var(--border-color);
                    border-radius: var(--radius-md);
                    font-size: .96rem;
                    font-family: 'Noto Sans Devanagari', 'Outfit', sans-serif;
                    line-height: 1.7;
                    resize: none;
                    color: var(--text-dark);
                    background: var(--surface);
                    transition: border-color .15s, box-shadow .15s;
                    box-sizing: border-box;
                }
                .tl-textarea:focus {
                    border-color: var(--primary-light);
                    box-shadow: 0 0 0 3px rgba(26,62,133,.1);
                    outline: none;
                }
                .tl-textarea.output-area {
                    background: #F7F9FC;
                    cursor: default;
                    color: #1a3a6e;
                    font-weight: 500;
                }
                .tl-textarea.loading {
                    background: repeating-linear-gradient(
                        90deg,
                        #EEF2F7 0px, #DDE4F0 40px, #EEF2F7 80px
                    );
                    background-size: 200% 100%;
                    animation: shimmer 1.2s infinite linear;
                    cursor: wait;
                }
                @keyframes shimmer {
                    0%   { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }

                /* Error box */
                .tl-error {
                    background: #FEF2F2;
                    border: 1px solid #FECACA;
                    color: #991B1B;
                    border-radius: var(--radius-md);
                    padding: 10px 14px;
                    font-size: .83rem;
                    margin-bottom: 14px;
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                }

                /* Copy success */
                .tl-copied {
                    background: #ECFDF5;
                    border: 1px solid #A7F3D0;
                    color: #065F46;
                    border-radius: var(--radius-md);
                    padding: 9px 14px;
                    font-size: .82rem;
                    font-weight: 600;
                    margin-bottom: 14px;
                    display: flex;
                    align-items: center;
                    gap: 7px;
                }

                /* Actions bar */
                .tl-actions {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 12px;
                    border-top: 1px solid var(--border-color);
                    padding-top: 18px;
                    flex-wrap: wrap;
                }

                /* Copy btn */
                .copy-btn {
                    background: transparent;
                    border: 1px solid var(--border-color);
                    color: var(--text-mid);
                    border-radius: 6px;
                    padding: 4px 12px;
                    font-size: .75rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    transition: all .15s;
                }
                .copy-btn:hover { background: var(--background); color: var(--primary); }
                .copy-btn:disabled { opacity: .4; cursor: not-allowed; }

                /* Tip box */
                .tl-tip {
                    background: #FFFBEB;
                    border: 1px solid #FDE68A;
                    border-radius: var(--radius-md);
                    padding: 10px 14px;
                    font-size: .8rem;
                    color: #78350F;
                    margin-top: 18px;
                    display: flex;
                    gap: 8px;
                    align-items: flex-start;
                }

                @media (max-width: 700px) {
                    .tl-wrap  { padding: 18px 14px; }
                    .tl-panels { grid-template-columns: 1fr; }
                }
            `}</style>

            <div className="tl-wrap">
                {/* Header */}
                <div className="tl-header">
                    <h2>
                        <i className="fa-solid fa-language"></i>
                        {lang === 'hi' ? 'कंठस्थ - अनुवाद सहायक' : 'Kanthastha Translation Assistant'}
                    </h2>
                    <p>
                        {lang === 'hi'
                            ? 'अंग्रेजी से हिंदी — Google Translate इंजन द्वारा सटीक अनुवाद'
                            : 'English to Hindi — Accurate live translation via Google Translate'}
                    </p>
                </div>

                <div className="tl-card">
                    {/* Language direction bar */}
                    <div className="lang-pair">
                        <div className="lang-badge">
                            <i className="fa-solid fa-a"></i> English
                        </div>
                        <button
                            className="lang-arrow"
                            title="Swap"
                            onClick={handleSwap}
                            disabled={isTranslating}
                        >
                            <i className="fa-solid fa-arrow-right-arrow-left"></i>
                        </button>
                        <div className="lang-badge" style={{ background: '#B45309' }}>
                            <i className="fa-solid fa-om"></i> हिंदी
                        </div>
                        <span style={{ marginLeft: 'auto', fontSize: '.78rem', color: 'var(--text-light)' }}>
                            <i className="fa-solid fa-circle-info" style={{ marginRight: '4px' }}></i>
                            {lang === 'hi' ? 'Ctrl+Enter से अनुवाद करें' : 'Press Ctrl+Enter to translate'}
                        </span>
                    </div>

                    {/* Error / Success banners */}
                    {error && (
                        <div className="tl-error">
                            <i className="fa-solid fa-triangle-exclamation" style={{ marginTop: '1px', flexShrink: 0 }}></i>
                            {error}
                        </div>
                    )}
                    {showCopied && (
                        <div className="tl-copied">
                            <i className="fa-solid fa-circle-check"></i>
                            {lang === 'hi' ? 'अनुवाद क्लिपबोर्ड पर कॉपी हो गया!' : 'Translation copied to clipboard!'}
                        </div>
                    )}

                    {/* Two-panel editor */}
                    <div className="tl-panels">
                        {/* Source */}
                        <div>
                            <div className="panel-label">
                                <span>
                                    <i className="fa-solid fa-keyboard" style={{ marginRight: '5px', color: 'var(--accent)' }}></i>
                                    {lang === 'hi' ? 'स्रोत पाठ (अंग्रेजी)' : 'Source Text (English)'}
                                </span>
                                <span className="char-count">{charCount} / 5000</span>
                            </div>
                            <textarea
                                className="tl-textarea"
                                value={sourceText}
                                onChange={handleSourceChange}
                                onKeyDown={handleKeyDown}
                                placeholder={lang === 'hi'
                                    ? 'यहाँ अंग्रेजी पाठ लिखें या पेस्ट करें...'
                                    : 'Type or paste English text here...'}
                                autoFocus
                            />
                        </div>

                        {/* Target */}
                        <div>
                            <div className="panel-label">
                                <span>
                                    <i className="fa-solid fa-om" style={{ marginRight: '5px', color: '#B45309' }}></i>
                                    {lang === 'hi' ? 'अनुवादित हिंदी पाठ' : 'Translated Hindi Text'}
                                </span>
                                <button
                                    className="copy-btn"
                                    onClick={handleCopy}
                                    disabled={!targetText || isTranslating}
                                    title="Copy to clipboard"
                                >
                                    <i className="fa-regular fa-copy"></i>
                                    {lang === 'hi' ? 'कॉपी करें' : 'Copy'}
                                </button>
                            </div>
                            <textarea
                                className={`tl-textarea output-area ${isTranslating ? 'loading' : ''}`}
                                value={isTranslating ? '' : targetText}
                                readOnly
                                placeholder={isTranslating
                                    ? (lang === 'hi' ? 'अनुवाद हो रहा है...' : 'Translating...')
                                    : (lang === 'hi' ? 'अनुवादित हिंदी पाठ यहाँ दिखेगा...' : 'Hindi translation will appear here...')}
                            />
                        </div>
                    </div>

                    {/* Action bar */}
                    <div className="tl-actions">
                        <button
                            className="btn-secondary"
                            onClick={handleClear}
                            disabled={isTranslating}
                            style={{ padding: '9px 22px' }}
                        >
                            <i className="fa-solid fa-trash-can"></i>
                            {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
                        </button>
                        <button
                            className="btn-primary"
                            onClick={handleTranslate}
                            disabled={isTranslating || !sourceText.trim()}
                            style={{ padding: '9px 36px', fontSize: '.95rem', minWidth: '180px' }}
                        >
                            {isTranslating ? (
                                <>
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                    {lang === 'hi' ? 'अनुवाद हो रहा है...' : 'Translating...'}
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-shuffle"></i>
                                    {lang === 'hi' ? 'हिंदी में अनुवाद करें' : 'Translate to Hindi'}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Tip */}
                <div className="tl-tip">
                    <i className="fa-regular fa-lightbulb" style={{ color: '#D97706', flexShrink: 0, marginTop: '2px' }}></i>
                    <div>
                        <strong>{lang === 'hi' ? 'सुझाव:' : 'Tip:'}</strong>{' '}
                        {lang === 'hi'
                            ? 'यह अनुवाद Google Translate इंजन द्वारा किया जाता है। बेहतर परिणाम के लिए स्पष्ट और पूर्ण वाक्यों में लिखें। Ctrl+Enter दबाकर त्वरित अनुवाद करें।'
                            : 'Translation is powered by Google Translate. For best results, write clear and complete sentences. Press Ctrl+Enter for quick translation.'}
                    </div>
                </div>
            </div>
        </>
    );
}
