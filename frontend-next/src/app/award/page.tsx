'use client';

import { useState } from 'react';

type PanelId = 'opt-1' | 'opt-2' | 'opt-3' | 'opt-4' | 'opt-5' | 'opt-10';

const sidebarItems: { id: PanelId; label: string; icon: string }[] = [
  { id: 'opt-1',  label: '1. राजभाषा शील्ड विजेता',                    icon: 'fa-medal' },
  { id: 'opt-2',  label: '2. हिंदी पखवाड़ा - व्यक्तिगत पुरस्कार',       icon: 'fa-award' },
  { id: 'opt-3',  label: '3. हिंदी कार्यशाला एवं तकनीकी सत्र',           icon: 'fa-graduation-cap' },
  { id: 'opt-4',  label: '4. राष्ट्रीय/आंतरिक संगोष्ठी पुरस्कार',       icon: 'fa-chalkboard-user' },
  { id: 'opt-5',  label: '5. राजभाषा प्रोत्साहन एवं पत्राचार योजनाएं',   icon: 'fa-money-bill-trend-up' },
  { id: 'opt-10', label: '10. विशिष्ट राजभाषा गौरव सम्मान',              icon: 'fa-crown' },
];

export default function AwardPage() {
  const [active, setActive] = useState<PanelId>('opt-1');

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
        .aw-bg {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          opacity: .04;
          font-size: 11rem;
          color: #004799;
          font-weight: bold;
          overflow: hidden;
          user-select: none;
        }
        .aw-head {
          background: linear-gradient(135deg, #0a3370, #004799);
          color: #fff;
          padding: 28px 30px;
          display: flex;
          align-items: center;
          gap: 18px;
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
        .aw-filter {
          background: #eaf3fc;
          padding: 11px 18px;
          border-radius: 6px;
          margin: 14px 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 1px solid #cbdff7;
        }
        .aw-filter span { font-weight: 600; color: #0a3370; }
        .aw-filter select {
          padding: 5px 14px;
          border-radius: 4px;
          border: 1px solid #cbd5e1;
          font-weight: 600;
          outline: none;
          color: #0a3370;
          font-size: .88rem;
        }
        .aw-table { width: 100%; border-collapse: collapse; }
        .aw-table th {
          background: #f1f5f9;
          padding: 12px;
          text-align: center;
          font-weight: 700;
          border: 1px solid #cbd5e1;
          color: #334155;
        }
        .aw-table td {
          padding: 13px 12px;
          text-align: center;
          border: 1px solid #cbd5e1;
          font-size: .92rem;
        }
        .m-gold   { color: #d4af37; }
        .m-silver { color: #94a3b8; }
        .m-bronze { color: #b45309; }
        .placeholder-panel {
          text-align: center;
          padding: 40px 20px;
          color: #64748b;
          border: 2px dashed #e2e8f0;
          border-radius: 8px;
          background: #f8fafc;
        }
        .placeholder-panel i { font-size: 2.1rem; color: #cbd5e1; display: block; margin-bottom: 12px; }
        @media (max-width: 860px) {
          .aw-body { grid-template-columns: 1fr; }
          .aw-sidebar { border-right: none; border-bottom: 1px solid #cbd5e1; }
        }
      `}</style>

      <div style={{ padding: '20px', background: '#f1f5f9', minHeight: '100vh', position: 'relative' }}>
        {/* Decorative watermark */}
        <div className="aw-bg">
          <span style={{position:'absolute',top:'10%',left:'5%'}}>अ</span>
          <span style={{position:'absolute',top:'15%',right:'10%'}}>क</span>
          <span style={{position:'absolute',bottom:'20%',left:'15%'}}>इ</span>
          <span style={{position:'absolute',bottom:'10%',right:'5%'}}>क्ष</span>
        </div>

        <div className="aw-wrap">
          <div className="aw-head">
            <i className="fa-solid fa-trophy"></i>
            <div>
              <h1>पुरस्कार, सम्मान एवं विजेता विवरण संग्रह</h1>
              <p>प्रमाण और प्रायोगिक स्थापना (PXE) - राजभाषा लाइफटाइम अचीवमेंट रिकॉर्ड्स</p>
            </div>
          </div>

          <div className="aw-body">
            <div className="aw-sidebar">
              {sidebarItems.map(s => (
                <button
                  key={s.id}
                  className={`aw-btn ${active === s.id ? 'active' : ''}`}
                  onClick={() => setActive(s.id)}
                >
                  <i className={`fa-solid ${s.icon}`}></i>
                  {s.label}
                </button>
              ))}
            </div>

            <div className="aw-panel">
              {active === 'opt-1' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-shield-halved" style={{color:'#004799'}}></i> राजभाषा शील्ड विजेता सूची</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>लाइफटाइम रिकॉर्ड पुरालेख</span>
                    <select>
                      <option>वर्ष 2025-26</option>
                      <option>वर्ष 2024-25</option>
                      <option>वर्ष 2023-24</option>
                    </select>
                  </div>
                  <table className="aw-table">
                    <thead><tr><th>पुरस्कार स्तर</th><th>विजेता टीम / अनुभाग</th><th>प्रमाण पत्र संदर्भ क्रमांक</th></tr></thead>
                    <tbody>
                      <tr>
                        <td><i className="fa-solid fa-medal m-gold" style={{marginRight:'5px'}}></i>प्रथम (शील्ड)</td>
                        <td style={{fontWeight:600}}>प्रशासनिक एवं स्थापना अनुभाग, PXE</td>
                        <td>PXE/OL/SHIELD/2025/01</td>
                      </tr>
                      <tr>
                        <td><i className="fa-solid fa-medal m-silver" style={{marginRight:'5px'}}></i>द्वितीय</td>
                        <td>तकनीकी परीक्षण प्रभाग (Range Control)</td>
                        <td>PXE/OL/SHIELD/2025/02</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-2' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-user-check" style={{color:'#004799'}}></i> हिंदी पखवाड़ा प्रतियोगिताएं</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>लाइफटाइम रिकॉर्ड पुरालेख</span>
                    <select><option>वर्ष 2025</option><option>वर्ष 2024</option></select>
                  </div>
                  <table className="aw-table">
                    <thead><tr><th>प्रतियोगिता का नाम</th><th>प्रथम स्थान</th><th>द्वितीय स्थान</th></tr></thead>
                    <tbody>
                      <tr>
                        <td style={{fontWeight:600}}>हिंदी निबंध लेखन</td>
                        <td>श्री अमित कुमार (वैज्ञानिक 'D')</td>
                        <td>श्रीमती सरिता दाश (TO-B)</td>
                      </tr>
                      <tr>
                        <td style={{fontWeight:600}}>तत्काल भाषण (Extempore)</td>
                        <td>डॉ. आर. के. साहू (वैज्ञानिक 'E')</td>
                        <td>श्री पी. के. जेना (प्रशासनिक अधिकारी)</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-3' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-certificate" style={{color:'#004799'}}></i> कार्यशाला एवं तकनीकी सत्र प्रमाणन</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>रिकॉर्ड इतिहास संग्रह</span>
                    <select><option>तिमाही-1 (2025)</option></select>
                  </div>
                  <div className="placeholder-panel">
                    <i className="fa-solid fa-database"></i>
                    <p>इस सत्र के सफल प्रतिभागियों का डेटाबेस स्थायी संचयन हेतु तैयार है।</p>
                  </div>
                </>
              )}

              {active === 'opt-4' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-burst" style={{color:'#004799'}}></i> राष्ट्रीय वैज्ञानिक संगोष्ठी पुरस्कार</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>लाइफटाइम पुरालेख</span>
                    <select><option>वर्ष 2025</option></select>
                  </div>
                  <table className="aw-table">
                    <thead><tr><th>शोध पत्र का शीर्षक</th><th>प्रस्तुतकर्ता वैज्ञानिक</th><th>पुरस्कार श्रेणी</th></tr></thead>
                    <tbody>
                      <tr>
                        <td>"रक्षा प्रणालियों में हिंदी कोडिंग का अनुप्रयोग"</td>
                        <td>अनुसंधान दल (PXE रेंज टीम)</td>
                        <td><span style={{color:'#16a34a',fontWeight:700}}>सर्वश्रेष्ठ शोध पत्र</span></td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-5' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-gift" style={{color:'#004799'}}></i> राजभाषा प्रोत्साहन एवं पत्राचार योजना लाभान्वित सूची</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-clock-rotate-left" style={{marginRight:'6px'}}></i>पत्राचार प्रोत्साहन रिकॉर्ड्स</span>
                    <select><option>वित्तीय वर्ष 2025-26</option></select>
                  </div>
                  <table className="aw-table">
                    <thead><tr><th>कर्मचारी का नाम</th><th>पदनाम</th><th>मूल टिप्पणी/आलेखन प्रोत्साहन राशि</th></tr></thead>
                    <tbody>
                      <tr>
                        <td>श्री एस. महापात्र</td>
                        <td>वरिष्ठ सचिवालय सहायक</td>
                        <td>रु. 5000/- (नकद पुरस्कार)</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}

              {active === 'opt-10' && (
                <>
                  <div className="aw-panel-title"><i className="fa-solid fa-star" style={{color:'#ffd700'}}></i> विशिष्ट राजभाषा गौरव सम्मान</div>
                  <div className="aw-filter">
                    <span><i className="fa-solid fa-ranking-star" style={{marginRight:'6px'}}></i>हॉल ऑफ फेम (Hall of Fame)</span>
                    <select><option>सर्वकालिक (All Time)</option></select>
                  </div>
                  <table className="aw-table" style={{border:'2px solid #ffd700'}}>
                    <thead><tr style={{background:'#fffbeb'}}>
                      <th>सम्मानित वर्ष</th>
                      <th>अधिकारी/वैज्ञानिक का नाम</th>
                      <th>विशिष्ट योगदान जिसके लिए सम्मानित किया गया</th>
                    </tr></thead>
                    <tbody>
                      <tr style={{background:'#fffdf5'}}>
                        <td style={{fontWeight:700}}>2024</td>
                        <td style={{color:'#0a3370',fontWeight:700}}>निदेशक, PXE चंडीपूर</td>
                        <td>प्रतिष्ठान में 100% तकनीकी फाइलों एवं परीक्षण रिपोर्टों को द्विभाषी रूप में सफलतापूर्वक लागू कराने हेतु।</td>
                      </tr>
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
