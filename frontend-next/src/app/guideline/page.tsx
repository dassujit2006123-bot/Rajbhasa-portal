'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface GuidelineSection {
  id: number;
  title: string;
  footer: string;
  footerIcon: string;
  content: React.ReactNode | string;
  wide?: boolean;
}

const defaultSections: GuidelineSection[] = [
  { id: 1, title: 'Indic Input क्या है?', footer: 'QWERTY मैपिंग', footerIcon: 'fa-keyboard', content: (
    <ul style={{paddingLeft:'18px', listStyleType:'disc', color:'#475569', fontSize:'.9rem', lineHeight:'1.8'}}>
      <li>Microsoft Indic Input Tool एक इनपुट टूल है।</li>
      <li>इससे आप अंग्रेजी कीबोर्ड से हिंदी सहित भारतीय भाषाओं में टाइप कर सकते हैं।</li>
      <li>यह सरल, आसान और उपयोग में सुविधाजनक है।</li>
    </ul>
  )},
  { id: 2, title: 'सिस्टम आवश्यकताएँ', footer: 'कम्पेटिबल', footerIcon: 'fa-circle-check', content: (
    <ul style={{listStyle:'none', padding:0, fontSize:'.9rem', color:'#475569', lineHeight:'2'}}>
      <li><i className="fa-solid fa-laptop" style={{color:'#1d4ed8',width:'20px'}}></i> <strong>OS:</strong> Windows 7 / 8 / 10 / 11</li>
      <li><i className="fa-solid fa-microchip" style={{color:'#1d4ed8',width:'20px'}}></i> <strong>RAM:</strong> कम से कम 1 GB</li>
      <li><i className="fa-solid fa-hard-drive" style={{color:'#1d4ed8',width:'20px'}}></i> <strong>डिस्क स्पेस:</strong> 100 MB</li>
      <li><i className="fa-solid fa-wifi" style={{color:'#1d4ed8',width:'20px'}}></i> <strong>नेटवर्क:</strong> डाउनलोड हेतु इंटरनेट</li>
    </ul>
  )},
  { id: 3, title: 'इन्स्टॉलेशन के चरण', footer: 'Setup.exe', footerIcon: 'fa-download', content: (
    <ol style={{paddingLeft:'18px', fontSize:'.9rem', color:'#475569', lineHeight:'2'}}>
      <li>Microsoft Indic Input डाउनलोड करें।</li>
      <li>Setup (<code style={{background:'#f1f5f9',color:'#dc2626',padding:'1px 4px',borderRadius:'3px'}}>indicinput.exe</code>) फाइल चलाएँ।</li>
      <li>'Next' पर क्लिक करके इंस्टॉल करें।</li>
      <li>इन्स्टॉलेशन पूरा होने पर 'Finish' पर क्लिक करें।</li>
      <li>आवश्यक हो तो कंप्यूटर को पुनः प्रारंभ करें।</li>
    </ol>
  )},
  { id: 4, title: 'हिंदी टाइपिंग सक्षम करें', footer: 'विंडोज सेटिंग्स', footerIcon: 'fa-gear', content: (
    <ol style={{paddingLeft:'18px', fontSize:'.9rem', color:'#475569', lineHeight:'2'}}>
      <li>Windows Settings खोलें (Win + I)</li>
      <li><strong>Time & Language</strong> पर क्लिक करें।</li>
      <li><strong>Language & Region</strong> चुनें।</li>
      <li>'Add a language' पर जाकर <strong>'Hindi'</strong> चुनें।</li>
      <li>Options में <strong>'Microsoft Indic Input'</strong> चुनें।</li>
    </ol>
  )},
  { id: 5, title: 'अंग्रेजी और हिंदी के बीच स्विच करें', footer: 'टॉगल शॉर्टकट', footerIcon: 'fa-arrow-right-arrow-left', content: (
    <div style={{display:'flex',flexDirection:'column',gap:'10px',fontSize:'.9rem'}}>
      <div style={{display:'flex',justifyContent: 'space-between',alignItems:'center',background:'#f8fafc',border:'1px solid #e2e8f0',padding:'8px 12px',borderRadius:'6px'}}>
        <span style={{fontWeight:600,color:'#334155'}}>विकल्प 1:</span>
        <kbd style={{background:'#eff6ff',border:'1px solid #bfdbfe',padding:'2px 8px',borderRadius:'4px',fontFamily:'monospace',fontWeight:700,color:'#1e3a8a',fontSize:'.85rem'}}>Windows + Space</kbd>
      </div>
      <div style={{display:'flex',justifyContent: 'space-between',alignItems:'center',background:'#f8fafc',border:'1px solid #e2e8f0',padding:'8px 12px',borderRadius:'6px'}}>
        <span style={{fontWeight:600,color:'#334155'}}>विकल्प 2:</span>
        <kbd style={{background:'#eff6ff',border:'1px solid #bfdbfe',padding:'2px 8px',borderRadius:'4px',fontFamily:'monospace',fontWeight:700,color:'#1e3a8a',fontSize:'.85rem'}}>Alt + Shift</kbd>
      </div>
    </div>
  )},
  { id: 6, title: 'हिंदी में टाइप कैसे करें', footer: 'फोनेटिक लिप्यांतरण', footerIcon: 'fa-language', content: (
    <table style={{width:'100%',borderCollapse:'collapse',fontSize:'.85rem'}}>
      <thead><tr style={{background:'#f8fafc'}}><th style={{padding:'7px 10px',border:'1px solid #e2e8f0',textAlign:'left'}}>अंग्रेजी</th><th style={{padding:'7px 10px',border:'1px solid #e2e8f0',textAlign:'left'}}>हिंदी</th></tr></thead>
      <tbody>
        {[['namaste','नमस्ते'],['bharat','भारत'],['rajbhasha','राजभाषा'],['karmachari','कर्मचारी']].map(([e,h])=>(
          <tr key={e}><td style={{padding:'7px 10px',border:'1px solid #e2e8f0',fontFamily:'monospace',color:'#1d4ed8'}}>{e}</td><td style={{padding:'7px 10px',border:'1px solid #e2e8f0',fontWeight:600}}>{h}</td></tr>
        ))}
      </tbody>
    </table>
  )},
  { id: 7, title: 'समस्याओं का समाधान', footer: 'डायग्नोस्टिक्स हेल्पडेस्क', footerIcon: 'fa-triangle-exclamation', wide: true, content: (
    <table style={{width:'100%',borderCollapse:'collapse',fontSize:'.9rem'}}>
      <thead><tr style={{background:'#f8fafc'}}>
        <th style={{padding:'10px 14px',border:'1px solid #e2e8f0',textAlign:'left',width:'35%'}}>समस्या</th>
        <th style={{padding:'10px 14px',border:'1px solid #e2e8f0',textAlign:'left'}}>समाधान</th>
      </tr></thead>
      <tbody>
        <tr>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0',background:'#fafafa',fontWeight:500}}>Indic Input दिखाई नहीं दे रहा</td>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0'}}>भाषा सेटिंग्स में जाकर Microsoft Indic Input को कीबोर्ड के रूप में जोड़ें।</td>
        </tr>
        <tr>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0',background:'#fafafa',fontWeight:500}}>हिंदी टाइप नहीं हो रहा</td>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0'}}>सुनिश्चित करें कि Microsoft Indic Input चयनित है (Windows + Space दबाएँ)।</td>
        </tr>
        <tr>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0',background:'#fafafa',fontWeight:500}}>इन्स्टॉलेशन में त्रुटि</td>
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0'}}>Administrator के रूप में सेटअप चलाएं और इंटरनेट कनेक्शन जाँचें।</td>
        </tr>
      </tbody>
    </table>
  )},
];

