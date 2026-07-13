'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface ActivityCard {
  id: number;
  title: string;
  desc: string;
  icon: string;
  isNew?: boolean;
}

const defaultActivities: ActivityCard[] = [
  { id: 1,  icon: 'fa-regular fa-image',        title: 'फोटो गैलरी',                  desc: 'विभिन्न कार्यक्रमों एवं आयोजनों की फोटो देखें' },
  { id: 2,  icon: 'fa-solid fa-video',           title: 'वीडियो गैलरी',                 desc: 'कार्यक्रमों, प्रतियोगिताओं एवं गतिविधियों के वीडियो' },
  { id: 3,  icon: 'fa-regular fa-newspaper',     title: 'समाचार एवं गतिविधियाँ',         desc: 'राजभाषा संबंधित समाचार एवं गतिविधियों की जानकारी' },
  { id: 4,  icon: 'fa-regular fa-star',          title: 'विशेष आयोजन',                  desc: 'हिंदी दिवस, हिंदी पखवाड़ा एवं अन्य विशेष आयोजनों की जानकारी' },
  { id: 5,  icon: 'fa-solid fa-user-tie',        title: 'अतिथि व्याख्यान',               desc: 'विशेषज्ञों के व्याख्यान एवं सत्रों की जानकारी' },
  { id: 6,  icon: 'fa-solid fa-bullhorn',        title: 'जागरूकता अभियान',              desc: 'राजभाषा के प्रचार-प्रसार हेतु चलाए गए अभियान' },
  { id: 7,  icon: 'fa-solid fa-book-open',       title: 'पुस्तक प्रदर्शनी',              desc: 'पुस्तक प्रदर्शनी एवं साहित्यिक गतिविधियों की जानकारी' },
  { id: 8,  icon: 'fa-regular fa-calendar-check',title: 'हिंदी दिवस / पखवाड़ा की झलकियाँ', desc: 'हिंदी दिवस एवं हिंदी पखवाड़ा की गतिविधियों की झलकियाँ' },
  { id: 9,  icon: 'fa-solid fa-trophy',          title: 'प्रतियोगिताओं की गतिविधियाँ', desc: 'प्रतियोगिताओं के आयोजन एवं परिणाम की जानकारी' },
  { id: 10, icon: 'fa-regular fa-file-lines',    title: 'प्रेस विज्ञप्तियाँ',            desc: 'राजभाषा संबंधित press विज्ञप्तियाँ यहाँ देखें' },
  { id: 11, icon: 'fa-regular fa-calendar-alt',  title: 'आगामी कार्यक्रम',              desc: 'आगामी कार्यक्रमों एवं आयोजनों की जानकारी' },
  { id: 12, icon: 'fa-regular fa-bell',          title: 'अन्य महत्वपूर्ण सूचनाएं',     desc: 'अन्य महत्वपूर्ण सूचनाएं एवं घोषणाएं' },
];

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function generatePDF(title: string, desc: string) {
  const content = `DRDO - राजभाषा विभाग\n================================\nगतिविधि: ${title}\n\nविवरण:\n${desc}\n\n© 2026 DRDO राजभाषा सेल`;
  const blob = new Blob([content], { type: 'application/pdf' });
  downloadBlob(blob, `${title.replace(/\s+/g, '_')}.pdf`);
}

function generateDoc(title: string, desc: string) {
  const content = `DRDO राजभाषा विभाग\n\nगतिविधि: ${title}\n\nविवरण: ${desc}\n\n© 2026 DRDO`;
  const blob = new Blob([content], { type: 'application/msword' });
  downloadBlob(blob, `${title.replace(/\s+/g, '_')}.doc`);
}

