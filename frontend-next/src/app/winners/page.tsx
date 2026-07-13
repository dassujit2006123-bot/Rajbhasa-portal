'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

type TabId = 'shield' | 'pakhwada' | 'seminar';

interface WinnerRow {
  id: number;
  year: string;
  rank: string;
  lab: string;
  location: string;
}

interface WinnersState {
  shield: WinnerRow[];
  pakhwada: WinnerRow[];
  seminar: WinnerRow[];
}

const initialWinners: WinnersState = {
  shield: [
    { id: 1, year: '2024-25', rank: 'प्रथम पुरस्कार', lab: 'प्रमाण और प्रायोगिक स्थापना (PXE)', location: 'चंडीपूर' },
    { id: 2, year: '2024-25', rank: 'द्वितीय पुरस्कार', lab: 'एकीकृत परीक्षण रेंज (ITR)', location: 'चंडीपूर' }
  ],
  pakhwada: [
    { id: 1, year: '2024-25', rank: 'प्रथम स्थान', lab: 'श्री देबाशीष महापात्र (वरिष्ठ सचिवालय सहायक)', location: 'PXE राजभाषा अनुभाग' },
    { id: 2, year: '2024-25', rank: 'द्वितीय स्थान', lab: 'श्रीमती संगीता मलिक (TO-A)', location: 'रेंज ऑपरेशन्स' }
  ],
  seminar: [
    { id: 1, year: '2024-25', rank: 'सर्वश्रेष्ठ शोध पत्र', lab: 'डॉ. प्रसन्न कुमार जेना (वैज्ञानिक)', location: 'राष्ट्रीय हिंदी संगोष्ठी' }
  ]
};

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'shield', label: 'राजभाषा शील्ड', icon: 'fa-shield-halved' },
  { id: 'pakhwada', label: 'हिंदी पखवाड़ा और कार्यशाला', icon: 'fa-calendar-check' },
  { id: 'seminar', label: 'संगोष्ठी एवं प्रतियोगिताएं', icon: 'fa-users-line' },
];

