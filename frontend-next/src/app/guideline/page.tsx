'use client';

import { useState } from 'react';

const sections = [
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
      <li>Windows Settings खोलें (<kbd style={{background:'#f1f5f9',border:'1px solid #cbd5e1',padding:'1px 5px',borderRadius:'3px',fontSize:'.8rem'}}>Win + I</kbd>)</li>
      <li><strong>Time & Language</strong> पर क्लिक करें।</li>
      <li><strong>Language & Region</strong> चुनें।</li>
      <li>'Add a language' पर जाकर <strong>'Hindi'</strong> चुनें।</li>
      <li>Options में <strong>'Microsoft Indic Input'</strong> चुनें।</li>
    </ol>
  )},
  { id: 5, title: 'अंग्रेजी और हिंदी के बीच स्विच करें', footer: 'टॉगल शॉर्टकट', footerIcon: 'fa-arrow-right-arrow-left', content: (
    <div style={{display:'flex',flexDirection:'column',gap:'10px',fontSize:'.9rem'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#f8fafc',border:'1px solid #e2e8f0',padding:'8px 12px',borderRadius:'6px'}}>
        <span style={{fontWeight:600,color:'#334155'}}>विकल्प 1:</span>
        <kbd style={{background:'#eff6ff',border:'1px solid #bfdbfe',padding:'2px 8px',borderRadius:'4px',fontFamily:'monospace',fontWeight:700,color:'#1e3a8a',fontSize:'.85rem'}}>Windows + Space</kbd>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#f8fafc',border:'1px solid #e2e8f0',padding:'8px 12px',borderRadius:'6px'}}>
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
          <td style={{padding:'10px 14px',border:'1px solid #e2e8f0'}}>सुनिश्चित करें कि Microsoft Indic Input चयनित है (<kbd style={{border:'1px solid #cbd5e1',padding:'1px 5px',borderRadius:'3px',fontSize:'.8rem',background:'#fff'}}>Windows + Space</kbd> दबाएँ)।</td>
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
  const [activeSec, setActiveSec] = useState<number | null>(null);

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
        }
        .gl-hero-body { padding: 24px 28px; display: flex; align-items: center; gap: 18px; }
        .gl-hero-body h1 { font-size: 1.5rem; font-weight: 700; margin: 0; }
        .gl-hero-body p  { font-size: .88rem; opacity: .85; margin: 3px 0 0; }
        .gl-examples {
          background: #eff6ff;
          border-top: 1px solid rgba(255,255,255,.2);
          padding: 10px 28px;
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          font-size: .87rem;
          color: #1e3a8a;
          font-weight: 600;
        }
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
        .gl-body { padding: 14px 16px; }
        .gl-footer {
          padding: 9px 14px;
          border-top: 1px solid #f1f5f9;
          text-align: right;
          font-size: .78rem;
          color: #94a3b8;
        }
        .tips-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 20px; }
        .tip-box { border-radius: 10px; padding: 14px 16px; display: flex; gap: 12px; }
        .tip-amber { background: #fffbeb; border: 1px solid #fde68a; }
        .tip-green  { background: #f0fdf4; border: 1px solid #86efac; }
        @media (max-width: 700px) {
          .tips-row { grid-template-columns: 1fr; }
          .gl-examples { flex-direction: column; gap: 6px; }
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
            <div className="gl-examples">
              <span><i className="fa-solid fa-keyboard" style={{marginRight:'6px',color:'#3b82f6'}}></i>उदाहरण:</span>
              <span>namaste → नमस्ते</span>
              <span>bharat → भारत</span>
              <span>rajbhasha → राजभाषा</span>
              <span>vigyan → विज्ञान</span>
            </div>
          </div>

          <div className="gl-grid">
            {sections.map(s => (
              <div key={s.id} className="gl-card" style={s.wide ? {gridColumn:'1 / -1'} : {}}>
                <div
                  className="gl-card-header"
                  onClick={() => setActiveSec(activeSec === s.id ? null : s.id)}
                  style={{cursor:'pointer'}}
                >
                  <span className="gl-num">{s.id}</span>
                  <h2>{s.title}</h2>
                  <i className={`fa-solid ${activeSec === s.id ? 'fa-chevron-up' : 'fa-chevron-down'}`} style={{color:'#94a3b8',fontSize:'.85rem'}}></i>
                </div>
                {activeSec === s.id && (
                  <div className="gl-body">{s.content}</div>
                )}
                <div className="gl-footer">
                  <i className={`fa-solid ${s.footerIcon}`} style={{marginRight:'4px'}}></i>
                  {s.footer}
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
