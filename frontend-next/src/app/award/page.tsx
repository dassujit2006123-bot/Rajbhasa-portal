'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

type PanelId = 'opt-1' | 'opt-2' | 'opt-3' | 'opt-4' | 'opt-5' | 'opt-10';

interface ShieldWinner { id: number; rank: string; section: string; ref: string; }
interface PakhwadaWinner { id: number; contest: string; first: string; second: string; }
interface SeminarWinner { id: number; paper: string; author: string; prize: string; }
interface IncentiveWinner { id: number; name: string; designation: string; amount: string; }
interface GauravWinner { id: number; year: string; name: string; contribution: string; }

interface AwardsState {
  opt1: ShieldWinner[];
  opt2: PakhwadaWinner[];
  opt3: string;
  opt4: SeminarWinner[];
  opt5: IncentiveWinner[];
  opt10: GauravWinner[];
}

const initialAwards: AwardsState = {
  opt1: [
    { id: 1, rank: 'प्रथम (शील्ड)', section: 'प्रशासनिक एवं स्थापना अनुभाग, PXE', ref: 'PXE/OL/SHIELD/2025/01' },
    { id: 2, rank: 'द्वितीय', section: 'तकनीकी परीक्षण प्रभाग (Range Control)', ref: 'PXE/OL/SHIELD/2025/02' }
  ],
  opt2: [
    { id: 1, contest: 'हिंदी निबंध लेखन', first: 'श्री अमित कुमार (वैज्ञानिक \'D\')', second: 'श्रीमती सरिता दाश (TO-B)' },
    { id: 2, contest: 'तत्काल भाषण (Extempore)', first: 'डॉ. आर. के. साहू (वैज्ञानिक \'E\')', second: 'श्री पी. के. जेना (प्रशासनिक अधिकारी)' }
  ],
  opt3: 'इस सत्र के सफल प्रतिभागियों का डेटाबेस स्थायी संचयन हेतु तैयार है।',
  opt4: [
    { id: 1, paper: '“रक्षा प्रणालियों में हिंदी कोडिंग का अनुप्रयोग”', author: 'अनुसंधान दल (PXE रेंज टीम)', prize: 'सर्वश्रेष्ठ शोध पत्र' }
  ],
  opt5: [
    { id: 1, name: 'श्री एस. महापात्र', designation: 'वरिष्ठ सचिवालय सहायक', amount: 'रु. 5000/- (नकद पुरस्कार)' }
  ],
  opt10: [
    { id: 1, year: '2024', name: 'निदेशक, PXE चंडीपूर', contribution: 'प्रतिष्ठान में 100% तकनीकी फाइलों एवं परीक्षण रिपोर्टों को द्विभाषी रूप में सफलतापूर्वक लागू कराने हेतु।' }
  ]
};

const sidebarItems: { id: PanelId; label: string; icon: string }[] = [
  { id: 'opt-1',  label: '1. राजभाषा शील्ड विजेता',                    icon: 'fa-medal' },
  { id: 'opt-2',  label: '2. हिंदी पखवाड़ा - व्यक्तिगत पुरस्कार',       icon: 'fa-award' },
  { id: 'opt-3',  label: '3. हिंदी कार्यशाला एवं तकनीकी सत्र',           icon: 'fa-graduation-cap' },
  { id: 'opt-4',  label: '4. राष्ट्रीय/आंतरिक संगोष्ठी पुरस्कार',       icon: 'fa-chalkboard-user' },
  { id: 'opt-5',  label: '5. राजभाषा प्रोत्साहन एवं पत्राचार योजनाएं',   icon: 'fa-money-bill-trend-up' },
  { id: 'opt-10', label: '10. विशिष्ट राजभाषा गौरव सम्मान',              icon: 'fa-crown' },
];