export default function WinnersPage() {
  const { isAuthenticated, userRole } = useAuth();
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [active, setActive] = useState<TabId>('shield');
  const [winnersData, setWinnersData] = useState<WinnersState>(initialWinners);

  // Admin form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [wYear, setWYear] = useState('');
  const [wRank, setWRank] = useState('');
  const [wLab, setWLab] = useState('');
  const [wLoc, setWLoc] = useState('');

  useEffect(() => {
    const updateLang = () => {
      setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
    };
    updateLang();
    loadWinners();
    window.addEventListener('languageChange', updateLang);
    return () => window.removeEventListener('languageChange', updateLang);
  }, []);

  const loadWinners = () => {
    const local = localStorage.getItem('drdo-winners');
    const parsed = local ? JSON.parse(local) : initialWinners;
    if (!local) localStorage.setItem('drdo-winners', JSON.stringify(parsed));
    setWinnersData(parsed);
  };

  const handleAddWinner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wYear || !wRank || !wLab) return;

    const newRow: WinnerRow = {
      id: Date.now(),
      year: wYear,
      rank: wRank,
      lab: wLab,
      location: wLoc || '-'
    };

    const updated = { ...winnersData };
    updated[active] = [newRow, ...updated[active]];

    localStorage.setItem('drdo-winners', JSON.stringify(updated));
    setWinnersData(updated);

    setWYear('');
    setWRank('');
    setWLab('');
    setWLoc('');
    setShowAddForm(false);
    alert(lang === 'hi' ? 'विजेता प्रविष्टि सफलतापूर्वक जोड़ी गई!' : 'Winner entry added successfully!');
  };

  const handleDeleteWinner = (rowId: number) => {
    const confirmMsg = lang === 'hi' ? 'क्या आप वाकई इस विजेता प्रविष्टि को हटाना चाहते हैं?' : 'Are you sure you want to delete this winner entry?';
    if (!window.confirm(confirmMsg)) return;

    const updated = { ...winnersData };
    updated[active] = updated[active].filter(w => w.id !== rowId);

    localStorage.setItem('drdo-winners', JSON.stringify(updated));
    setWinnersData(updated);
    alert(lang === 'hi' ? 'विजेता हटा दिया गया!' : 'Winner deleted!');
  };

  return (
    <>
      <style>{`
        .winners-wrap {
          max-width: 1100px;
          margin: 30px auto;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 4px 20px rgba(0,0,0,.08);
          border: 1px solid #cbd5e1;
          overflow: hidden;
        }
        .winners-head {
          background: #004799;
          color: #fff;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 3px solid #ff9933;
        }
        .winners-head i { font-size: 2.2rem; color: #ffe066; }
        .winners-head h1 { font-size: 1.55rem; font-weight: 700; margin: 0; }
        .winners-head p { font-size: .87rem; opacity: .9; margin: 3px 0 0; }
        .w-tabs {
          display: flex;
          background: #eaf3fc;
          border-bottom: 1px solid #cbdff7;
        }
        .w-tab {
          flex: 1;
          padding: 15px 10px;
          text-align: center;
          font-size: .97rem;
          font-weight: 600;
          color: #0a3370;
          background: transparent;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border-right: 1px solid #cbdff7;
          transition: all .2s;
          border-bottom: 3px solid transparent;
        }
        .w-tab:last-child { border-right: none; }
        .w-tab:hover { background: rgba(255,255,255,.5); }
        .w-tab.active {
          background: #fff;
          color: #004799;
          border-bottom-color: #004799;
        }
        .w-content { padding: 28px 30px; min-height: 340px; }
        .w-title { font-size: 1.15rem; color: #0a3370; font-weight: 700; margin: 0 0 8px; }
        .w-sub   { color: #64748b; font-size: .88rem; margin-bottom: 16px; }
        .w-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .w-table th {
          background: #f8fafc;
          color: #334155;
          text-align: left;
          padding: 11px 14px;
          font-weight: 600;
          border-bottom: 2px solid #e2e8f0;
          font-size: .9rem;
        }
        .w-table td {
          padding: 13px 14px;
          border-bottom: 1px solid #e2e8f0;
          color: #333;
          font-size: .92rem;
        }
        .w-table tr:hover td { background: #f8fafc; }
        .rank-badge {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 4px;
          font-size: .8rem;
          font-weight: 700;
        }
        .rank-1 { background: #fef3c7; color: #d97706; border: 1px solid #fcd34d; }
        .rank-2 { background: #e2e8f0; color: #475569; border: 1px solid #cbd5e1; }
        
        .admin-form-panel { background: #fffdf5; border: 1px solid #fde68a; padding: 20px; margin-bottom: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(217,119,6,.06); }
        .admin-form-panel form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; align-items: end; }
        .admin-form-panel label { display: block; font-size: .78rem; font-weight: 700; margin-bottom: 5px; color: #78350f; }
        .admin-form-panel input { width: 100%; padding: 8px 12px; border: 1px solid #d97706; borderRadius: var(--radius-md); background: #fff; font-size: 0.85rem; outline: none; }
        
        .w-del-btn { background: none; border: none; color: #EF4444; cursor: pointer; font-size: 0.95rem; }
        .w-del-btn:hover { color: #DC2626; }
      `}</style>

      <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100vh' }}>
        <div className="winners-wrap">
          <div className="winners-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <i className="fa-solid fa-trophy" style={{ color: '#ffe066' }}></i>
              <div>
                <h1>{lang === 'hi' ? 'विजेता और पुरस्कार विवरण' : 'Winners & Awards List'}</h1>
                <p>{lang === 'hi' ? 'रक्षा अनुसंधान एवं विकास संगठन (DRDO) - राजभाषा प्रोत्साहन एवं सम्मान प्रणाली' : 'Defence R&D Organisation (DRDO) - Rajbhasha Honor Roll'}</p>
              </div>
            </div>
            {isAuthenticated && userRole === 'admin' && (
              <button 
                onClick={() => setShowAddForm(!showAddForm)} 
                className="btn-primary"
                style={{ background: showAddForm ? '#EF4444' : '#004799', borderColor: showAddForm ? '#EF4444' : '#004799' }}
              >
                <i className={`fa-solid ${showAddForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                <span>{showAddForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'विजेता जोड़ें' : 'Add Winner')}</span>
              </button>
            )}
          </div>

          <div className="w-tabs">
            {tabs.map(t => (
              <button key={t.id} className={`w-tab ${active === t.id ? 'active' : ''}`} onClick={() => { setActive(t.id); setShowAddForm(false); }}>
                <i className={`fa-solid ${t.icon}`}></i>
                {t.label}
              </button>
            ))}
          </div>

          <div className="w-content">
            
            {/* Admin Add Winner Form */}
            {isAuthenticated && userRole === 'admin' && showAddForm && (
              <div className="admin-form-panel">
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#92400e', marginBottom: '12px', borderBottom: '1px solid #fde68a', paddingBottom: '6px' }}>
                  {lang === 'hi' ? 'नई विजेता प्रविष्टि दर्ज करें' : 'Add Winner Entry'}
                </h4>
                <form onSubmit={handleAddWinner}>
                  <div>
                    <label>{lang === 'hi' ? 'वर्ष (जैसे: 2024-25) *' : 'Year (e.g., 2024-25) *'}</label>
                    <input type="text" required value={wYear} onChange={e => setWYear(e.target.value)} />
                  </div>
                  <div>
                    <label>{lang === 'hi' ? 'पुरस्कार श्रेणी / स्थान *' : 'Award Category / Rank *'}</label>
                    <input type="text" required value={wRank} onChange={e => setWRank(e.target.value)} placeholder="जैसे: प्रथम पुरस्कार / प्रथम स्थान" />
                  </div>
                  <div>
                    <label>{lang === 'hi' ? 'विजेता प्रयोगशाला / कर्मचारी *' : 'Winner Lab / Staff Name *'}</label>
                    <input type="text" required value={wLab} onChange={e => setWLab(e.target.value)} />
                  </div>
                  <div>
                    <label>{lang === 'hi' ? 'अनुभाग / स्थान *' : 'Section / Location *'}</label>
                    <input type="text" required value={wLoc} onChange={e => setWLoc(e.target.value)} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ height: '38px' }}>
                    <i className="fa-solid fa-check"></i>
                    {lang === 'hi' ? 'सहेजें' : 'Save'}
                  </button>
                </form>
              </div>
            )}

            {active === 'shield' && (
              <>
                <h2 className="w-title">{lang === 'hi' ? 'विजेता संस्थान: राजभाषा शील्ड' : 'Institute Winners: Rajbhasha Shield'}</h2>
                <p className="w-sub">{lang === 'hi' ? 'राजभाषा के उत्कृष्ट कार्यान्वयन के लिए प्रयोगशालाओं/प्रतिष्ठानों को दी जाने वाली शील्ड का विवरण:' : 'Shield award list of labs and establishments for excellent OL implementation:'}</p>
                <table className="w-table">
                  <thead>
                    <tr>
                      <th>{lang === 'hi' ? 'वर्ष' : 'Year'}</th>
                      <th>{lang === 'hi' ? 'पुरस्कार श्रेणी' : 'Award Category'}</th>
                      <th>{lang === 'hi' ? 'विजेता प्रयोगशाला / अनुभाग' : 'Winner Lab / Section'}</th>
                      <th>{lang === 'hi' ? 'स्थान' : 'Location'}</th>
                      {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {winnersData.shield.map(row => (
                      <tr key={row.id}>
                        <td>{row.year}</td>
                        <td>
                          <span className={`rank-badge ${row.rank.includes('प्रथम') ? 'rank-1' : 'rank-2'}`}>
                            {row.rank.includes('प्रथम') && <i className="fa-solid fa-award" style={{marginRight:'4px'}}></i>}
                            {row.rank}
                          </span>
                        </td>
                        <td style={{fontWeight:500}}>{row.lab}</td>
                        <td>{row.location}</td>
                        {isAuthenticated && userRole === 'admin' && (
                          <td style={{textAlign:'center'}}>
                            <button onClick={() => handleDeleteWinner(row.id)} className="w-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {active === 'pakhwada' && (
              <>
                <h2 className="w-title">{lang === 'hi' ? 'हिंदी पखवाड़ा एवं कार्यशाला पुरस्कार' : 'Hindi Pakhwada & Workshops Awards'}</h2>
                <p className="w-sub">{lang === 'hi' ? 'पखवाड़ा के दौरान आयोजित विभिन्न प्रतियोगिताओं के व्यक्तिगत विजेताओं का विवरण:' : 'Individual winners of various contests conducted during Hindi Pakhwada:'}</p>
                {winnersData.pakhwada.length === 0 ? (
                  <p style={{textAlign:'center',padding:'20px',color:'#94a3b8'}}>{lang === 'hi' ? 'कोई प्रविष्टि उपलब्ध नहीं है।' : 'No records available.'}</p>
                ) : (
                  <table className="w-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'वर्ष' : 'Year'}</th>
                        <th>{lang === 'hi' ? 'पुरस्कार श्रेणी' : 'Award Category'}</th>
                        <th>{lang === 'hi' ? 'विजेता कर्मचारी का नाम' : 'Winner Staff Name'}</th>
                        <th>{lang === 'hi' ? 'अनुभाग / प्रभाग' : 'Section / Division'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {winnersData.pakhwada.map(row => (
                        <tr key={row.id}>
                          <td>{row.year}</td>
                          <td>
                            <span className={`rank-badge ${row.rank.includes('प्रथम') ? 'rank-1' : 'rank-2'}`}>
                              {row.rank.includes('प्रथम') && <i className="fa-solid fa-award" style={{marginRight:'4px'}}></i>}
                              {row.rank}
                            </span>
                          </td>
                          <td style={{fontWeight:500}}>{row.lab}</td>
                          <td>{row.location}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteWinner(row.id)} className="w-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {active === 'seminar' && (
              <>
                <h2 className="w-title">{lang === 'hi' ? 'राष्ट्रीय/आंतरिक संगोष्ठी एवं प्रतियोगिताएं' : 'Seminars & Competitions Winners'}</h2>
                <p className="w-sub">{lang === 'hi' ? 'विभिन्न वैज्ञानिक संगोष्ठियों एवं तकनीकी लेख प्रतियोगिताओं के विजेताओं का विवरण:' : 'Winners of scientific seminars and technical writing contests:'}</p>
                {winnersData.seminar.length === 0 ? (
                  <p style={{textAlign:'center',padding:'20px',color:'#94a3b8'}}>{lang === 'hi' ? 'कोई प्रविष्टि उपलब्ध नहीं है।' : 'No records available.'}</p>
                ) : (
                  <table className="w-table">
                    <thead>
                      <tr>
                        <th>{lang === 'hi' ? 'वर्ष' : 'Year'}</th>
                        <th>{lang === 'hi' ? 'पुरस्कार श्रेणी' : 'Award Category'}</th>
                        <th>{lang === 'hi' ? 'विजेता वैज्ञानिक / शोधकर्ता' : 'Winner Scientist / Researcher'}</th>
                        <th>{lang === 'hi' ? 'संगोष्ठी / कार्यक्रम का नाम' : 'Seminar / Event Name'}</th>
                        {isAuthenticated && userRole === 'admin' && <th style={{textAlign:'center'}}>{lang === 'hi' ? 'कार्रवाई' : 'Action'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {winnersData.seminar.map(row => (
                        <tr key={row.id}>
                          <td>{row.year}</td>
                          <td>
                            <span className={`rank-badge ${row.rank.includes('प्रथम') || row.rank.includes('सर्वश्रेष्ठ') ? 'rank-1' : 'rank-2'}`}>
                              {(row.rank.includes('प्रथम') || row.rank.includes('सर्वश्रेष्ठ')) && <i className="fa-solid fa-award" style={{marginRight:'4px'}}></i>}
                              {row.rank}
                            </span>
                          </td>
                          <td style={{fontWeight:500}}>{row.lab}</td>
                          <td>{row.location}</td>
                          {isAuthenticated && userRole === 'admin' && (
                            <td style={{textAlign:'center'}}>
                              <button onClick={() => handleDeleteWinner(row.id)} className="w-del-btn"><i className="fa-solid fa-trash-can"></i></button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
