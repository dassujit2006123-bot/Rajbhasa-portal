'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiUrl, apiFetch, JSON_HEADERS } from '@/lib/api';

interface NoticeItem {
    id: number;
    title: string;
    date: string;
    category: string;
    desc: string;
    created_by?: string;
}

interface FeedbackItem {
    id: number;
    name: string;
    designation: string;
    subject: string;
    message: string;
    date: string;
}

export default function NoticeBoardPage() {
    const { isAuthenticated, username, userRole } = useAuth();
    const isAdmin = isAuthenticated && userRole === 'admin';
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [activeTab, setActiveTab] = useState<string>('notices');

    const [activeNotices, setActiveNotices] = useState<NoticeItem[]>([]);
    const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Drafts Database
    const [drafts, setDrafts] = useState<NoticeItem[]>([]);
    const [editingNoticeId, setEditingNoticeId] = useState<number | null>(null);

    // Form fields for Notice Creation
    const [noticeTitle, setNoticeTitle] = useState('');
    const [noticeDate, setNoticeDate] = useState('');
    const [noticeCategory, setNoticeCategory] = useState('परिपत्र');
    const [noticeDesc, setNoticeDesc] = useState('');

    // Form fields for Feedback (Employee view)
    const [fbName, setFbName] = useState('');
    const [fbDesignation, setFbDesignation] = useState('');
    const [fbSubject, setFbSubject] = useState('');
    const [fbMessage, setFbMessage] = useState('');
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

    const initialNotices: NoticeItem[] = [
        {
            id: 1,
            title: "वार्षिक कार्य निष्पादन मूल्यांकन प्रक्रिया (2025-26)",
            date: "20 मई 2026",
            category: "परिपत्र",
            desc: "सभी अधिकारियों एवं कर्मचारियों को सूचित किया जाता है कि वित्तीय वर्ष 2025-26 हेतु वार्षिक कार्य निष्पादन मूल्यांकन रिपोर्ट (APAR) जमा करने की तिथि बढ़ाकर 30 जून 2026 कर दी गई है। सभी कर्मचारी समय पर प्रपत्र भरकर अपने विभाग प्रमुख के माध्यम से जमा कराएं।"
        },
        {
            id: 2,
            title: "राजभाषा कार्यान्वयन संबंधी नवीन दिशा-निर्देश जारी",
            date: "15 अप्रैल 2026",
            category: "सामान्य",
            desc: "राजभाषा विभाग, गृह मंत्रालय द्वारा जारी नए कैलेंडर के अनुसार सरकारी पत्राचार में हिंदी का लक्ष्य हासिल करने के लिए सभी इकाइयों को नवीन नियमों का कड़ाई से पालन करना अनिवार्य है।"
        },
        {
            id: 3,
            title: "आगामी हिंदी कार्यशाला का आयोजन व निमंत्रण",
            date: "10 अप्रैल 2026",
            category: "कार्यशाला",
            desc: "हिंदी सेल द्वारा 25 अप्रैल 2026 को सुबह 10 बजे प्रशासनिक भवन के सभागार में एक दिवसीय कंप्यूटर हिंदी टाइपिंग एवं यूनिकोड प्रशिक्षण कार्यशाला का आयोजन किया जा रहा है। इच्छुक प्रतिभागी अपना नामांकन 20 अप्रैल तक भेजें।"
        }
    ];

    const initialFeedbacks: FeedbackItem[] = [
        {
            id: 1,
            name: "डॉ. राजेश कुमार",
            designation: "वैज्ञानिक 'डी', राडार प्रभाग",
            subject: "पोर्टल पर अनुवाद शब्दावली जोड़ने के संबंध में",
            message: "यह पोर्टल तकनीकी अनुवाद हेतु अत्यंत उपयोगी है। यदि रक्षा-विशिष्ट हिंदी तकनीकी शब्दों की शब्दावली को ई-शब्दकोश में अधिक विस्तारित किया जाए, तो अनुवाद कार्य में सुविधा होगी।",
            date: "12 जून 2026"
        },
        {
            id: 2,
            name: "श्रीमती सुनीता शर्मा",
            designation: "वरिष्ठ अनुवादक, सामान्य प्रशासन",
            subject: "सर्कुलर फ़ॉर्मेट फ़ाइलों के हिंदी/अंग्रेजी अनुवाद",
            message: "उपयोगी प्रारूप सेक्शन में सभी रक्षा विलेखों एवं कार्यालय ज्ञापनों (OM) के द्विभाषी प्रारूप उपलब्ध कराने के लिए साधुवाद। नए प्रारूप डाउनलोड करने में बहुत आसानी हो रही है।",
            date: "08 जून 2026"
        }
    ];

    useEffect(() => {
        const updateLang = () => {
            setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        };
        updateLang();
        window.addEventListener('languageChange', updateLang);

        // Set default date for create notice form
        setNoticeDate(new Date().toISOString().split('T')[0]);

        // Load notices & feedbacks & drafts
        loadNoticesData();
        loadDraftsData();
        loadFeedbacksData();

        return () => window.removeEventListener('languageChange', updateLang);
    }, []);

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        if (/[a-zA-Z]/.test(dateStr) || /[\u0900-\u097F]/.test(dateStr)) return dateStr;
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const year = parts[0];
            const monthIndex = parseInt(parts[1], 10) - 1;
            const day = parseInt(parts[2], 10);
            const monthsHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
            const monthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const months = currentLang === 'en' ? monthsEn : monthsHi;
            if (monthIndex >= 0 && monthIndex < 12) {
                return `${day} ${months[monthIndex]} ${year}`;
            }
        }
        return dateStr;
    };

    const loadNoticesData = async () => {
        try {
            const res = await apiFetch('/api/notices/');
            if (!res.ok) throw new Error('API server returned error');
            const data = await res.json();
            const currentLang = localStorage.getItem('drdo-lang') || 'hi';
            const mapped = data.map((n: any) => ({
                id: n.id,
                title: currentLang === 'en' ? n.title_en : n.title_hi,
                desc: currentLang === 'en' ? n.content_en : n.content_hi,
                date: formatDate(n.date_issued),
                category: n.category,
                created_by: n.created_by || 'admin'
            }));
            setActiveNotices(mapped);
            if (mapped.length > 0) setSelectedNotice(mapped[0]);
        } catch (err) {
            console.log('Django API offline, fallback to localStorage notices...');
            let local = localStorage.getItem('drdo-notices');
            let parsed = local ? JSON.parse(local) : initialNotices;
            if (!local) localStorage.setItem('drdo-notices', JSON.stringify(parsed));
            const formatted = parsed.map((n: any) => ({ ...n, date: formatDate(n.date), created_by: n.created_by || 'admin' }));
            setActiveNotices(formatted);
            if (formatted.length > 0) setSelectedNotice(formatted[0]);
        }
    };

    const loadDraftsData = () => {
        const local = localStorage.getItem('drdo-notice-drafts');
        if (local) {
            setDrafts(JSON.parse(local));
        }
    };

    const loadFeedbacksData = () => {
        const local = localStorage.getItem('drdo-employee-feedbacks');
        if (local) {
            setFeedbacks(JSON.parse(local));
        } else {
            localStorage.setItem('drdo-employee-feedbacks', JSON.stringify(initialFeedbacks));
            setFeedbacks(initialFeedbacks);
        }
    };

    // Notice submission live
    const handlePublishNotice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!noticeTitle) return;

        const payload = {
            title_hi: noticeTitle,
            title_en: noticeTitle,
            content_hi: noticeDesc || "कोई विवरण उपलब्ध नहीं है।",
            content_en: noticeDesc || "No description available.",
            category: noticeCategory,
            date_issued: noticeDate,
            created_by: username || 'admin'
        };

        try {
            const res = await apiFetch('/api/notices/', {
                method: 'POST',
                headers: JSON_HEADERS,
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'सफलतापूर्वक लाइव प्रकाशित कर दिया गया है।' : 'Successfully published live.');
            setNoticeTitle('');
            setNoticeDesc('');
            loadNoticesData();
            setActiveTab('notices');
        } catch (err) {
            console.log('Django API offline, saving live notice to localStorage fallback...');
            let local = localStorage.getItem('drdo-notices');
            let parsed: NoticeItem[] = local ? JSON.parse(local) : initialNotices;
            const nextId = parsed.length > 0 ? Math.max(...parsed.map(n => n.id)) + 1 : 1;
            const newNotice: NoticeItem = {
                id: nextId,
                title: noticeTitle,
                date: formatDate(noticeDate),
                category: noticeCategory,
                desc: noticeDesc || "कोई विवरण उपलब्ध नहीं है।",
                created_by: username || 'admin'
            };
            parsed.unshift(newNotice);
            localStorage.setItem('drdo-notices', JSON.stringify(parsed));
            alert(lang === 'hi' ? 'सफलता: circular को (Local storage) में सहेज लिया गया है।' : 'Success: Circular saved locally.');
            setNoticeTitle('');
            setNoticeDesc('');
            loadNoticesData();
            setActiveTab('notices');
        }
    };

    // Save as Draft
    const handleSaveDraft = (e: React.FormEvent) => {
        e.preventDefault();
        if (!noticeTitle) return;

        const local = localStorage.getItem('drdo-notice-drafts');
        let parsed: NoticeItem[] = local ? JSON.parse(local) : [];
        const nextId = parsed.length > 0 ? Math.max(...parsed.map(d => d.id)) + 1 : 1;
        const newDraft: NoticeItem = {
            id: nextId,
            title: noticeTitle,
            date: noticeDate,
            category: noticeCategory,
            desc: noticeDesc,
            created_by: username || 'admin'
        };

        parsed.unshift(newDraft);
        localStorage.setItem('drdo-notice-drafts', JSON.stringify(parsed));
        setDrafts(parsed);
        alert(lang === 'hi' ? 'सर्कुलर को आपके ड्राफ्ट्स में सुरक्षित सहेज लिया गया है।' : 'Circular successfully saved as a draft.');
        setNoticeTitle('');
        setNoticeDesc('');
        setActiveTab('drafts');
    };

    // Publish Draft Notice
    const handlePublishDraft = async (id: number) => {
        const draft = drafts.find(d => d.id === id);
        if (!draft) return;

        const payload = {
            title_hi: draft.title,
            title_en: draft.title,
            content_hi: draft.desc || "कोई विवरण उपलब्ध नहीं है।",
            content_en: draft.desc || "No description available.",
            category: draft.category,
            date_issued: draft.date,
            created_by: draft.created_by || username || 'admin'
        };

        try {
            const res = await apiFetch('/api/notices/', {
                method: 'POST',
                headers: JSON_HEADERS,
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'सफलतापूर्वक लाइव प्रकाशित कर दिया गया है।' : 'Successfully published live.');
            const filtered = drafts.filter(d => d.id !== id);
            localStorage.setItem('drdo-notice-drafts', JSON.stringify(filtered));
            setDrafts(filtered);
            loadNoticesData();
            setActiveTab('notices');
        } catch (err) {
            console.log('Django API offline, publishing draft locally...');
            let local = localStorage.getItem('drdo-notices');
            let parsed: NoticeItem[] = local ? JSON.parse(local) : initialNotices;
            const nextId = parsed.length > 0 ? Math.max(...parsed.map(n => n.id)) + 1 : 1;
            const newNotice: NoticeItem = {
                id: nextId,
                title: draft.title,
                date: formatDate(draft.date),
                category: draft.category,
                desc: draft.desc || "कोई विवरण उपलब्ध नहीं है।",
                created_by: draft.created_by || username || 'admin'
            };
            parsed.unshift(newNotice);
            localStorage.setItem('drdo-notices', JSON.stringify(parsed));
            const filtered = drafts.filter(d => d.id !== id);
            localStorage.setItem('drdo-notice-drafts', JSON.stringify(filtered));
            setDrafts(filtered);
            alert(lang === 'hi' ? 'सफलतापूर्वक ड्राफ्ट सर्कुलर लाइव कर दिया गया है।' : 'Successfully published draft circular.');
            loadNoticesData();
            setActiveTab('notices');
        }
    };

    // Delete Draft Notice
    const handleDeleteDraft = (id: number) => {
        if (!confirm(lang === 'hi' ? 'क्या आप निश्चित रूप से इस ड्राफ्ट को हटाना चाहते हैं?' : 'Are you sure you want to delete this draft?')) return;
        const filtered = drafts.filter(d => d.id !== id);
        localStorage.setItem('drdo-notice-drafts', JSON.stringify(filtered));
        setDrafts(filtered);
    };

    // Delete notice
    const handleDeleteNotice = async (id: number) => {
        const confirmMsg = lang === 'hi' 
            ? 'क्या आप निश्चित रूप से इस सूचना को हटाना चाहते हैं?' 
            : 'Are you sure you want to delete this notice?';
        if (!window.confirm(confirmMsg)) return;

        try {
            const res = await apiFetch(`/api/notices/${id}/`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'सूचना सफलतापूर्वक हटा दी गई है।' : 'Notice successfully deleted.');
            loadNoticesData();
        } catch (err) {
            console.log('Django API offline, deleting notice from local storage...');
            let local = localStorage.getItem('drdo-notices');
            if (local) {
                let parsed: NoticeItem[] = JSON.parse(local);
                parsed = parsed.filter(n => n.id !== id);
                localStorage.setItem('drdo-notices', JSON.stringify(parsed));
                alert(lang === 'hi' ? 'सफलतापूर्वक हटा दिया गया (Local Storage)।' : 'Successfully deleted (Local Storage).');
                loadNoticesData();
            }
        }
    };

    const handleEditNotice = (notice: NoticeItem) => {
        setEditingNoticeId(notice.id);
        setNoticeTitle(notice.title);
        setNoticeDesc(notice.desc);
        setNoticeCategory(notice.category);
        setNoticeDate(notice.date);
        setActiveTab('create');
    };

    const handleUpdateNotice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingNoticeId || !noticeTitle) return;

        const payload = {
            title_hi: noticeTitle,
            title_en: noticeTitle,
            content_hi: noticeDesc || 'कोई विवरण उपलब्ध नहीं है।',
            content_en: noticeDesc || 'No description available.',
            category: noticeCategory,
            date_issued: noticeDate,
            created_by: username || 'admin'
        };

        try {
            const res = await apiFetch(`/api/notices/${editingNoticeId}/`, {
                method: 'PUT',
                headers: JSON_HEADERS,
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('API server returned error');
            alert(lang === 'hi' ? 'सूचना सफलतापूर्वक अपडेट कर दी गई है।' : 'Notice updated successfully.');
            setEditingNoticeId(null);
            setNoticeTitle('');
            setNoticeDesc('');
            setNoticeCategory('परिपत्र');
            setNoticeDate(new Date().toISOString().split('T')[0]);
            loadNoticesData();
            setActiveTab('notices');
        } catch (err) {
            console.log('Django API offline, updating notice locally...');
            let local = localStorage.getItem('drdo-notices');
            if (local) {
                const parsed: NoticeItem[] = JSON.parse(local);
                const updated = parsed.map(item => item.id === editingNoticeId ? { ...item, title: noticeTitle, desc: noticeDesc, category: noticeCategory, date: formatDate(noticeDate), created_by: username || 'admin' } : item);
                localStorage.setItem('drdo-notices', JSON.stringify(updated));
                alert(lang === 'hi' ? 'सूचना स्थानीय संग्रह में अपडेट कर दी गई है।' : 'Notice updated locally.');
                setEditingNoticeId(null);
                setNoticeTitle('');
                setNoticeDesc('');
                setNoticeCategory('परिपत्र');
                setNoticeDate(new Date().toISOString().split('T')[0]);
                loadNoticesData();
                setActiveTab('notices');
            }
        }
    };

    // Submit Feedback
    const handleFeedbackSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!fbName || !fbMessage) return;

        let local = localStorage.getItem('drdo-employee-feedbacks');
        let parsed: FeedbackItem[] = local ? JSON.parse(local) : initialFeedbacks;
        const nextId = parsed.length > 0 ? Math.max(...parsed.map(f => f.id)) + 1 : 1;
        const newFeedback: FeedbackItem = {
            id: nextId,
            name: fbName,
            designation: fbDesignation,
            subject: fbSubject,
            message: fbMessage,
            date: formatDate(new Date().toISOString().split('T')[0])
        };

        parsed.unshift(newFeedback);
        localStorage.setItem('drdo-employee-feedbacks', JSON.stringify(parsed));
        setFeedbacks(parsed);
        alert(lang === 'hi' ? 'धन्यवाद! आपकी प्रतिक्रिया/सुझाव सफलतापूर्वक सहेज ली गई है।' : 'Thank you! Your feedback has been successfully submitted.');
        setFbName('');
        setFbDesignation('');
        setFbSubject('');
        setFbMessage('');
    };

    // Dynamic File Generation PDF (trigger native browser print layout)
    const handleDownloadPDF = () => {
        if (!selectedNotice) return;
        
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const html = `
            <html>
            <head>
                <title>${selectedNotice.title}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; color: #1E293B; line-height: 1.6; }
                    .header { text-align: center; border-bottom: 3px double #0A255C; padding-bottom: 15px; margin-bottom: 30px; }
                    .org-title { font-size: 1.4rem; font-weight: 800; color: #0A255C; letter-spacing: 0.5px; margin: 0; }
                    .dept-title { font-size: 1.1rem; font-weight: 600; color: #E5A93C; margin: 5px 0 0 0; }
                    .title { font-size: 1.6rem; font-weight: 800; color: #0A255C; margin: 25px 0 15px 0; text-align: center; }
                    .meta { display: flex; justify-content: space-between; font-size: 0.95rem; color: #64748B; border-bottom: 1px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 30px; }
                    .content { font-size: 1.15rem; color: #1E293B; margin-bottom: 60px; text-align: justify; white-space: pre-wrap; }
                    .footer-sign { float: right; text-align: center; margin-top: 30px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1 class="org-title">रक्षा अनुसंधान एवं विकास संगठन (DRDO)</h1>
                    <h2 class="org-title" style="font-size:1.2rem; margin-top:5px;">DEFENCE RESEARCH & DEVELOPMENT ORGANISATION</h2>
                    <h3 class="dept-title">राजभाषा अनुभाग / Official Language Section</h3>
                </div>
                <div class="title">${selectedNotice.title}</div>
                <div class="meta">
                    <span><strong>दिनांक / Date:</strong> ${selectedNotice.date}</span>
                    <span><strong>श्रेणी / Category:</strong> ${selectedNotice.category}</span>
                </div>
                <div class="content">${selectedNotice.desc}</div>
                <div class="footer-sign">
                    <strong>प्रशासनिक अधिकारी / Admin Officer</strong><br/>
                    राजभाषा विभाग, DRDO HQ<br/>
                    भारत सरकार, नई दिल्ली
                </div>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        setTimeout(() => {
            printWindow.close();
        }, 500);
    };

    // Dynamic File Generation Word (.doc)
    const handleDownloadWord = () => {
        if (!selectedNotice) return;

        const html = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <title>${selectedNotice.title}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; }
                    .header { text-align: center; border-bottom: 2px solid #0A255C; padding-bottom: 10px; margin-bottom: 25px; }
                    .org-title { font-size: 16pt; font-weight: bold; color: #0A255C; text-align: center; }
                    .dept-title { font-size: 12pt; font-weight: bold; color: #E5A93C; text-align: center; margin-top: 5px; }
                    .title { font-size: 18pt; font-weight: bold; color: #0A255C; text-align: center; margin-top: 20px; margin-bottom: 15px; }
                    .meta-table { width: 100%; border-bottom: 1px solid #E2E8F0; padding-bottom: 8px; margin-bottom: 20px; }
                    .meta-cell { font-size: 10pt; color: #64748B; }
                    .content { font-size: 11pt; line-height: 1.6; text-align: justify; margin-top: 20px; margin-bottom: 40px; }
                    .footer-sign { text-align: right; margin-top: 40px; font-size: 11pt; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="org-title">DEFENCE RESEARCH & DEVELOPMENT ORGANISATION (DRDO)</div>
                    <div class="dept-title">Official Language Cell / राजभाषा विभाग</div>
                </div>
                <div class="title">${selectedNotice.title}</div>
                <table class="meta-table">
                    <tr>
                        <td class="meta-cell"><strong>दिनांक / Date:</strong> ${selectedNotice.date}</td>
                        <td class="meta-cell" style="text-align: right;"><strong>श्रेणी / Category:</strong> ${selectedNotice.category}</td>
                    </tr>
                </table>
                <div class="content">
                    ${selectedNotice.desc.replace(/\n/g, '<br>')}
                </div>
                <div class="footer-sign">
                    <strong>प्रशासनिक अधिकारी / Admin Officer</strong><br/>
                    राजभाषा अनुभाग, DRDO HQ<br/>
                    भारत सरकार, नई दिल्ली
                </div>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const cleanTitle = selectedNotice.title.replace(/[^a-zA-Z0-9\u0900-\u097F\s]/g, '').trim().replace(/\s+/g, '_');
        a.download = `${cleanTitle}_Official_Circular.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Search filter
    const filteredNotices = activeNotices.filter(n => {
        const query = searchQuery.toLowerCase();
        return n.title.toLowerCase().includes(query) || 
               n.desc.toLowerCase().includes(query) || 
               n.category.toLowerCase().includes(query);
    });

    // Calculate Analytics Breakdown
    const getStats = () => {
        const total = activeNotices.length;
        const categoriesCount = { 'परिपत्र': 0, 'कार्यशाला': 0, 'पुरस्कार': 0, 'सामान्य': 0 };
        activeNotices.forEach(n => {
            let cat = n.category;
            if (cat === 'Circular' || cat === 'Circular (परिपत्र)') cat = 'परिपत्र';
            else if (cat === 'Workshop' || cat === 'Workshop (कार्यशाला)') cat = 'कार्यशाला';
            else if (cat === 'Award' || cat === 'Award/Contest') cat = 'पुरस्कार';
            else if (cat === 'General' || cat === 'General Info') cat = 'सामान्य';
            if (categoriesCount[cat as keyof typeof categoriesCount] !== undefined) {
                categoriesCount[cat as keyof typeof categoriesCount]++;
            } else {
                categoriesCount['सामान्य']++;
            }
        });
        return { total, categoriesCount };
    };
    const stats = getStats();

    return (
        <div className="dashboard-grid">
            {/* Sidebar Navigation */}
            <aside className="dashboard-sidebar">
                <div onClick={() => setActiveTab('notices')} className={`sidebar-link ${activeTab === 'notices' ? 'active' : ''}`}>
                    <i className="fa-solid fa-clipboard-list"></i>
                    <span>{lang === 'hi' ? 'सर्कुलर एवं नोटिस' : 'Circulars & Notices'}</span>
                </div>
                
                {/* Admin-only features */}
                {isAdmin && (
                    <>
                        <div onClick={() => setActiveTab('create')} className={`sidebar-link ${activeTab === 'create' ? 'active' : ''}`}>
                            <i className="fa-solid fa-circle-plus"></i>
                            <span>{lang === 'hi' ? 'नया नोटिस बनाएं' : 'Create New Notice'}</span>
                        </div>
                        <div onClick={() => setActiveTab('drafts')} className={`sidebar-link ${activeTab === 'drafts' ? 'active' : ''}`}>
                            <i className="fa-regular fa-bookmark"></i>
                            <span>{lang === 'hi' ? 'मेरे ड्राफ्ट्स' : 'My Drafts'}</span>
                        </div>
                    </>
                )}

                <div onClick={() => setActiveTab('feedback')} className={`sidebar-link ${activeTab === 'feedback' ? 'active' : ''}`}>
                    <i className="fa-regular fa-comment-dots"></i>
                    <span>
                        {isAdmin 
                            ? (lang === 'hi' ? 'प्राप्त प्रतिक्रियाएं' : 'Feedbacks Received') 
                            : (lang === 'hi' ? 'कर्मचारी प्रतिक्रिया' : 'Submit Feedback')}
                    </span>
                </div>
                <div onClick={() => setActiveTab('analytics')} className={`sidebar-link ${activeTab === 'analytics' ? 'active' : ''}`}>
                    <i className="fa-solid fa-chart-line"></i>
                    <span>{lang === 'hi' ? 'सूचना विश्लेषण' : 'Analytics & Stats'}</span>
                </div>
            </aside>

            {/* Dashboard Content Pages */}
            <main className="dashboard-content">
                
                {/* PANEL 1: Circular Notices & Detailed Content (PUBLIC) */}
                {activeTab === 'notices' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'start' }}>
                        {/* Notice details */}
                        <div className="dashboard-card" style={{ minHeight: '400px' }}>
                            {selectedNotice ? (
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{
                                            background: 'var(--green-success)',
                                            color: 'white',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            padding: '3px 8px',
                                            borderRadius: 'var(--radius-sm)',
                                            textTransform: 'uppercase'
                                        }}>{lang === 'hi' ? 'प्रकाशित' : 'Published'}</span>

                                        {isAdmin && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button 
                                                    onClick={() => handleEditNotice(selectedNotice)} 
                                                    style={{
                                                        background: 'transparent',
                                                        border: '1px solid #2563EB',
                                                        color: '#2563EB',
                                                        borderRadius: 'var(--radius-md)',
                                                        padding: '3px 10px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '5px',
                                                        transition: 'all .15s'
                                                    }}
                                                >
                                                    <i className="fa-solid fa-pen"></i>
                                                    {lang === 'hi' ? 'संपादित करें' : 'Edit'}
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteNotice(selectedNotice.id)} 
                                                    style={{
                                                    background: 'transparent',
                                                    border: '1px solid #EF4444',
                                                    color: '#EF4444',
                                                    borderRadius: 'var(--radius-md)',
                                                    padding: '3px 10px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    cursor: 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    transition: 'all .15s'
                                                }}
                                                onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                            >
                                                <i className="fa-solid fa-trash-can"></i>
                                                {lang === 'hi' ? 'हटाएं' : 'Delete'}
                                            </button>
                                            </div>
                                        )}
                                    </div>
                                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)', marginTop: '12px', marginBottom: '8px' }}>
                                        {selectedNotice.title}
                                    </h2>
                                    <div style={{ display: 'flex', gap: '15px', fontSize: '0.8rem', color: 'var(--text-light)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '20px' }}>
                                        <span><i className="fa-regular fa-calendar" style={{ marginRight: '5px' }}></i> {selectedNotice.date}</span>
                                        <span><i className="fa-regular fa-folder" style={{ marginRight: '5px' }}></i> {selectedNotice.category}</span>
                                    </div>
                                    <p style={{ fontSize: '0.95rem', color: 'var(--text-dark)', lineHeight: 1.6, marginBottom: '25px', textIndent: '20px', textAlign: 'justify' }}>
                                        {selectedNotice.desc}
                                    </p>

                                    {/* Attachments downloads */}
                                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '20px' }}>
                                        <h4 style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-light)', textTransform: 'uppercase', marginBottom: '10px' }}>
                                            {lang === 'hi' ? 'संलग्न दस्तावेज (डाउनलोड)' : 'Attached Documents (Download)'}
                                        </h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                            <div onClick={handleDownloadPDF} style={{
                                                border: '1px solid var(--border-color)',
                                                borderRadius: 'var(--radius-md)',
                                                padding: '12px 15px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                background: 'var(--background)',
                                                transition: 'all var(--transition-fast)'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
                                                <i className="fa-regular fa-file-pdf" style={{ fontSize: '1.8rem', color: '#EF4444' }}></i>
                                                <div>
                                                    <p style={{ fontSize: '0.82rem', fontWeight: 'bold', color: 'var(--text-dark)', wordBreak: 'break-all' }}>
                                                        {selectedNotice.title.replace(/[^a-zA-Z0-9\u0900-\u097F\s]/g, '').trim().replace(/\s+/g, '_')}.pdf
                                                    </p>
                                                    <p style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>{lang === 'hi' ? 'आधिकारिक पीडीएफ' : 'Official PDF'}</p>
                                                </div>
                                            </div>
                                            <div onClick={handleDownloadWord} style={{
                                                border: '1px solid var(--border-color)',
                                                borderRadius: 'var(--radius-md)',
                                                padding: '12px 15px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                background: 'var(--background)',
                                                transition: 'all var(--transition-fast)'
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
                                                <i className="fa-regular fa-file-word" style={{ fontSize: '1.8rem', color: '#2B579A' }}></i>
                                                <div>
                                                    <p style={{ fontSize: '0.82rem', fontWeight: 'bold', color: 'var(--text-dark)', wordBreak: 'break-all' }}>
                                                        {selectedNotice.title.replace(/[^a-zA-Z0-9\u0900-\u097F\s]/g, '').trim().replace(/\s+/g, '_')}_Format.doc
                                                    </p>
                                                    <p style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>{lang === 'hi' ? 'वर्ड डॉक्यूमेंट' : 'Word Document'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p style={{ textAlign: 'center', color: 'var(--text-light)', paddingTop: '50px' }}>
                                    {lang === 'hi' ? 'कोई सर्कुलर उपलब्ध नहीं है।' : 'No circulars available.'}
                                </p>
                            )}
                        </div>

                        {/* List notices */}
                        <div className="dashboard-card" style={{ padding: '20px' }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '15px' }}>
                                {lang === 'hi' ? 'नवीनतम सूचनाएं' : 'Active Notifications'}
                            </h4>
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder={lang === 'hi' ? 'खोजें...' : 'Search circulars...'}
                                style={{ marginBottom: '15px', padding: '8px 10px', fontSize: '0.85rem' }}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '450px', overflowY: 'auto' }}>
                                {filteredNotices.map(n => (
                                    <div 
                                        key={n.id}
                                        onClick={() => setSelectedNotice(n)}
                                        style={{
                                            padding: '12px',
                                            border: '1px solid',
                                            borderColor: selectedNotice?.id === n.id ? 'var(--primary-light)' : 'var(--border-color)',
                                            borderRadius: 'var(--radius-md)',
                                            background: selectedNotice?.id === n.id ? '#F0F7FF' : 'var(--surface)',
                                            cursor: 'pointer',
                                            transition: 'all var(--transition-fast)'
                                        }}
                                    >
                                        <h5 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '5px', lineHeight: 1.3 }}>{n.title}</h5>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-light)' }}>
                                            <span>{n.date}</span>
                                            <span style={{ background: '#EAF3FC', color: 'var(--primary-light)', padding: '1px 5px', borderRadius: '3px', fontWeight: 'bold' }}>{n.category}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* PANEL 2: Create Notice Form (ADMIN LOGGED-IN ONLY) */}
                {activeTab === 'create' && isAdmin && (
                    <div className="dashboard-card">
                        <h3 style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', borderBottom: '2px solid var(--accent)', paddingBottom: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fa-solid fa-circle-plus" style={{ color: 'var(--primary-light)' }}></i>
                            <span>{lang === 'hi' ? 'राजभाषा परिपत्र / सूचना जारी करें' : 'Publish Rajbhasha Circular Notice'}</span>
                        </h3>
                        <form onSubmit={editingNoticeId ? handleUpdateNotice : handlePublishNotice} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '6px' }}>
                                    {lang === 'hi' ? 'सर्कुलर का शीर्षक / बैठक का नाम *' : 'Circular Title / Meeting Subject *'}
                                </label>
                                <input 
                                    type="text" 
                                    required 
                                    value={noticeTitle}
                                    onChange={e => setNoticeTitle(e.target.value)}
                                    placeholder={lang === 'hi' ? 'जैसे: छमाही प्रगति रिपोर्ट जमा करने हेतु' : 'e.g., Half-yearly Progress Report submission'}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '6px' }}>
                                    {lang === 'hi' ? 'दिनांक *' : 'Date *'}
                                </label>
                                <input 
                                    type="date" 
                                    required 
                                    value={noticeDate}
                                    onChange={e => setNoticeDate(e.target.value)}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '6px' }}>
                                    {lang === 'hi' ? 'सूचना की श्रेणी *' : 'Notice Category *'}
                                </label>
                                <select 
                                    value={noticeCategory}
                                    onChange={e => setNoticeCategory(e.target.value)}
                                >
                                    <option value="परिपत्र">{lang === 'hi' ? 'परिपत्र (Circular)' : 'Circular'}</option>
                                    <option value="कार्यशाला">{lang === 'hi' ? 'कार्यशाला (Workshop)' : 'Workshop'}</option>
                                    <option value="पुरस्कार">{lang === 'hi' ? 'प्रतियोगिता/पुरस्कार (Contests)' : 'Awards & Contests'}</option>
                                    <option value="सामान्य">{lang === 'hi' ? 'सामान्य सूचना (General)' : 'General Info'}</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '6px' }}>
                                    {lang === 'hi' ? 'नोटिस का विवरण (Description) *' : 'Notice Description *'}
                                </label>
                                <textarea 
                                    required 
                                    value={noticeDesc}
                                    onChange={e => setNoticeDesc(e.target.value)}
                                    style={{ height: '140px' }}
                                    placeholder={lang === 'hi' ? 'सर्कुलर का पूरा विवरण यहाँ लिखें...' : 'Write full details of the notice...'}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '10px' }}>
                                <button type="button" className="btn-secondary" onClick={handleSaveDraft} style={{ background: '#E2E8F0', borderColor: '#E2E8F0', color: 'var(--text-dark)' }}>
                                    <i className="fa-regular fa-bookmark"></i>
                                    <span>{lang === 'hi' ? 'ड्राफ्ट में सहेजें' : 'Save as Draft'}</span>
                                </button>
                                <button type="submit" className="btn-primary">
                                    <i className="fa-solid fa-cloud-arrow-up"></i>
                                    <span>{lang === 'hi' ? 'सर्कुलर लाइव प्रकाशित करें' : 'Publish Live to Portal'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* PANEL 3: Drafts list (ADMIN LOGGED-IN ONLY) */}
                {activeTab === 'drafts' && isAdmin && (
                    <div className="dashboard-card">
                        <h3 style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', borderBottom: '2px solid var(--accent)', paddingBottom: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fa-regular fa-bookmark" style={{ color: 'var(--primary-light)' }}></i>
                            <span>{lang === 'hi' ? 'मेरे ड्राफ्ट नोटिस सूची' : 'My Notice Drafts'}</span>
                        </h3>
                        {drafts.length === 0 ? (
                            <p style={{ textAlign: 'center', padding: '30px', color: 'var(--text-light)' }}>
                                {lang === 'hi' ? 'कोई ड्राफ्ट उपलब्ध नहीं है।' : 'No draft notices available.'}
                            </p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--primary)', fontWeight: 'bold' }}>
                                        <th style={{ padding: '12px 10px', textAlign: 'left' }}>{lang === 'hi' ? 'शीर्षक' : 'Title'}</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'left' }}>{lang === 'hi' ? 'दिनांक' : 'Date'}</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'left' }}>{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                                        <th style={{ padding: '12px 10px', textAlign: 'right' }}>{lang === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {drafts.map(d => (
                                        <tr key={d.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '12px 10px', fontWeight: 600 }}>{d.title}</td>
                                            <td style={{ padding: '12px 10px', color: 'var(--text-light)' }}>{formatDate(d.date)}</td>
                                            <td style={{ padding: '12px 10px' }}>
                                                <span style={{ background: '#FFF8EB', color: 'var(--accent)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 'bold' }}>{d.category}</span>
                                            </td>
                                            <td style={{ padding: '12px 10px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button onClick={() => handlePublishDraft(d.id)} className="btn-primary" style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--green-success)', borderColor: 'var(--green-success)' }}>
                                                    <i className="fa-solid fa-upload"></i> {lang === 'hi' ? 'प्रकाशित' : 'Publish'}
                                                </button>
                                                <button onClick={() => handleDeleteDraft(d.id)} className="btn-primary" style={{ padding: '4px 10px', fontSize: '0.75rem', background: '#EF4444', borderColor: '#EF4444' }}>
                                                    <i className="fa-regular fa-trash-can"></i> {lang === 'hi' ? 'हटाएं' : 'Delete'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* PANEL 4: Feedbacks Form (EMPLOYEE) or Feedbacks received list (ADMIN) */}
                {activeTab === 'feedback' && (
                    <div className="dashboard-card">
                        {!isAdmin ? (
                            /* User submit suggestion form */
                            <div>
                                <h3 style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', borderBottom: '2px solid var(--accent)', paddingBottom: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <i className="fa-regular fa-comment-dots" style={{ color: 'var(--primary-light)' }}></i>
                                    <span>{lang === 'hi' ? 'कर्मचारी राजभाषा सुझाव एवं प्रतिक्रिया' : 'Employee OL Suggestion / Feedback'}</span>
                                </h3>
                                <form onSubmit={handleFeedbackSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>{lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}</label>
                                        <input type="text" required value={fbName} onChange={e => setFbName(e.target.value)} placeholder={lang === 'hi' ? 'जैसे: डॉ. राजेश कुमार' : 'e.g. Dr. Rajesh Kumar'} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>{lang === 'hi' ? 'पदनाम / विभाग *' : 'Designation / Dept *'}</label>
                                        <input type="text" required value={fbDesignation} onChange={e => setFbDesignation(e.target.value)} placeholder={lang === 'hi' ? 'जैसे: वैज्ञानिक "डी", राडार प्रभाग' : 'e.g. Scientist D'} />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>{lang === 'hi' ? 'सुझाव का विषय *' : 'Suggestion Subject *'}</label>
                                        <input type="text" required value={fbSubject} onChange={e => setFbSubject(e.target.value)} placeholder={lang === 'hi' ? 'जैसे: ई-शब्दकोश में तकनीकी शब्द शामिल करने हेतु' : 'e.g. Inclusion of technical terms'} />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>{lang === 'hi' ? 'प्रतिक्रिया विवरण *' : 'Feedback Details *'}</label>
                                        <textarea required value={fbMessage} onChange={e => setFbMessage(e.target.value)} style={{ height: '120px' }} placeholder={lang === 'hi' ? 'अपना सुझाव यहाँ विस्तार से लिखें...' : 'Write your suggestion in detail...'} />
                                    </div>
                                    <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end' }}>
                                        <button type="submit" className="btn-primary">
                                            <i className="fa-solid fa-paper-plane"></i>
                                            <span>{lang === 'hi' ? 'सुझाव भेजें' : 'Submit Feedback'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        ) : (
                            /* Admin view feedbacks received */
                            <div>
                                <h3 style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', borderBottom: '2px solid var(--accent)', paddingBottom: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <i className="fa-regular fa-comments" style={{ color: 'var(--primary-light)' }}></i>
                                    <span>{lang === 'hi' ? 'प्राप्त कर्मचारी प्रतिक्रियाएं एवं सुझाव (प्रशासक दृश्य)' : 'Received Employee Feedbacks (Admin View)'}</span>
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {feedbacks.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: 'var(--text-light)' }}>
                                            {lang === 'hi' ? 'कोई प्रतिक्रियाएं प्राप्त नहीं हुई हैं।' : 'No feedbacks received.'}
                                        </p>
                                    ) : (
                                        feedbacks.map(f => (
                                            <div key={f.id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '15px', background: 'var(--background)' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                                                    <div>
                                                        <span style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '0.92rem' }}>{f.name}</span>
                                                        <span style={{ color: 'var(--text-light)', fontSize: '0.78rem', marginLeft: '6px' }}>({f.designation})</span>
                                                    </div>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 600 }}>{f.date}</span>
                                                </div>
                                                <h5 style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-dark)', marginBottom: '5px' }}>
                                                    {lang === 'hi' ? 'विषय:' : 'Subject:'} {f.subject}
                                                </h5>
                                                <p style={{ fontSize: '0.88rem', color: 'var(--text-dark)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{f.message}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* PANEL 5: Analytics Charts (PUBLIC) */}
                {activeTab === 'analytics' && (
                    <div className="dashboard-card">
                        <h3 style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem', borderBottom: '2px solid var(--accent)', paddingBottom: '8px', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fa-solid fa-chart-line" style={{ color: 'var(--primary-light)' }}></i>
                            <span>{lang === 'hi' ? 'सूचना विश्लेषण एवं सांख्यिकी' : 'Circulars Board Analytics & Reports'}</span>
                        </h3>
                        
                        {/* Statistics Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                            <div style={{ background: '#EAF3FC', border: '1px solid #BEE3F8', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                <i className="fa-solid fa-bullhorn" style={{ fontSize: '2rem', color: 'var(--primary-light)', marginBottom: '10px' }}></i>
                                <h5 style={{ fontSize: '0.8rem', color: '#2A4365', textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>{lang === 'hi' ? 'कुल सर्कुलर' : 'Total Notices'}</h5>
                                <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>{stats.total}</p>
                            </div>
                            <div style={{ background: '#EBF7EC', border: '1px solid #C6F6D5', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                <i className="fa-regular fa-circle-check" style={{ fontSize: '2rem', color: 'var(--green-success)', marginBottom: '10px' }}></i>
                                <h5 style={{ fontSize: '0.8rem', color: '#22543D', textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>{lang === 'hi' ? 'सक्रिय सर्कुलर' : 'Active Live'}</h5>
                                <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--green-success)' }}>{stats.total}</p>
                            </div>
                            <div style={{ background: '#FFF8EB', border: '1px solid #FEEBC8', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                <i className="fa-regular fa-clipboard" style={{ fontSize: '2rem', color: 'var(--accent)', marginBottom: '10px' }}></i>
                                <h5 style={{ fontSize: '0.8rem', color: '#744210', textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>{lang === 'hi' ? 'ड्राफ्ट नोटिस' : 'Drafts Saved'}</h5>
                                <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--accent)' }}>{drafts.length}</p>
                            </div>
                            <div style={{ background: '#FFF5F5', border: '1px solid #FED7D7', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                <i className="fa-regular fa-comments" style={{ fontSize: '2rem', color: '#E53E3E', marginBottom: '10px' }}></i>
                                <h5 style={{ fontSize: '0.8rem', color: '#742A2A', textTransform: 'uppercase', fontWeight: 800, marginBottom: '5px' }}>{lang === 'hi' ? 'कर्मचारी प्रतिक्रियाएं' : 'Total Feedbacks'}</h5>
                                <p style={{ fontSize: '2rem', fontWeight: 900, color: '#E53E3E' }}>{feedbacks.length}</p>
                            </div>
                        </div>

                        {/* Visual Breakdown bar charts */}
                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '15px' }}>
                                {lang === 'hi' ? 'श्रेणीवार सर्कुलर वितरण' : 'Category-wise Notice Distribution'}
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {Object.keys(stats.categoriesCount).map((cat, i) => {
                                    const count = stats.categoriesCount[cat as keyof typeof stats.categoriesCount];
                                    const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                                    const displayNames = {
                                        'परिपत्र': { hi: 'परिपत्र (Circulars)', en: 'Circulars' },
                                        'कार्यशाला': { hi: 'कार्यशाला (Workshops)', en: 'Workshops' },
                                        'पुरस्कार': { hi: 'पुरस्कार / प्रतियोगिता (Awards)', en: 'Awards & Contests' },
                                        'सामान्य': { hi: 'सामान्य सूचना (General)', en: 'General Notices' }
                                    };
                                    const displayName = lang === 'en' ? displayNames[cat as keyof typeof displayNames].en : displayNames[cat as keyof typeof displayNames].hi;
                                    return (
                                        <div key={i}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 'bold', marginBottom: '4px' }}>
                                                <span>{displayName}</span>
                                                <span>{count} ({pct}%)</span>
                                            </div>
                                            <div style={{ background: 'var(--border-color)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                                                <div style={{ background: 'var(--primary-light)', width: `${pct}%`, height: '100%', borderRadius: '6px' }}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
