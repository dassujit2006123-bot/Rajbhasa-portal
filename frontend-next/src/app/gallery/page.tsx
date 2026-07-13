'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

type MediaType = 'photo' | 'video';
type FilterType = 'all' | MediaType;

interface GalleryItem {
  id: number;
  type: MediaType;
  src: string;
  thumb: string;
  title: string;
}

const defaultGalleryItems: GalleryItem[] = [
  {
    id: 1,
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
    thumb: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400',
    title: 'PXE राजभाषा संगोष्ठी समारोह 2025',
  },
  {
    id: 2,
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800',
    thumb: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=400',
    title: 'हिंदी पखवाड़ा पुरस्कार वितरण समारोह - PXE चंडीपूर',
  },
  {
    id: 3,
    type: 'video',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumb: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
    title: 'PXE स्थापना दिवस पर आयोजित विशेष व्याख्यान वीडियो',
  },
  {
    id: 4,
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800',
    thumb: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400',
    title: 'PXE राजभाषा कार्यान्वयन समिति की तिमाही बैठक',
  },
  {
    id: 5,
    type: 'video',
    src: 'https://www.w3schools.com/html/movie.mp4',
    thumb: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    title: 'हिंदी कार्यशाला - तकनीकी अनुवाद सत्र झलकियों का वीडियो',
  },
  {
    id: 6,
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800',
    thumb: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400',
    title: 'राजभाषा पुस्तक प्रदर्शनी - DRDO PXE 2024',
  },
];

