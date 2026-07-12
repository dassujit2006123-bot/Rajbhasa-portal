'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

type MediaType = 'photo' | 'video';
type FilterType = 'all' | MediaType;

interface GalleryItem {
  type: MediaType;
  src: string;
  thumb: string;
  title: string;
}

const storageKey = 'drdo-gallery-items';

const defaultGalleryItems: GalleryItem[] = [
  {
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
    thumb: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400',
    title: 'PXE राजभाषा संगोष्ठी समारोह 2025',
  },
  {
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800',
    thumb: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=400',
    title: 'हिंदी पखवाड़ा पुरस्कार वितरण समारोह - PXE चंडीपूर',
  },
  {
    type: 'video',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumb: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
    title: 'PXE स्थापना दिवस पर आयोजित विशेष व्याख्यान वीडियो',
  },
  {
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800',
    thumb: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400',
    title: 'PXE राजभाषा कार्यान्वयन समिति की तिमाही बैठक',
  },
  {
    type: 'video',
    src: 'https://www.w3schools.com/html/movie.mp4',
    thumb: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    title: 'हिंदी कार्यशाला - तकनीकी अनुवाद सत्र झलकियों का वीडियो',
  },
  {
    type: 'photo',
    src: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800',
    thumb: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400',
    title: 'राजभाषा पुस्तक प्रदर्शनी - DRDO PXE 2024',
  },
];

const getStoredGalleryItems = (): GalleryItem[] => {
  if (typeof window === 'undefined') {
    return defaultGalleryItems;
  }

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) {
      return defaultGalleryItems;
    }

    const parsed = JSON.parse(saved) as GalleryItem[];
    return Array.isArray(parsed) && parsed.length ? parsed : defaultGalleryItems;
  } catch {
    return defaultGalleryItems;
  }
};

export default function GalleryPage() {
  const { isAuthenticated, userRole, loading } = useAuth();
  const isAdmin = !loading && isAuthenticated && userRole?.toLowerCase() === 'admin';
  const [filter, setFilter] = useState<FilterType>('all');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(getStoredGalleryItems);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(galleryItems));
  }, [galleryItems]);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isImage && !isVideo) {
      setUploadError('कृपया केवल फोटो या वीडियो फ़ाइल अपलोड करें।');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newItem: GalleryItem = {
        type: isVideo ? 'video' : 'photo',
        src: dataUrl,
        thumb: isVideo ? 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400' : dataUrl,
        title: uploadTitle.trim() || (isVideo ? 'नया वीडियो अपलोड किया गया' : 'नया फोटो अपलोड किया गया'),
      };

      setGalleryItems(prev => [newItem, ...prev]);
      setUploadTitle('');
      setUploadError('');
      event.target.value = '';
    };

    reader.onerror = () => {
      setUploadError('फ़ाइल पढ़ने में समस्या आई। कृपया पुनः प्रयास करें।');
    };

    reader.readAsDataURL(file);
  };

  const filtered = filter === 'all' ? galleryItems : galleryItems.filter(item => item.type === filter);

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
          gap: 16px;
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
          transition: all .2s;
        }
        .tab-btn.active, .tab-btn:hover {
          background: #004799;
          color: #fff;
          border-color: #004799;
        }
        .upload-box {
          padding: 16px 26px 0;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;
          justify-content: space-between;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .upload-box h3 {
          margin: 0;
          font-size: 1rem;
          color: #0f172a;
        }
        .upload-box p {
          margin: 4px 0 0;
          font-size: .9rem;
          color: #64748b;
        }
        .upload-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .upload-input {
          border: 1px solid #cbd5e1;
          border-radius: 999px;
          padding: 9px 14px;
          min-width: 220px;
          font-size: .92rem;
        }
        .upload-btn {
          border: none;
          background: #ff9933;
          color: #fff;
          padding: 9px 16px;
          border-radius: 999px;
          font-weight: 700;
          cursor: pointer;
        }
        .upload-error {
          color: #b91c1c;
          padding: 0 26px 16px;
          font-size: .9rem;
        }
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
          gap: 20px;
          padding: 26px;
        }
        .g-item {
          background: #fff;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(0,0,0,.04);
          cursor: pointer;
          transition: transform .2s, box-shadow .2s;
        }
        .g-item:hover { transform: translateY(-4px); box-shadow: 0 8px 18px rgba(0,0,0,.1); }
        .media-wrap {
          position: relative;
          height: 180px;
          background: #e2e8f0;
          overflow: hidden;
        }
        .media-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .play-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,.25);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 2.4rem;
          transition: background .2s;
        }
        .g-item:hover .play-overlay { background: rgba(0,0,0,.45); }
        .item-info { padding: 12px; }
        .item-info h3 { font-size: .93rem; color: #1e293b; font-weight: 600; line-height: 1.4; margin: 0; }

        /* Lightbox */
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
            <i className="fa-regular fa-images" style={{ fontSize: '2.2rem' }}></i>
            <div>
              <h1>आधिकारिक फ़ोटो और वीडियो गैलरी</h1>
              <p>प्रमाण और प्रायोगिक स्थापना (PXE) - रक्षा अनुसंधान एवं विकास संगठन (DRDO)</p>
            </div>
          </div>

          {isAdmin && (
            <div className="upload-box">
              <div>
                <h3>एडमिन अपलोड</h3>
                <p>केवल एडमिन फोटो या वीडियो अपलोड कर सकते हैं।</p>
              </div>
              <div className="upload-actions">
                <input
                  className="upload-input"
                  type="text"
                  placeholder="शीर्षक दर्ज करें"
                  value={uploadTitle}
                  onChange={event => setUploadTitle(event.target.value)}
                />
                <button className="upload-btn" type="button" onClick={() => fileInputRef.current?.click()}>
                  <i className="fa-solid fa-cloud-arrow-up" style={{ marginRight: '6px' }}></i>
                  अपलोड करें
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleUpload}
                  style={{ display: 'none' }}
                />
              </div>
            </div>
          )}

          {uploadError && <div className="upload-error">{uploadError}</div>}

          <div className="gallery-tabs">
            {(['all', 'photo', 'video'] as FilterType[]).map(f => (
              <button
                key={f}
                className={`tab-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                <i className={`fa-solid ${f === 'all' ? 'fa-list' : f === 'photo' ? 'fa-image' : 'fa-film'}`}></i>
                {f === 'all' ? 'सभी मीडिया' : f === 'photo' ? 'फ़ोटो' : 'वीडियो'}
              </button>
            ))}
          </div>

          <div className="gallery-grid">
            {filtered.map((item, i) => (
              <div key={i} className="g-item" onClick={() => setLightbox(item)}>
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