export default function AwardPage() {
  const { isAuthenticated, userRole } = useAuth();
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [active, setActive] = useState<PanelId>('opt-1');
  const [awardsData, setAwardsData] = useState<AwardsState>(initialAwards);
  
  // Admin form toggle and fields
  const [showAddForm, setShowAddForm] = useState(false);
  const [f1, setF1] = useState('');
  const [f2, setF2] = useState('');
  const [f3, setF3] = useState('');

  useEffect(() => {
    const updateLang = () => {
      setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
    };
    updateLang();
    window.addEventListener('languageChange', updateLang);
    loadAwards();
    return () => window.removeEventListener('languageChange', updateLang);
  }, []);

  const loadAwards = () => {
    const local = localStorage.getItem('drdo-awards');
    const parsed = local ? JSON.parse(local) : initialAwards;
    if (!local) localStorage.setItem('drdo-awards', JSON.stringify(parsed));
    setAwardsData(parsed);
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...awardsData };
    const id = Date.now();

    if (active === 'opt-1') {
      updated.opt1 = [...updated.opt1, { id, rank: f1, section: f2, ref: f3 }];
    } else if (active === 'opt-2') {
      updated.opt2 = [...updated.opt2, { id, contest: f1, first: f2, second: f3 }];
    } else if (active === 'opt-3') {
      updated.opt3 = f1;
    } else if (active === 'opt-4') {
      updated.opt4 = [...updated.opt4, { id, paper: f1, author: f2, prize: f3 }];
    } else if (active === 'opt-5') {
      updated.opt5 = [...updated.opt5, { id, name: f1, designation: f2, amount: f3 }];
    } else if (active === 'opt-10') {
      updated.opt10 = [...updated.opt10, { id, year: f1, name: f2, contribution: f3 }];
    }

    localStorage.setItem('drdo-awards', JSON.stringify(updated));
    setAwardsData(updated);
    setF1('');
    setF2('');
    setF3('');
    setShowAddForm(false);
    alert(lang === 'hi' ? 'पुरस्कार प्रविष्टि सफलतापूर्वक जोड़ी गई!' : 'Award entry added successfully!');
  };

  const handleDeleteRow = (rowId: number) => {
    const confirmMsg = lang === 'hi' ? 'क्या आप वाकई इस प्रविष्टि को हटाना चाहते हैं?' : 'Are you sure you want to delete this entry?';
    if (!window.confirm(confirmMsg)) return;

    const updated = { ...awardsData };

    if (active === 'opt-1') {
      updated.opt1 = updated.opt1.filter(r => r.id !== rowId);
    } else if (active === 'opt-2') {
      updated.opt2 = updated.opt2.filter(r => r.id !== rowId);
    } else if (active === 'opt-4') {
      updated.opt4 = updated.opt4.filter(r => r.id !== rowId);
    } else if (active === 'opt-5') {
      updated.opt5 = updated.opt5.filter(r => r.id !== rowId);
    } else if (active === 'opt-10') {
      updated.opt10 = updated.opt10.filter(r => r.id !== rowId);
    }

    localStorage.setItem('drdo-awards', JSON.stringify(updated));
    setAwardsData(updated);
    alert(lang === 'hi' ? 'प्रविष्टि हटा दी गई!' : 'Entry deleted!');
  };

  return (
    <>
      <style>{`
        .aw-wrap {
          position: relative;
          max-width: 1200px;
          margin: 28px auto;
          background: rgba(255,255,255,.97);
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,.08);
          border: 1px solid #cbd5e1;
          overflow: hidden;
        }
        .aw-head {
          background: linear-gradient(135deg, #0a3370, #004799);
          color: #fff;
          padding: 28px 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 4px solid #ff9933;
        }
        .aw-head i  { font-size: 2.6rem; color: #ffd700; filter: drop-shadow(0 2px 4px rgba(0,0,0,.2)); }
        .aw-head h1 { font-size: 1.75rem; font-weight: 700; margin: 0; }
        .aw-head p  { font-size: .88rem; opacity: .9; margin: 3px 0 0; }
        .aw-body {
          display: grid;
          grid-template-columns: 300px 1fr;
          min-height: 520px;
        }
        .aw-sidebar {
          background: #f8fafc;
          border-right: 1px solid #cbd5e1;
          padding: 12px 0;
        }
        .aw-btn {
          width: 100%;
          padding: 15px 18px;
          display: flex;
          align-items: center;
          gap: 13px;
          background: transparent;
          border: none;
          border-left: 5px solid transparent;
          color: #475569;
          font-size: .92rem;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          transition: all .2s;
        }
        .aw-btn i { font-size: 1.2rem; width: 22px; text-align: center; color: #004799; }
        .aw-btn:hover { background: #eaf3fc; color: #0a3370; }
        .aw-btn.active {
          background: #fff;
          color: #0a3370;
          border-left-color: #ff9933;
          box-shadow: -2px 4px 10px rgba(0,0,0,.04);
        }
        .aw-btn.active i { color: #d4af37; transform: scale(1.12); }
        .aw-panel { padding: 32px; }
        .aw-panel-title {
          font-size: 1.3rem;
          color: #0a3370;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 6px;
        }
        .aw-filter { margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; font-size: .83rem; color: #64748b; }
        .aw-filter select { padding: 4px 8px; border-radius: 4px; border: 1px solid #cbd5e1; outline: none; }
        .aw-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .aw-table th { background: #f8fafc; color: #475569; text-align: left; padding: 12px 14px; font-weight: 700; border-bottom: 2px solid #cbd5e1; font-size: .85rem; }
        .aw-table td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: .88rem; }
        .m-gold { color: #d4af37; }
        .m-silver { color: #94a3b8; }
        
        .placeholder-panel {
          border: 2px dashed #cbdff7;
          background: #f0f7ff;
          border-radius: 8px;
          padding: 40px 20px;
          text-align: center;
          color: #475569;
          font-size: .9rem;
          margin-top: 20px;
        }
        .placeholder-panel i { font-size: 2.8rem; color: #004799; margin-bottom: 12px; }
        .placeholder-panel p { margin: 0; font-weight: 600; }
        
        .aw-del-btn { background: none; border: none; color: #EF4444; cursor: pointer; font-size: 0.95rem; }
        .aw-del-btn:hover { color: #DC2626; }
        
        .admin-form-panel { background: #fffdf5; border: 1px solid #fde68a; padding: 20px; margin-bottom: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(217,119,6,.06); }
        .admin-form-panel form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; align-items: end; }
        .admin-form-panel label { display: block; font-size: .78rem; font-weight: 700; margin-bottom: 5px; color: #78350f; }
        .admin-form-panel input { width: 100%; padding: 8px 12px; border: 1px solid #d97706; borderRadius: var(--radius-md); background: #fff; font-size: 0.85rem; outline: none; }
      `}</style>

      <div style={{ padding: '20px', background: '#f1f5f9', minHeight: '100vh' }}>
        <div className="aw-wrap">
          <div className="aw-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <i className="fa-solid fa-trophy"></i>
              <div>
                <h1>{lang === 'hi' ? 'राजभाषा पुरस्कार एवं प्रोत्साहन योजनाएं' : 'Official Language Awards & Incentives'}</h1>
                <p>{lang === 'hi' ? 'प्रमाण और प्रायोगिक स्थापना (PXE) की राजभाषा गौरव गाथा' : 'Proof & Experimental Establishment (PXE) Hall of Fame'}</p>
              </div>
            </div>
            {isAuthenticated && userRole === 'admin' && (
              <button 
                onClick={() => setShowAddForm(!showAddForm)} 
                className="btn-primary"
                style={{ background: showAddForm ? '#EF4444' : '#ff9933', borderColor: showAddForm ? '#EF4444' : '#ff9933' }}
              >
                <i className={`fa-solid ${showAddForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                <span>{showAddForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'प्रविष्टि जोड़ें' : 'Add Entry')}</span>
              </button>
            )}
          </div>

          <div className="aw-body">
            <aside className="aw-sidebar">
              {sidebarItems.map(item => (
                <button
                  key={item.id}
                  className={`aw-btn ${active === item.id ? 'active' : ''}`}
                  onClick={() => { setActive(item.id); setShowAddForm(false); }}
                >
                  <i className={`fa-solid ${item.icon}`}></i>
                  {item.label}
                </button>
              ))}
            </aside>

            <div className="aw-panel">
              
              {/* Admin add row form */}
              {isAuthenticated && userRole === 'admin' && showAddForm && (
                <div className="admin-form-panel">
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#92400e', marginBottom: '12px', borderBottom: '1px solid #fde68a', paddingBottom: '6px' }}>
                    {lang === 'hi' ? 'इस श्रेणी में नई प्रविष्टि दर्ज करें' : 'Create Entry for Current Category'}
                  </h4>
                  {active === 'opt-3' ? (
                    <form onSubmit={handleAddRow}>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label>{lang === 'hi' ? 'वर्णन पाठ *' : 'Description Content *'}</label>
                        <input type="text" required value={f1} onChange={e => setF1(e.target.value)} placeholder="जैसे: कंप्यूटर यूनिकोड हिंदी कार्यशाला का सफल आयोजन किया गया..." />
                      </div>
                      <button type="submit" className="btn-primary">{lang === 'hi' ? 'अपडेट करें' : 'Save Update'}</button>
                    </form>
                  ) : (
                    <form onSubmit={handleAddRow}>
                      <div>
                        <label>
                          {active === 'opt-1' && (lang === 'hi' ? 'श्रेणी/रैंक (जैसे: प्रथम) *' : 'Rank *')}
                          {active === 'opt-2' && (lang === 'hi' ? 'प्रतियोगिता का नाम *' : 'Contest Name *')}
                          {active === 'opt-4' && (lang === 'hi' ? 'शोध पत्र का शीर्षक *' : 'Paper Title *')}
                          {active === 'opt-5' && (lang === 'hi' ? 'कर्मचारी का नाम *' : 'Employee Name *')}
                          {active === 'opt-10' && (lang === 'hi' ? 'सम्मानित वर्ष *' : 'Awarded Year *')}
                        </label>
                        <input type="text" required value={f1} onChange={e => setF1(e.target.value)} />
                      </div>
                      <div>
                        <label>
                          {active === 'opt-1' && (lang === 'hi' ? 'विजेता अनुभाग *' : 'Section Name *')}
                          {active === 'opt-2' && (lang === 'hi' ? 'प्रथम स्थान विजेता *' : 'First Place Winner *')}
                          {active === 'opt-4' && (lang === 'hi' ? 'वैज्ञानिक का नाम *' : 'Scientist Name *')}
                          {active === 'opt-5' && (lang === 'hi' ? 'पदनाम *' : 'Designation *')}
                          {active === 'opt-10' && (lang === 'hi' ? 'अधिकारी/वैज्ञानिक का नाम *' : 'Officer Name *')}
                        </label>
                        <input type="text" required value={f2} onChange={e => setF2(e.target.value)} />
                      </div>
                      <div>
                        <label>
                          {active === 'opt-1' && (lang === 'hi' ? 'संदर्भ संख्या *' : 'Reference Number *')}
                          {active === 'opt-2' && (lang === 'hi' ? 'द्वितीय स्थान विजेता *' : 'Second Place Winner *')}
                          {active === 'opt-4' && (lang === 'hi' ? 'पुरस्कार श्रेणी *' : 'Award Category *')}
                          {active === 'opt-5' && (lang === 'hi' ? 'प्रोत्साहन राशि विवरण *' : 'Incentive details *')}
                          {active === 'opt-10' && (lang === 'hi' ? 'विशिष्ट योगदान विवरण *' : 'Contribution details *')}
                        </label>
                        <input type="text" required value={f3} onChange={e => setF3(e.target.value)} />
                      </div>
                      <button type="submit" className="btn-primary" style={{ height: '38px' }}>
                        <i className="fa-solid fa-check"></i>
                        {lang === 'hi' ? 'सहेजें' : 'Save'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Dynamic displays based on sidebar tab selection */}
              {active === 'opt-1' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-ranking-star" style={{color:'#004799'}}></i> {lang === 'hi' ? 'वार्षिक राजभाषा शील्ड विजेता प्रभाग' : 'Annual OL Shield Winners'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'मूल्यांकन वर्ष: 2025' : 'Evaluation Year: 2025'}</span>
                    <select><option>{lang === 'hi' ? 'वर्ष 2025' : 'Year 2025'}</option></select>
                  </div>
                  <table className="aw-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'स्थान' : 'Rank'}</th>
                        <th>{lang === 'hi' ? 'विजेता अनुभाग / प्रभाग' : 'Winner Section / Division'}</th>
                        <th>{lang === 'hi' ? 'आदेश संदर्भ संख्या' : 'Office Order Reference'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {awardsData.opt1.map(r => (
                        <tr key={r.id}>
                          <td><i className="fa-solid fa-medal m-gold" style={{marginRight:'5px'}}></i>{r.rank}</td>
                          <td style={{fontWeight:600}}>{r.section}</td>
                          <td>{r.ref}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteRow(r.id)} className="aw-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-2' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-user-check" style={{color:'#004799'}}></i> {lang === 'hi' ? 'हिंदी पखवाड़ा प्रतियोगिताएं' : 'Hindi Pakhwada Competitions'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'लाइफ़टाइम पुरालेख' : 'Lifetime Archive'}</span>
                    <select><option>2025</option></select>
                  </div>
                  <table className="aw-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'प्रतियोगिता का नाम' : 'Contest Name'}</th>
                        <th>{lang === 'hi' ? 'प्रथम स्थान' : 'First Place'}</th>
                        <th>{lang === 'hi' ? 'द्वितीय स्थान' : 'Second Place'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {awardsData.opt2.map(r => (
                        <tr key={r.id}>
                          <td style={{fontWeight:600}}>{r.contest}</td>
                          <td>{r.first}</td>
                          <td>{r.second}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteRow(r.id)} className="aw-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-3' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-certificate" style={{color:'#004799'}}></i> {lang === 'hi' ? 'कार्यशाला एवं तकनीकी सत्र प्रमाणन' : 'Workshops & Certifications'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'रिकॉर्ड इतिहास' : 'Records History'}</span>
                  </div>
                  <div className="placeholder-panel">
                    <i className="fa-solid fa-database"></i>
                    <p>{awardsData.opt3}</p>
                  </div>
                </>
              )}

              {active === 'opt-4' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-burst" style={{color:'#004799'}}></i> {lang === 'hi' ? 'राष्ट्रीय वैज्ञानिक संगोष्ठी पुरस्कार' : 'Scientific Seminars Awards'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'लाइफ़टाइम पुरालेख' : 'Lifetime Archive'}</span>
                  </div>
                  <table className="aw-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'शोध पत्र का शीर्षक' : 'Paper Title'}</th>
                        <th>{lang === 'hi' ? 'प्रस्तुतकर्ता वैज्ञानिक' : 'Presenter Scientist'}</th>
                        <th>{lang === 'hi' ? 'पुरस्कार श्रेणी' : 'Prize Category'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {awardsData.opt4.map(r => (
                        <tr key={r.id}>
                          <td>{r.paper}</td>
                          <td>{r.author}</td>
                          <td><span style={{color:'#16a34a',fontWeight:700}}>{r.prize}</span></td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteRow(r.id)} className="aw-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-5' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-gift" style={{color:'#004799'}}></i> {lang === 'hi' ? 'राजभाषा प्रोत्साहन एवं पत्राचार योजना' : 'Incentive & Noting Schemes'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'वित्तीय वर्ष 2025-26' : 'FY 2025-26'}</span>
                  </div>
                  <table className="aw-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'कर्मचारी का नाम' : 'Staff Name'}</th>
                        <th>{lang === 'hi' ? 'पदनाम' : 'Designation'}</th>
                        <th>{lang === 'hi' ? 'प्रोत्साहन राशि विवरण' : 'Incentive details'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {awardsData.opt5.map(r => (
                        <tr key={r.id}>
                          <td>{r.name}</td>
                          <td>{r.designation}</td>
                          <td>{r.amount}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteRow(r.id)} className="aw-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-10' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-star" style={{color:'#ffd700'}}></i> {lang === 'hi' ? 'विशिष्ट राजभाषा गौरव सम्मान' : 'OL Gaurav Hall of Fame'}</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-ranking-star" style={{marginRight:'6px'}}></i>{lang === 'hi' ? 'सर्वकालिक सम्मान' : 'All-time Honors'}</span>
                  </div>
                  <table className="aw-table" style={{border:'2px solid #ffd700'}}>
                    <thead>
                      <tr style={{background:'#fffbeb'}}>
                        <th>{lang === 'hi' ? 'सम्मानित वर्ष' : 'Year'}</th>
                        <th>{lang === 'hi' ? 'अधिकारी/वैज्ञानिक का नाम' : 'Officer/Scientist'}</th>
                        <th>{lang === 'hi' ? 'विशिष्ट योगदान विवरण' : 'Contribution details'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {awardsData.opt10.map(r => (
                        <tr key={r.id} style={{background:'#fffdf5'}}>
                          <td style={{fontWeight:700}}>{r.year}</td>
                          <td style={{color:'#0a3370',fontWeight:700}}>{r.name}</td>
                          <td>{r.contribution}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteRow(r.id)} className="aw-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

            </div>
          </div>
        </div>
      </div>
    </>
  );
}
