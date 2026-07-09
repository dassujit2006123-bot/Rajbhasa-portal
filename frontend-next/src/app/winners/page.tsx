'use client';

import { useState } from 'react';

type TabId = 'shield' | 'pakhwada' | 'seminar';

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'shield', label: 'राजभाषा शील्ड', icon: 'fa-shield-halved' },
  { id: 'pakhwada', label: 'हिंदी पखवाड़ा और कार्यशाला', icon: 'fa-calendar-check' },
  { id: 'seminar', label: 'संगोष्ठी एवं प्रतियोगिताएं', icon: 'fa-users-line' },
];

export default function WinnersPage() {
  const [active, setActive] = useState<TabId>('shield');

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
          gap: 15px;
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
        .rank-3 { background: #ffedd5; color: #c2410c; border: 1px solid #fed7aa; }
        .placeholder-box {
          text-align: center;
          padding: 40px 20px;
          color: #64748b;
          border: 2px dashed #e2e8f0;
          border-radius: 8px;
          background: #fafafa;
          margin-top: 10px;
        }
        .placeholder-box i { font-size: 2.3rem; display: block; color: #cbd5e1; margin-bottom: 12px; }
        .placeholder-box p { margin: 4px 0; }
      `}</style>

      <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100vh' }}>
        <div className="winners-wrap">
          <div className="winners-head">
            <i className="fa-solid fa-trophy"></i>
            <div>
              <h1>विजेता और पुरस्कार विवरण</h1>
              <p>रक्षा अनुसंधान एवं विकास संगठन (DRDO) - राजभाषा प्रोत्साहन एवं सम्मान प्रणाली</p>
            </div>
          </div>

          <div className="w-tabs">
            {tabs.map(t => (
              <button key={t.id} className={`w-tab ${active === t.id ? 'active' : ''}`} onClick={() => setActive(t.id)}>
                <i className={`fa-solid ${t.icon}`}></i>
                {t.label}
              </button>
            ))}
          </div>

          <div className="w-content">
            {active === 'shield' && (
              <>
                <h2 className="w-title">विजेता संस्थान: राजभाषा शील्ड</h2>
                <p className="w-sub">राजभाषा के उत्कृष्ट कार्यान्वयन के लिए प्रयोगशालाओं/प्रतिष्ठानों को दी जाने वाली शील्ड का विवरण:</p>
                <table className="w-table">
                  <thead>
                    <tr>
                      <th>वर्ष</th>
                      <th>पुरस्कार श्रेणी</th>
                      <th>विजेता प्रयोगशाला / अनुभाग</th>
                      <th>स्थान</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>2024-25</td>
                      <td><span className="rank-badge rank-1"><i className="fa-solid fa-award" style={{marginRight:'4px'}}></i>प्रथम पुरस्कार</span></td>
                      <td style={{fontWeight:500}}>प्रमाण और प्रायोगिक स्थापना (PXE)</td>
                      <td>चंडीपूर</td>
                    </tr>
                    <tr>
                      <td>2024-25</td>
                      <td><span className="rank-badge rank-2">द्वितीय पुरस्कार</span></td>
                      <td>एकीकृत परीक्षण रेंज (ITR)</td>
                      <td>चंडीपूर</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}

            {active === 'pakhwada' && (
              <>
                <h2 className="w-title">हिंदी पखवाड़ा एवं कार्यशाला पुरस्कार</h2>
                <div className="placeholder-box">
                  <i className="fa-solid fa-folder-plus"></i>
                  <p style={{fontSize:'1rem',fontWeight:500}}>आगामी हिंदी पखवाड़ा और कार्यशाला विजेताओं का डेटा यहाँ दर्ज किया जाएगा।</p>
                  <p style={{fontSize:'.85rem',marginTop:'5px'}}>(प्रशासनिक प्रविष्टि मॉड्यूल सक्रिय होने पर सूची यहाँ दिखाई देगी)</p>
                </div>
              </>
            )}

            {active === 'seminar' && (
              <>
                <h2 className="w-title">राष्ट्रीय/आंतरिक संगोष्ठी एवं प्रतियोगिताएं</h2>
                <div className="placeholder-box">
                  <i className="fa-solid fa-users-gear"></i>
                  <p style={{fontSize:'1rem',fontWeight:500}}>विभिन्न तकनीकी हिंदी संगोष्ठियों एवं प्रतियोगिताओं के विजेताओं का डेटा यहाँ संकलित होगा।</p>
                  <p style={{fontSize:'.85rem',marginTop:'5px'}}>डेटा प्रविष्टि के लिए डेटाबेस सिंक मोड की प्रतीक्षा है।</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