export default function MiscPage() {
  const { isAuthenticated, userRole } = useAuth();
  const [activities, setActivities] = useState<ActivityCard[]>([]);
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [searchQ, setSearchQ] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc,  setNewDesc]  = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'new'>('all');

  useEffect(() => {
    const updateLang = () => {
      setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
    };
    updateLang();
    window.addEventListener('languageChange', updateLang);
    loadActivities();
    return () => window.removeEventListener('languageChange', updateLang);
  }, []);

  const loadActivities = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/misc/');
      if (!res.ok) throw new Error('API server returned error');
      const data = await res.json();
      const currentLang = localStorage.getItem('drdo-lang') || 'hi';
      const mapped = data.map((item: any) => ({
        id: item.id,
        title: currentLang === 'en' ? item.title_en : item.title_hi,
        desc: currentLang === 'en' ? item.desc_en : item.desc_hi,
        icon: item.icon || 'fa-regular fa-folder-open',
        isNew: false
      }));
      setActivities(mapped);
    } catch (err) {
      console.log('Django API offline, loading activities from localStorage fallback...');
      const local = localStorage.getItem('drdo-misc');
      const parsed = local ? JSON.parse(local) : defaultActivities;
      if (!local) localStorage.setItem('drdo-misc', JSON.stringify(parsed));
      setActivities(parsed);
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;

    const payload = {
      title_hi: newTitle,
      title_en: newTitle,
      desc_hi: newDesc,
      desc_en: newDesc,
      icon: 'fa-regular fa-folder-open'
    };

    try {
      const res = await fetch('http://127.0.0.1:8000/api/misc/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('API server returned error');
      alert('नई गतिविधि सफलतापूर्वक लाइव शामिल कर दी गई है!');
      setNewTitle('');
      setNewDesc('');
      setShowAdminPanel(false);
      loadActivities();
    } catch (err) {
      console.log('Django API offline, saving activity locally...');
      const local = localStorage.getItem('drdo-misc');
      const parsed: ActivityCard[] = local ? JSON.parse(local) : defaultActivities;
      const newCard: ActivityCard = {
        id: Date.now(),
        title: newTitle,
        desc: newDesc,
        icon: 'fa-regular fa-folder-open',
        isNew: true,
      };
      parsed.unshift(newCard);
      localStorage.setItem('drdo-misc', JSON.stringify(parsed));
      alert('सफलता: गतिविधि को (Local Storage) में सहेज लिया गया है।');
      setNewTitle('');
      setNewDesc('');
      setShowAdminPanel(false);
      loadActivities();
    }
  };

  const handleDelete = async (id: number) => {
    const confirmMsg = lang === 'hi' 
      ? 'क्या आप वाकई इस गतिविधि को हटाना चाहते हैं?' 
      : 'Are you sure you want to delete this activity?';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/misc/${id}/`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('API error');
      alert(lang === 'hi' ? 'गतिविधि सफलतापूर्वक हटा दी गई!' : 'Activity deleted successfully!');
      loadActivities();
    } catch (err) {
      console.log('Django API offline, deleting activity from localStorage fallback...');
      const local = localStorage.getItem('drdo-misc');
      if (local) {
        let parsed: ActivityCard[] = JSON.parse(local);
        parsed = parsed.filter(a => a.id !== id);
        localStorage.setItem('drdo-misc', JSON.stringify(parsed));
        alert(lang === 'hi' ? 'गतिविधि को (Local Storage) से हटा दिया गया है!' : 'Activity deleted from Local Storage!');
        loadActivities();
      }
    }
  };

  const filtered = activities.filter(a =>
    (filterMode === 'all' || a.isNew) &&
    (a.title.toLowerCase().includes(searchQ.toLowerCase()) || a.desc.toLowerCase().includes(searchQ.toLowerCase()))
  );

  return (
    <>
      <style>{`
        .misc-container { max-width: 1280px; margin: 0 auto; }
        .misc-topbar {
          background: #0f3460;
          color: #fff;
          padding: 12px 28px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-radius: 10px 10px 0 0;
        }
        .misc-topbar h1 { font-size: 1.3rem; font-weight: 700; margin: 0; }
        .misc-topbar p  { font-size: .8rem; color: #cbd5e1; margin: 2px 0 0; }
        .misc-searchbar {
          background: #fff;
          border-bottom: 1px solid #e2e8f0;
          padding: 10px 28px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .misc-breadcrumb { font-size: .8rem; color: #64748b; display: flex; align-items: center; gap: 4px; }
        .misc-searchinput {
          position: relative;
          width: 300px;
        }
        .misc-searchinput input {
          width: 100%;
          padding: 7px 12px 7px 32px;
          font-size: .82rem;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          outline: none;
          transition: border-color .15s;
        }
        .misc-searchinput input:focus { border-color: #004799; }
        .misc-searchinput i {
          position: absolute;
          left: 10px;
          top: 10px;
          font-size: .82rem;
          color: #94a3b8;
        }
        .misc-layout { display: flex; min-height: 550px; background: #fff; border-radius: 0 0 10px 10px; border: 1px solid #e2e8f0; border-top: none; }
        .misc-sidebar {
          width: 260px;
          background: #f8fafc;
          border-right: 1px solid #e2e8f0;
          padding: 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .misc-sidebar h3 { font-size: .75rem; text-transform: uppercase; letter-spacing: .5px; color: #94a3b8; margin: 0 0 10px; }
        .misc-nav-btn {
          width: 100%;
          padding: 10px 12px;
          background: transparent;
          border: none;
          color: #475569;
          font-size: .88rem;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 5px;
          transition: background .15s, color .15s;
        }
        .misc-nav-btn:hover { background: #eff6ff; color: #004799; }
        .misc-nav-btn.active { background: #004799; color: #fff; }
        .misc-nav-btn i { font-size: 1rem; width: 18px; text-align: center; }
        .misc-main { flex: 1; padding: 25px 28px; background: #fff; }
        
        .admin-panel-box {
          background: #fffbef;
          border: 1px solid #fde68a;
          border-radius: 8px;
          padding: 15px 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 8px rgba(217,119,6,.06);
        }
        .admin-panel-box form {
          display: grid;
          grid-template-columns: 2fr 3fr auto;
          align-items: end;
          gap: 14px;
        }
        .form-field { display: flex; flex-direction: column; gap: 5px; }
        .form-field label { font-size: .75rem; fontWeight: 700; color: #78350f; }
        .form-field input {
          padding: 7px 10px;
          font-size: .82rem;
          border: 1px solid #d97706;
          border-radius: 5px;
          background: #fff;
          outline: none;
        }
        .form-field input:focus { border-color: #92400e; box-shadow: 0 0 0 2px rgba(217,119,6,.15); }
        .submit-btn {
          padding: 8px 18px;
          background: #0f3460;
          color: #fff;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-size: .82rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: background .2s;
        }
        .submit-btn:hover { background: #0a2648; }
        
        .misc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
          margin-top: 15px;
        }
        .misc-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 18px;
          box-shadow: 0 1px 4px rgba(0,0,0,.03);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 185px;
          transition: transform .2s, box-shadow .2s;
        }
        .misc-card:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.06); }
        .misc-card h4 { font-size: .92rem; fontWeight: 700; color: #0f3460; margin: 0 0 6px; }
        .misc-card p { font-size: .8rem; color: #64748b; line-height: 1.4; margin: 0 0 14px; }
        
        .misc-icon-wrap {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          background: #eff6ff;
          color: #004799;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.05rem;
          margin-bottom: 12px;
        }
        
        .new-card { border-color: #fde68a; background: #fffdf5; }
        .new-card .misc-icon-wrap { background: #fef3c7; color: #d97706; }
        
        .card-actions {
          display: flex;
          justify-content: flex-end;
          gap: 6px;
          border-top: 1px solid #f1f5f9;
          padding-top: 10px;
        }
        .action-btn {
          width: 28px;
          height: 28px;
          border-radius: 5px;
          border: 1px solid #e2e8f0;
          background: #fff;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: .85rem;
          transition: all .15s;
        }
        .action-btn:hover { background: #f8fafc; color: #004799; border-color: #cbd5e1; }
        .pdf-btn:hover { color: #dc2626; border-color: #fca5a5; background: #fef2f2; }
        .doc-btn:hover { color: #2563eb; border-color: #bfdbfe; background: #eff6ff; }
        @media (max-width: 768px) {
          .misc-layout { flex-direction: column; }
          .misc-sidebar { width: 100%; min-height: auto; }
          .admin-panel-box form { grid-template-columns: 1fr; }
        }
      `}</style>

      <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '20px' }}>
        <div className="misc-container">
          <div className="misc-topbar">
            <div>
              <h1><i className="fa-solid fa-shapes" style={{ marginRight: '10px', color: '#fbbf24' }}></i>विविध गतिविधियाँ</h1>
              <p>रक्षा अनुसंधान एवं विकास संगठन (DRDO) - राजभाषा विभाग</p>
            </div>
            {isAuthenticated && userRole === 'admin' && (
              <button
                onClick={() => setShowAdminPanel(!showAdminPanel)}
                style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', fontSize: '.85rem' }}
              >
                <i className="fa-solid fa-user-gear"></i> एडमिन कंट्रोल पैनल
              </button>
            )}
          </div>

          <div className="misc-searchbar">
            <div className="misc-breadcrumb">
              <a href="/" style={{ color: '#004799' }}>होम</a>
              <span>/</span>
              <span>विविध गतिविधियाँ</span>
            </div>
            <div className="misc-searchinput">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="गतिविधि या दस्तावेज खोजें..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
              />
            </div>
          </div>

          <div className="misc-layout">
            <aside className="misc-sidebar">
              <div style={{ marginBottom: '16px' }}>
                <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '.8rem', fontWeight: 700, color: '#004799', padding: '8px 12px', borderRadius: '6px', background: '#eff6ff', border: '1px solid #bfdbfe', textDecoration: 'none', marginBottom: '14px' }}>
                  <i className="fa-solid fa-circle-arrow-left" style={{ fontSize: '.9rem' }}></i> मुख्य डैशबोर्ड
                </a>
                <h3>नेविगेशन मेनू</h3>
                <button className={`misc-nav-btn ${filterMode === 'all' ? 'active' : ''}`} onClick={() => setFilterMode('all')}>
                  <i className="fa-solid fa-border-all"></i> सभी गतिविधियां
                </button>
                <button className={`misc-nav-btn ${filterMode === 'new' ? 'active' : ''}`} onClick={() => setFilterMode('new')}>
                  <i className="fa-regular fa-folder-open" style={{ color: filterMode === 'new' ? '#fff' : '#94a3b8' }}></i> नई प्रविष्टियाँ
                </button>
                <button className="misc-nav-btn">
                  <i className="fa-regular fa-images" style={{ color: '#94a3b8' }}></i> मीडिया गैलरी
                </button>
                <button className="misc-nav-btn">
                  <i className="fa-regular fa-newspaper" style={{ color: '#94a3b8' }}></i> प्रेस विज्ञप्तियाँ
                </button>
              </div>
              <div style={{ fontSize: '.72rem', color: '#94a3b8', textAlign: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                DRDO राजभाषा सेल © 2026
              </div>
            </aside>

            <main className="misc-main">
              {isAuthenticated && userRole === 'admin' && showAdminPanel && (
                <div className="admin-panel-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #fde68a', paddingBottom: '10px', marginBottom: '12px' }}>
                    <h3 style={{ fontWeight: 700, color: '#92400e', fontSize: '.88rem', display: 'flex', alignItems: 'center', gap: '7px', margin: 0 }}>
                      <i className="fa-solid fa-plus-circle"></i> एडमिन विशेष: नया गतिविधि प्रपत्र / सर्कुलर लाइव जोड़ें
                    </h3>
                    <span style={{ fontSize: '.72rem', fontWeight: 700, background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px' }}>ADMIN MODE</span>
                  </div>
                  <form onSubmit={handleAdd} className="admin-panel-box form">
                    <div className="form-field">
                      <label>गतिविधि का नाम (शीर्षक) *</label>
                      <input
                        type="text"
                        required
                        placeholder="जैसे: राजभाषा कार्यशाला रिपोर्ट"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>संक्षिप्त विवरण *</label>
                      <input
                        type="text"
                        required
                        placeholder="विवरण दर्ज करें..."
                        value={newDesc}
                        onChange={e => setNewDesc(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="submit-btn">
                      <i className="fa-solid fa-share-from-square"></i> लाइव पब्लिश करें
                    </button>
                  </form>
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <h2 style={{ fontSize: '.95rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <i className="fa-solid fa-list-check" style={{ color: '#0f3460' }}></i>
                  राजभाषा कार्यान्वयन की विविध गतिविधियाँ
                  <span style={{ fontSize: '.75rem', background: '#e2e8f0', padding: '2px 8px', borderRadius: '10px', fontWeight: 600, color: '#475569' }}>{filtered.length}</span>
                </h2>
              </div>

              {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', border: '2px dashed #e2e8f0', borderRadius: '10px', background: '#fff' }}>
                  <i className="fa-solid fa-search" style={{ fontSize: '2rem', color: '#cbd5e1', display: 'block', marginBottom: '10px' }}></i>
                  <p>कोई गतिविधि नहीं मिली।</p>
                </div>
              ) : (
                <div className="misc-grid">
                  {filtered.map(card => (
                    <div key={card.id} className={`misc-card ${card.isNew ? 'new-card' : ''}`}>
                      <div>
                        <div className="misc-icon-wrap">
                          <i className={card.icon}></i>
                        </div>
                        <h4>{card.title}</h4>
                        <p>{card.desc}</p>
                      </div>
                      <div className="card-actions">
                        <button
                          className="action-btn pdf-btn"
                          title="PDF डाउनलोड करें"
                          onClick={() => generatePDF(card.title, card.desc)}
                        >
                          <i className="fa-regular fa-file-pdf"></i>
                        </button>
                        <button
                          className="action-btn doc-btn"
                          title="Word डाउनलोड करें"
                          onClick={() => generateDoc(card.title, card.desc)}
                        >
                          <i className="fa-solid fa-arrow-down-to-bracket"></i>
                        </button>
                        {isAuthenticated && userRole === 'admin' && (
                          <button
                            className="action-btn"
                            style={{ color: '#EF4444' }}
                            title="हटाएं"
                            onClick={() => handleDelete(card.id)}
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