export default function GalleryPage() {
  const { isAuthenticated, userRole } = useAuth();
  const [lang, setLang] = useState<'hi' | 'en'>('hi');
  const [filter, setFilter] = useState<FilterType>('all');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  
  // Add Media Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<MediaType>('photo');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    const updateLang = () => {
      setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
    };
    updateLang();
    window.addEventListener('languageChange', updateLang);
    loadGallery();
    return () => window.removeEventListener('languageChange', updateLang);
  }, []);

  const loadGallery = () => {
    const local = localStorage.getItem('drdo-gallery');
    const parsed = local ? JSON.parse(local) : defaultGalleryItems;
    if (!local) localStorage.setItem('drdo-gallery', JSON.stringify(parsed));
    setGalleryList(parsed);
  };

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedFile) return;

    if (selectedFile.size > 2 * 1024 * 1024) {
      alert(lang === 'hi' 
        ? 'फ़ाइल का आकार 2MB से कम होना चाहिए (ताकि ब्राउज़र स्टोरेज सीमित न हो)।' 
        : 'File size must be less than 2MB (to fit in browser storage).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const newItem: GalleryItem = {
        id: Date.now(),
        title: newTitle,
        type: newType,
        src: base64String,
        thumb: newType === 'photo' ? base64String : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400'
      };

      const updated = [newItem, ...galleryList];
      localStorage.setItem('drdo-gallery', JSON.stringify(updated));
      setGalleryList(updated);
      setNewTitle('');
      setSelectedFile(null);
      setShowAddForm(false);
      // Clear file input
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      alert(lang === 'hi' ? 'गैलरी मीडिया सफलतापूर्वक जोड़ दिया गया!' : 'Media item added successfully!');
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDeleteMedia = (id: number, title: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering lightbox click
    const confirmMsg = lang === 'hi' 
      ? `क्या आप वाकई "${title}" को गैलरी से हटाना चाहते हैं?` 
      : `Are you sure you want to delete "${title}" from the gallery?`;
    if (!window.confirm(confirmMsg)) return;

    const updated = galleryList.filter(item => item.id !== id);
    localStorage.setItem('drdo-gallery', JSON.stringify(updated));
    setGalleryList(updated);
    alert(lang === 'hi' ? 'मीडिया हटा दिया गया!' : 'Media item deleted!');
  };

  const filtered = filter === 'all' ? galleryList : galleryList.filter(i => i.type === filter);

  return (
    <>
      <style>{`
        .gallery-wrap {
          max-width: 1200px;
          margin: 30px auto;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 4px 24px rgba(0,0,0,.07);
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }
        .gallery-head {
          background: #004799;
          color: #fff;
          padding: 26px 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 3px solid #ff9933;
        }
        .gallery-head h1 { font-size: 1.7rem; font-weight: 700; margin: 0; }
        .gallery-head p  { font-size: .92rem; opacity: .9; margin: 3px 0 0; }
        .gallery-tabs {
          display: flex;
          justify-content: center;
          gap: 14px;
          padding: 16px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .tab-btn {
          padding: 9px 24px;
          font-size: .95rem;
          font-weight: 600;
          border: 1px solid #cbd5e1;
          background: #fff;
          color: #475569;
          cursor: pointer;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all .25s;
        }
        .tab-btn:hover { background: #eff6ff; color: #004799; border-color: #93c5fd; }
        .tab-btn.active { background: #004799; color: #fff; border-color: #004799; }
        
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
          padding: 30px;
          background: #fff;
        }
        .g-item {
          border-radius: 8px;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(0,0,0,.04);
          cursor: pointer;
          position: relative;
          transition: transform .2s, box-shadow .2s;
        }
        .g-item:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,.15); }
        .media-wrap { position: relative; height: 180px; background: #020617; display: flex; align-items: center; justify-content: center; overflow: hidden; }
        .media-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .play-overlay { position: absolute; font-size: 3rem; color: rgba(255,255,255,.85); }
        .item-info { padding: 12px 15px; border-top: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
        .item-info h3 { font-size: .85rem; font-weight: 700; color: #1e293b; margin: 0; line-height: 1.4; flex: 1; }
        .del-media-btn { background: none; border: none; color: #EF4444; cursor: pointer; padding: 5px; font-size: 1rem; transition: color .15s; }
        .del-media-btn:hover { color: #DC2626; }

        .admin-form-panel { background: #fffdf5; border: 1px solid #fde68a; padding: 25px; margin: 0 30px 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(217,119,6,.06); }
        .admin-form-panel form { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px; align-items: end; }
        .admin-form-panel label { display: block; font-size: .8rem; font-weight: 700; margin-bottom: 5px; color: #78350f; }
        .admin-form-panel input, .admin-form-panel select { width: 100%; padding: 8px 12px; border: 1px solid #d97706; borderRadius: var(--radius-md); background: #fff; font-size: 0.85rem; outline: none; }
        
        .lb-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.92);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .lb-inner {
          max-width: 860px;
          width: 100%;
          position: relative;
        }
        .lb-close {
          position: absolute;
          top: -42px;
          right: 0;
          color: #fff;
          background: none;
          border: none;
          font-size: 1.9rem;
          cursor: pointer;
          line-height: 1;
        }
        .lb-media { width: 100%; max-height: 78vh; object-fit: contain; display: block; border-radius: 4px; }
        .lb-caption {
          color: #fff;
          text-align: center;
          padding: 12px;
          background: rgba(0,0,0,.7);
          border-radius: 0 0 4px 4px;
          font-size: .97rem;
        }
      `}</style>

      <div style={{ padding: '20px', background: '#f5f7fa', minHeight: '100vh' }}>
        <div className="gallery-wrap">
          <div className="gallery-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <i className="fa-regular fa-images" style={{ fontSize: '2.2rem', color: '#ffe066' }}></i>
              <div>
                <h1>{lang === 'hi' ? 'आधिकारिक फ़ोटो और वीडियो गैलरी' : 'Official Photo & Video Gallery'}</h1>
                <p>{lang === 'hi' ? 'प्रमाण और प्रायोगिक स्थापना (PXE) - रक्षा अनुसंधान एवं विकास संगठन (DRDO)' : 'Proof & Experimental Establishment (PXE) - Defence R&D Organisation (DRDO)'}</p>
              </div>
            </div>
            {isAuthenticated && userRole === 'admin' && (
              <button 
                onClick={() => setShowAddForm(!showAddForm)} 
                className="btn-primary"
                style={{ background: showAddForm ? '#EF4444' : '#E5A93C', borderColor: showAddForm ? '#EF4444' : '#E5A93C' }}
              >
                <i className={`fa-solid ${showAddForm ? 'fa-circle-xmark' : 'fa-circle-plus'}`}></i>
                <span>{showAddForm ? (lang === 'hi' ? 'पैनल बंद करें' : 'Close Panel') : (lang === 'hi' ? 'मीडिया जोड़ें' : 'Upload Media')}</span>
              </button>
            )}
          </div>

          <div className="gallery-tabs">
            {(['all', 'photo', 'video'] as FilterType[]).map(f => (
              <button
                key={f}
                className={`tab-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                <i className={`fa-solid ${f === 'all' ? 'fa-list' : f === 'photo' ? 'fa-image' : 'fa-film'}`}></i>
                {f === 'all' ? (lang === 'hi' ? 'सभी मीडिया' : 'All Media') : f === 'photo' ? (lang === 'hi' ? 'फ़ोटो' : 'Photos') : (lang === 'hi' ? 'वीडियो' : 'Videos')}
              </button>
            ))}
          </div>

          {/* Admin Add Media Panel */}
          {isAuthenticated && userRole === 'admin' && showAddForm && (
            <div className="admin-form-panel">
              <form onSubmit={handleAddMedia}>
                <div>
                  <label>{lang === 'hi' ? 'शीर्षक / विवरण *' : 'Title / Caption *'}</label>
                  <input 
                    type="text" 
                    required 
                    value={newTitle} 
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="जैसे: हिंदी पखवाड़ा पुरस्कार सत्र 2026"
                  />
                </div>
                <div>
                  <label>{lang === 'hi' ? 'मीडिया प्रकार *' : 'Media Type *'}</label>
                  <select value={newType} onChange={e => setNewType(e.target.value as MediaType)}>
                    <option value="photo">{lang === 'hi' ? 'फ़ोटो (Photo)' : 'Photo'}</option>
                    <option value="video">{lang === 'hi' ? 'वीडियो (Video)' : 'Video'}</option>
                  </select>
                </div>
                <div>
                  <label>{lang === 'hi' ? 'फ़ाइल चुनें (डेस्कटॉप से) *' : 'Select File (from Desktop) *'}</label>
                  <input 
                    type="file" 
                    required 
                    accept={newType === 'photo' ? 'image/*' : 'video/*'}
                    onChange={e => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ height: '38px', padding: '0 20px', whiteSpace: 'nowrap' }}>
                  <i className="fa-solid fa-cloud-arrow-up"></i>
                  {lang === 'hi' ? 'लाइव अपलोड करें' : 'Publish Media'}
                </button>
              </form>
            </div>
          )}

          <div className="gallery-grid">
            {filtered.map((item, i) => (
              <div key={item.id} className="g-item" onClick={() => setLightbox(item)}>
                <div className="media-wrap">
                  <img src={item.thumb} alt={item.title} />
                  {item.type === 'video' && (
                    <div className="play-overlay">
                      <i className="fa-regular fa-circle-play"></i>
                    </div>
                  )}
                </div>
                <div className="item-info">
                  <h3>{item.title}</h3>
                  {isAuthenticated && userRole === 'admin' && (
                    <button 
                      className="del-media-btn" 
                      onClick={(e) => handleDeleteMedia(item.id, item.title, e)}
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {lightbox && (
        <div className="lb-backdrop" onClick={() => setLightbox(null)}>
          <div className="lb-inner" onClick={e => e.stopPropagation()}>
            <button className="lb-close" onClick={() => setLightbox(null)}>
              <i className="fa-solid fa-xmark"></i>
            </button>
            {lightbox.type === 'photo' ? (
              <img className="lb-media" src={lightbox.src} alt={lightbox.title} />
            ) : (
              <video className="lb-media" src={lightbox.src} controls autoPlay />
            )}
            <div className="lb-caption">{lightbox.title}</div>
          </div>
        </div>
      )}
    </>
  );
}
