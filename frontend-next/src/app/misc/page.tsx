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
  const isAdmin = isAuthenticated && userRole === 'admin';
  const [activities, setActivities] = useState<ActivityCard[]>(defaultActivities);
  const [searchQ, setSearchQ] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc,  setNewDesc]  = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'new'>('all');
  const [editingId, setEditingId] = useState<number | null>(null);

  const filtered = activities.filter(a =>
    (filterMode === 'all' || a.isNew) &&
    (a.title.toLowerCase().includes(searchQ.toLowerCase()) || a.desc.toLowerCase().includes(searchQ.toLowerCase()))
  );

  useEffect(() => {
    const stored = localStorage.getItem('drdo-misc-activities');
    if (stored) {
      setActivities(JSON.parse(stored));
    }
  }, []);

  const persistActivities = (next: ActivityCard[]) => {
    setActivities(next);
    localStorage.setItem('drdo-misc-activities', JSON.stringify(next));
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const card: ActivityCard = {
      id: editingId ?? Date.now(),
      title: newTitle,
      desc: newDesc,
      icon: 'fa-regular fa-folder-open',
      isNew: true,
    };
    if (editingId) {
      persistActivities(activities.map(item => item.id === editingId ? { ...item, title: newTitle, desc: newDesc } : item));
    } else {
      persistActivities([card, ...activities]);
    }
    setNewTitle('');
    setNewDesc('');
    setShowAdminPanel(false);
    setEditingId(null);
    alert(editingId ? 'गतिविधि सफलतापूर्वक अपडेट कर दी गई है!' : 'नई गतिविधि सफलतापूर्वक लाइव शामिल कर दी गई है!');
  };

  const handleEdit = (card: ActivityCard) => {
    setEditingId(card.id);
    setNewTitle(card.title);
    setNewDesc(card.desc);
    setShowAdminPanel(true);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('क्या आप इस गतिविधि को हटाना चाहते हैं?')) return;
    persistActivities(activities.filter(item => item.id !== id));
  };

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
          padding: 6px 10px 6px 32px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: .85rem;
          outline: none;
          background: #f8fafc;
        }
        .misc-searchinput input:focus { border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59,130,246,.2); }
        .misc-searchinput i { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: .8rem; }
        .misc-layout { display: flex; background: #f8fafc; }
        .misc-sidebar {
          width: 240px;
          background: #fff;
          border-right: 1px solid #e2e8f0;
          padding: 14px;
          flex-shrink: 0;
          min-height: 500px;
        }
        .misc-sidebar h3 { font-size: .7rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: .08em; padding: 0 10px; margin: 0 0 6px; }
        .misc-nav-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: none;
          border-radius: 6px;
          font-size: .82rem;
          font-weight: 500;
          cursor: pointer;
          text-align: left;
          transition: background .15s;
          margin-bottom: 3px;
          background: transparent;
          color: #475569;
        }
        .misc-nav-btn.active { background: #0f3460; color: #fff; font-weight: 700; }
        .misc-nav-btn:not(.active):hover { background: #f1f5f9; }
        .misc-main { flex: 1; padding: 20px; }
        .misc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 14px;
        }
        .misc-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 18px 14px;
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 2px 6px rgba(0,0,0,.04);
          transition: box-shadow .2s, transform .2s;
        }
        .misc-card:hover { box-shadow: 0 6px 16px rgba(0,0,0,.1); transform: translateY(-2px); }
        .misc-card.new-card { border-color: #fbbf24; border-top: 4px solid #f59e0b; }
        .misc-icon-wrap {
          width: 44px;
          height: 44px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 10px;
          font-size: 1.1rem;
          color: #0f3460;
        }
        .new-card .misc-icon-wrap { background: #fffbeb; border-color: #fde68a; color: #d97706; }
        .misc-card h4  { font-size: .87rem; font-weight: 700; color: #1e293b; margin: 0 0 4px; }
        .misc-card p   { font-size: .75rem; color: #64748b; margin: 0; line-height: 1.4; }
        .card-actions {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
        }
        .action-btn {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid;
          cursor: pointer;
          font-size: .9rem;
          transition: all .2s;
          background: transparent;
        }
        .pdf-btn  { color: #dc2626; border-color: #fecaca; background: rgba(254,202,202,.2); }
        .pdf-btn:hover { background: #dc2626; color: #fff; }
        .doc-btn  { color: #1d4ed8; border-color: #bfdbfe; background: rgba(191,219,254,.2); }
        .doc-btn:hover { background: #1d4ed8; color: #fff; }
        .admin-panel-box {
          background: #fff;
          border: 1px solid #fbbf24;
          border-radius: 10px;
          padding: 18px;
          margin-bottom: 18px;
          box-shadow: 0 2px 8px rgba(0,0,0,.05);
        }
        .admin-panel-box form { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: end; margin-top: 12px; }
        .form-field { display: flex; flex-direction: column; gap: 4px; }
        .form-field label { font-size: .75rem; font-weight: 700; color: #475569; }
        .form-field input {
          padding: 7px 10px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: .85rem;
          outline: none;
        }
        .form-field input:focus { border-color: #3b82f6; }
        .submit-btn {
          background: #0f3460;
          color: #fff;
          border: none;
          border-radius: 6px;
          padding: 8px 16px;
          font-size: .85rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: background .2s;
        }
        .submit-btn:hover { background: #0a2648; }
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
            {isAdmin && (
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
              {isAdmin && showAdminPanel && (
                <div className="admin-panel-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #fde68a', paddingBottom: '10px', marginBottom: '12px' }}>
                    <h3 style={{ fontWeight: 700, color: '#92400e', fontSize: '.88rem', display: 'flex', alignItems: 'center', gap: '7px', margin: 0 }}>
                      <i className="fa-solid fa-plus-circle"></i> {editingId ? 'एडमिन विशेष: गतिविधि अपडेट करें' : 'एडमिन विशेष: नया गतिविधि प्रपत्र / सर्कुलर लाइव जोड़ें'}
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
                      <i className={`fa-solid ${editingId ? 'fa-floppy-disk' : 'fa-share-from-square'}`}></i> {editingId ? 'अपडेट करें' : 'लाइव पब्लिश करें'}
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
                        {isAdmin && (
                          <>
                            <button className="action-btn pdf-btn" title="संपादित करें" onClick={() => handleEdit(card)}>
                              <i className="fa-solid fa-pen"></i>
                            </button>
                            <button className="action-btn doc-btn" title="हटाएं" onClick={() => handleDelete(card.id)}>
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </>
                        )}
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