export default function GuidelinePage() {
  const { isAuthenticated, userRole } = useAuth();
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [activeSec, setActiveSec] = useState<number | null>(null);
  const [guideSections, setGuideSections] = useState<GuidelineSection[]>([]);
  
  // Admin form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newFooter, setNewFooter] = useState('');

  useEffect(() => {
    const updateLang = () => {
      setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
    };
    updateLang();
    window.addEventListener('languageChange', updateLang);
    loadGuidelines();
    return () => window.removeEventListener('languageChange', updateLang);
  }, []);

  const loadGuidelines = () => {
    const local = localStorage.getItem('drdo-guidelines');
    // Note: React elements inside defaultSections cannot be serialized, 
    // so we handle them by restoring from defaults if not found in local storage
    if (local) {
      const parsed = JSON.parse(local);
      // Map back JSX content to default sections based on ID, and restore custom ones as strings
      const restored = parsed.map((item: any) => {
        const matchingDefault = defaultSections.find(d => d.id === item.id);
        return {
          ...item,
          content: matchingDefault ? matchingDefault.content : item.content
        };
      });
      setGuideSections(restored);
    } else {
      setGuideSections(defaultSections);
      // Save simplified representation to local storage (without JSX)
      const serializable = defaultSections.map(d => ({
        id: d.id,
        title: d.title,
        footer: d.footer,
        footerIcon: d.footerIcon,
        content: '', // Reconstructed from defaultSections on load
        wide: d.wide
      }));
      localStorage.setItem('drdo-guidelines', JSON.stringify(serializable));
    }
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newSec: GuidelineSection = {
      id: Date.now(),
      title: newTitle,
      footer: newFooter || 'सामान्य गाइड',
      footerIcon: 'fa-file-lines',
      content: newContent
    };

    const updated = [...guideSections, newSec];
    setGuideSections(updated);

    // Save serializable version
    const serializable = updated.map(u => ({
      id: u.id,
      title: u.title,
      footer: u.footer,
      footerIcon: u.footerIcon,
      content: typeof u.content === 'string' ? u.content : '',
      wide: u.wide
    }));
    localStorage.setItem('drdo-guidelines', JSON.stringify(serializable));

    setNewTitle('');
    setNewContent('');
    setNewFooter('');
    setShowAddForm(false);
    alert(lang === 'hi' ? 'मार्गदर्शिका अनुभाग सफलतापूर्वक जोड़ दिया गया है!' : 'Guideline section added successfully!');
  };

  const handleDeleteSection = (id: number, title: string) => {
    const confirmMsg = lang === 'hi' 
      ? `क्या आप वाकई "${title}" मार्गदर्शिका को हटाना चाहते हैं?` 
      : `Are you sure you want to delete guideline section "${title}"?`;
    if (!window.confirm(confirmMsg)) return;

    const updated = guideSections.filter(s => s.id !== id);
    setGuideSections(updated);

    const serializable = updated.map(u => ({
      id: u.id,
      title: u.title,
      footer: u.footer,
      footerIcon: u.footerIcon,
      content: typeof u.content === 'string' ? u.content : '',
      wide: u.wide
    }));
    localStorage.setItem('drdo-guidelines', JSON.stringify(serializable));
    alert(lang === 'hi' ? 'मार्गदर्शिका हटा दी गई!' : 'Guideline section deleted!');
  };

  return (
    <>
      <style>{`
        .gl-wrap {
          max-width: 1200px;
          margin: 28px auto;
        }
        .gl-hero {
          background: linear-gradient(135deg, #1e3a8a, #1d4ed8);
          color: #fff;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 22px;
          box-shadow: 0 4px 20px rgba(0,0,0,.12);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          padding: 24px 28px;
        }
        .gl-hero-body { display: flex; align-items: center; gap: 18px; }
        .gl-hero-body h1 { font-size: 1.5rem; font-weight: 700; margin: 0; }
        .gl-hero-body p  { font-size: .88rem; opacity: .85; margin: 3px 0 0; }
        
        .gl-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }
        .gl-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          box-shadow: 0 2px 8px rgba(0,0,0,.04);
          overflow: hidden;
          transition: box-shadow .2s;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .gl-card:hover { box-shadow: 0 6px 16px rgba(0,0,0,.1); }
        .gl-card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          cursor: pointer;
          border-bottom: 1px solid #f1f5f9;
          background: #f8fafc;
        }
        .gl-num {
          background: #1d4ed8;
          color: #fff;
          font-size: .82rem;
          font-weight: 700;
          width: 24px;
          height: 24px;
          border-radius: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .gl-card-header h2 { font-size: .95rem; font-weight: 700; color: #1e3a8a; margin: 0; flex: 1; }
        .gl-body { padding: 14px 16px; flex: 1; }
        .gl-footer {
          padding: 9px 14px;
          border-top: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: .78rem;
          color: #94a3b8;
        }
        .tips-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 20px; }
        .tip-box { border-radius: 10px; padding: 14px 16px; display: flex; gap: 12px; }
        .tip-amber { background: #fffbeb; border: 1px solid #fde68a; }
        .tip-green  { background: #f0fdf4; border: 1px solid #86efac; }
        
        .admin-add-guideline { background: #fffdf5; border: 1px solid #fde68a; padding: 25px; margin-bottom: 22px; border-radius: 10px; box-shadow: 0 2px 8px rgba(217,119,6,.06); }
        .admin-add-guideline form { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px; align-items: end; }
        .admin-add-guideline label { display: block; font-size: .8rem; font-weight: 700; margin-bottom: 5px; color: #78350f; }
        .admin-add-guideline input, .admin-add-guideline textarea { width: 100%; padding: 8px 12px; border: 1px solid #d97706; borderRadius: var(--radius-md); background: #fff; font-size: 0.85rem; outline: none; }
        @media (max-width: 700px) {
          .tips-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div style={{ padding: '20px', background: '#f8fafc', minHeight: '100vh' }}>
        <div className="gl-wrap">
          <div className="gl-hero">
            <div className="gl-hero-body">
              <div style={{background:'rgba(255,255,255,.12)',padding:'12px',borderRadius:'8px'}}>
                <i className="fa-regular fa-file-pdf" style={{fontSize:'2.4rem',color:'#fca5a5'}}></i>
              </div>
              <div>
                <h1>PDF Guidelines to install / use Indic Input</h1>
                <p>(Indic Input इंस्टॉल और उपयोग करने की मार्गदर्शिका)</p>
              </div>
            </div>
            {isAuthenticated && userRole === 'admin' && (
              <button 
                onClick={() => setShowAddForm(!showAddForm)} 
                className="btn-primary"
                style={{ background: showAddForm ? '#EF4444' : '#1e3a8a', borderColor: showAddForm ? '#EF4444' : '#1e3a8a' }}
              >
                <i className={`fa-solid ${showAddForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                <span>{showAddForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'नया मार्गदर्शक जोड़ें' : 'Add Guideline')}</span>
              </button>
            )}
          </div>

          {/* Admin Add Guideline Panel */}
          {isAuthenticated && userRole === 'admin' && showAddForm && (
            <div className="admin-add-guideline">
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#92400e', borderBottom: '1px solid #fde68a', paddingBottom: '8px', marginBottom: '15px' }}>
                <i className="fa-solid fa-plus-circle" style={{ marginRight: '8px' }}></i>
                {lang === 'hi' ? 'नया मार्गदर्शिका अनुभाग जोड़ें' : 'Add New Guideline Section'}
              </h4>
              <form onSubmit={handleAddSection}>
                <div>
                  <label>{lang === 'hi' ? 'मार्गदर्शिका शीर्षक *' : 'Guideline Title *'}</label>
                  <input 
                    type="text" 
                    required 
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="जैसे: शॉर्टकट कीज़ लिस्ट"
                  />
                </div>
                <div>
                  <label>{lang === 'hi' ? 'पाद लेख (Footer Label) *' : 'Footer Label *'}</label>
                  <input 
                    type="text" 
                    required 
                    value={newFooter} 
                    onChange={e => setNewFooter(e.target.value)}
                    placeholder="जैसे: कीबोर्ड शॉर्टकट"
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label>{lang === 'hi' ? 'विवरण / सामग्री पाठ *' : 'Guideline Content (Text/Instructions) *'}</label>
                  <textarea 
                    required 
                    rows={4}
                    value={newContent} 
                    onChange={e => setNewContent(e.target.value)}
                    placeholder="मार्गदर्शिका का चरणवार विवरण दर्ज करें..."
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ height: '38px', padding: '0 20px', whiteSpace: 'nowrap', gridColumn: 'span 2', justifyContent: 'center' }}>
                  <i className="fa-solid fa-check"></i>
                  {lang === 'hi' ? 'सहेजें और प्रकाशित करें' : 'Publish Guideline'}
                </button>
              </form>
            </div>
          )}

          <div className="gl-grid">
            {guideSections.map((s, idx) => (
              <div key={s.id} className="gl-card" style={s.wide ? {gridColumn:'1 / -1'} : {}}>
                <div>
                  <div
                    className="gl-card-header"
                    onClick={() => setActiveSec(activeSec === s.id ? null : s.id)}
                    style={{cursor:'pointer'}}
                  >
                    <span className="gl-num">{idx + 1}</span>
                    <h2>{s.title}</h2>
                    <i className={`fa-solid ${activeSec === s.id ? 'fa-chevron-up' : 'fa-chevron-down'}`} style={{color:'#94a3b8',fontSize:'.85rem'}}></i>
                  </div>
                  {activeSec === s.id && (
                    <div className="gl-body">
                      {typeof s.content === 'string' ? (
                        <p style={{ whiteSpace: 'pre-wrap', margin: 0, fontSize: '.9rem', color: '#475569', lineHeight: '1.7' }}>{s.content}</p>
                      ) : s.content}
                    </div>
                  )}
                </div>
                <div className="gl-footer">
                  <span>
                    <i className={`fa-solid ${s.footerIcon || 'fa-file-lines'}`} style={{marginRight:'4px'}}></i>
                    {s.footer}
                  </span>
                  {isAuthenticated && userRole === 'admin' && (
                    <button 
                      onClick={() => handleDeleteSection(s.id, s.title)}
                      style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '0.9rem' }}
                      title={lang === 'hi' ? 'मार्गदर्शिका हटाएं' : 'Delete Section'}
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="tips-row">
            <div className="tip-box tip-amber">
              <i className="fa-regular fa-lightbulb" style={{fontSize:'1.3rem',color:'#d97706',flexShrink:0,marginTop:'2px'}}></i>
              <div>
                <h4 style={{fontWeight:700,color:'#78350f',fontSize:'.9rem',margin:'0 0 4px'}}>महत्वपूर्ण सुझाव</h4>
                <p style={{fontSize:'.83rem',color:'#92400e',margin:0}}>सही हिंदी शब्द पाने के लिए सामान्य अंग्रेजी वर्तनी में टाइप करें। अभ्यास से टाइपिंग तेज़ होगी।</p>
              </div>
            </div>
            <div className="tip-box tip-green">
              <i className="fa-regular fa-circle-question" style={{fontSize:'1.3rem',color:'#16a34a',flexShrink:0,marginTop:'2px'}}></i>
              <div>
                <h4 style={{fontWeight:700,color:'#14532d',fontSize:'.9rem',margin:'0 0 4px'}}>सहायता के लिए</h4>
                <p style={{fontSize:'.83rem',color:'#166534',margin:0}}>अधिक तकनीकी सहायता के लिए अपने विभाग के आईटी प्रभारी (IT Admin/Helpdesk) से संपर्क करें।</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
