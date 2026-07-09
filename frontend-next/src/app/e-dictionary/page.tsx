'use client';

import React, { useState, useEffect, useCallback } from 'react';

// ──────────────────────────────────────────────────────────────────────────────
// Official Defence / DRDO / Government of India Glossary
// Source: Rajbhasha Vibhag, MHA + DRDO official terminology
// ──────────────────────────────────────────────────────────────────────────────
interface GlossaryEntry {
    english: string;
    hindi: string;
    pronunciation: string;
    category: string;
    meaning: string;       // Hindi meaning/description
    partOfSpeech?: string;
    example?: string;      // Example sentence in Hindi
}

const OFFICIAL_GLOSSARY: GlossaryEntry[] = [
    // ── Administrative ──
    { english: 'Action', hindi: 'कार्रवाई', pronunciation: 'Kaarvaayi', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी कार्य को पूरा करने के लिए उठाया गया कदम या प्रक्रिया।', example: 'इस मामले में तत्काल कार्रवाई की आवश्यकता है।' },
    { english: 'Approval', hindi: 'अनुमोदन', pronunciation: 'Anumodan', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी प्रस्ताव या कार्य के लिए उच्च अधिकारी की स्वीकृति।', example: 'परियोजना को निदेशक का अनुमोदन प्राप्त हो गया है।' },
    { english: 'Allocation', hindi: 'आवंटन', pronunciation: 'Aavantan', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'किसी विशेष कार्य या विभाग के लिए धन या संसाधन का निर्धारण।', example: 'इस वर्ष बजट आवंटन में 15% की वृद्धि हुई है।' },
    { english: 'Amendment', hindi: 'संशोधन', pronunciation: 'Sanshodhan', category: 'विधिक', partOfSpeech: 'संज्ञा', meaning: 'किसी दस्तावेज, नियम या कानून में किया गया परिवर्तन या सुधार।', example: 'इस नियम में आवश्यक संशोधन किया गया।' },
    { english: 'Authentication', hindi: 'प्रमाणीकरण', pronunciation: 'Pramaanikaran', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'किसी दस्तावेज या व्यक्ति की पहचान की आधिकारिक पुष्टि।', example: 'डिजिटल प्रमाणीकरण से दस्तावेज़ सुरक्षित होता है।' },
    { english: 'Authority', hindi: 'प्राधिकारी / प्राधिकरण', pronunciation: 'Praadhikaari', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी विशेष कार्य के लिए दी गई शक्ति या अधिकार; या वह निकाय जिसे यह शक्ति प्राप्त हो।', example: 'सक्षम प्राधिकारी की अनुमति आवश्यक है।' },
    { english: 'Budget', hindi: 'बजट / आय-व्यय विवरण', pronunciation: 'Bajat', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'किसी संस्था या सरकार के वार्षिक आय एवं व्यय का अनुमानित लेखा।', example: 'वार्षिक बजट प्रस्तुत किया जाएगा।' },
    { english: 'Circular', hindi: 'परिपत्र', pronunciation: 'Paripatra', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी विभाग द्वारा अपने सभी अधीनस्थ कार्यालयों को भेजा गया आधिकारिक पत्र।', example: 'राजभाषा परिपत्र सभी विभागों को भेजा गया।' },
    { english: 'Classified', hindi: 'वर्गीकृत / गोपनीय', pronunciation: 'Vargikrit', category: 'सुरक्षा', partOfSpeech: 'विशेषण', meaning: 'वह जानकारी जो सुरक्षा दृष्टि से प्रतिबंधित और केवल अधिकृत व्यक्तियों के लिए उपलब्ध हो।', example: 'यह वर्गीकृत दस्तावेज है, इसे बाहर न करें।' },
    { english: 'Compliance', hindi: 'अनुपालन', pronunciation: 'Anupaalan', category: 'विनियामक', partOfSpeech: 'संज्ञा', meaning: 'किसी नियम, आदेश या निर्देश का पालन करना।', example: 'राजभाषा अनुपालन रिपोर्ट प्रस्तुत की जाए।' },
    { english: 'Competent Authority', hindi: 'सक्षम प्राधिकारी', pronunciation: 'Saksham Praadhikaari', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'वह अधिकारी जिसे किसी निर्णय लेने का पूर्ण अधिकार प्राप्त हो।', example: 'सक्षम प्राधिकारी ने प्रस्ताव अनुमोदित किया।' },
    { english: 'Confidential', hindi: 'गोपनीय', pronunciation: 'Gopaniya', category: 'सुरक्षा', partOfSpeech: 'विशेषण', meaning: 'वह सूचना जो गुप्त रखी जानी चाहिए और केवल सीमित व्यक्तियों को दी जाए।', example: 'यह पत्र गोपनीय श्रेणी में आता है।' },
    { english: 'Correspondence', hindi: 'पत्राचार', pronunciation: 'Patrachaar', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'दो पक्षों के बीच पत्रों या संदेशों के माध्यम से आदान-प्रदान।', example: 'हिंदी में पत्राचार राजभाषा नीति के अनुरूप है।' },
    { english: 'Delegation', hindi: 'प्रतिनिधिमंडल / प्रत्यायोजन', pronunciation: 'Pratinidhi Mandal', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी अधिकार या कार्य को किसी अन्य व्यक्ति या समूह को सौंपने की प्रक्रिया।', example: 'वित्तीय शक्तियों का प्रत्यायोजन किया गया।' },
    { english: 'Department', hindi: 'विभाग', pronunciation: 'Vibhag', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी संगठन की एक इकाई जो विशेष कार्यों को संपन्न करती है।', example: 'राजभाषा विभाग हिंदी प्रसार में कार्यरत है।' },
    { english: 'Designation', hindi: 'पदनाम', pronunciation: 'Padnaam', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी कर्मचारी के पद का आधिकारिक नाम।', example: 'उनका पदनाम वरिष्ठ वैज्ञानिक है।' },
    { english: 'Disbursement', hindi: 'संवितरण', pronunciation: 'Sanvitaran', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'धन का भुगतान या वितरण करना।', example: 'वेतन संवितरण समय पर किया जाता है।' },
    { english: 'Directive', hindi: 'निदेश / आदेश', pronunciation: 'Nidesh', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'उच्च अधिकारी द्वारा दिया गया आधिकारिक आदेश जिसका पालन अनिवार्य हो।', example: 'मंत्रालय का निदेश सभी विभागों को प्राप्त हुआ।' },
    { english: 'Draft', hindi: 'प्रारूप / मसौदा', pronunciation: 'Praaroop', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी दस्तावेज का प्रारंभिक रूप जो अंतिम रूप देने से पहले तैयार किया जाता है।', example: 'इस पत्र का प्रारूप अनुमोदन हेतु प्रस्तुत है।' },
    { english: 'Endorsement', hindi: 'अनुमोदन / पृष्ठांकन', pronunciation: 'Prishthaankan', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी दस्तावेज पर अपनी स्वीकृति या टिप्पणी लिखना।', example: 'चेक का पृष्ठांकन कीजिए।' },
    { english: 'Establishment', hindi: 'स्थापना / प्रतिष्ठान', pronunciation: 'Sthaapna', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'कोई संस्था, संगठन या उसके कर्मचारियों से संबंधित मामले।', example: 'स्थापना अनुभाग में जाकर आवेदन जमा करें।' },
    { english: 'Evaluation', hindi: 'मूल्यांकन', pronunciation: 'Moolyaankan', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'किसी कार्य, परियोजना या व्यक्ति की गुणवत्ता का आकलन।', example: 'प्रदर्शन मूल्यांकन वार्षिक आधार पर होता है।' },
    { english: 'Expenditure', hindi: 'व्यय / खर्च', pronunciation: 'Vyay', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'किसी कार्य के लिए की गई धन की निकासी।', example: 'इस वर्ष पूंजीगत व्यय में वृद्धि हुई।' },
    { english: 'File', hindi: 'फाइल / नस्ती', pronunciation: 'Nastee', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'कागजात का वह समूह जो किसी विशेष विषय से संबंधित हो।', example: 'इस विषय की नस्ती प्रस्तुत करें।' },
    { english: 'Gazette', hindi: 'राजपत्र', pronunciation: 'Raajpatra', category: 'विधिक', partOfSpeech: 'संज्ञा', meaning: 'भारत सरकार का आधिकारिक प्रकाशन जिसमें कानून, नियम आदि प्रकाशित होते हैं।', example: 'यह अधिसूचना राजपत्र में प्रकाशित की जाएगी।' },
    { english: 'Grant', hindi: 'अनुदान', pronunciation: 'Anudan', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'सरकार द्वारा किसी व्यक्ति, संस्था को दी जाने वाली आर्थिक सहायता।', example: 'अनुसंधान अनुदान स्वीकृत किया गया।' },
    { english: 'Guidelines', hindi: 'दिशा-निर्देश', pronunciation: 'Disha Nirdesh', category: 'विनियामक', partOfSpeech: 'संज्ञा', meaning: 'कार्य को उचित ढंग से करने के लिए दिए गए निर्देश।', example: 'राजभाषा दिशा-निर्देशों का पालन करें।' },
    { english: 'Headquarters', hindi: 'मुख्यालय', pronunciation: 'Mukhyaalay', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी संगठन का प्रमुख कार्यालय जहाँ से समूचा संगठन नियंत्रित होता है।', example: 'DRDO का मुख्यालय नई दिल्ली में है।' },
    { english: 'Implementation', hindi: 'कार्यान्वयन', pronunciation: 'Kaaryaanyan', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी योजना, नीति या निर्णय को क्रियान्वित करने की प्रक्रिया।', example: 'राजभाषा नीति का कार्यान्वयन सुनिश्चित करें।' },
    { english: 'Inspection', hindi: 'निरीक्षण', pronunciation: 'Nirikshan', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी स्थान, कार्य या दस्तावेज की जाँच।', example: 'वार्षिक निरीक्षण जनवरी माह में होगा।' },
    { english: 'Memorandum', hindi: 'ज्ञापन', pronunciation: 'Gyaapan', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'आंतरिक उपयोग के लिए लिखित संदेश या सूचना।', example: 'ज्ञापन द्वारा सूचित किया जाता है।' },
    { english: 'Notification', hindi: 'अधिसूचना', pronunciation: 'Adhisoochna', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'आधिकारिक तौर पर जारी की गई सूचना।', example: 'नई भर्ती हेतु अधिसूचना जारी की गई।' },
    { english: 'Order', hindi: 'आदेश', pronunciation: 'Aadesh', category: 'विधिक', partOfSpeech: 'संज्ञा', meaning: 'उच्च प्राधिकारी द्वारा जारी निर्देश जिसका पालन अनिवार्य हो।', example: 'स्थानांतरण आदेश जारी किया गया।' },
    { english: 'Procurement', hindi: 'खरीद / उपापन', pronunciation: 'Khareed', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'आवश्यक वस्तुओं या सेवाओं को क्रय करने की प्रक्रिया।', example: 'रक्षा उपकरणों की खरीद प्रक्रिया जटिल है।' },
    { english: 'Proposal', hindi: 'प्रस्ताव', pronunciation: 'Prastaav', category: 'प्रशासनिक', partOfSpeech: 'संज्ञा', meaning: 'किसी कार्य या योजना को प्रारंभ करने के लिए प्रस्तुत किया गया सुझाव।', example: 'यह प्रस्ताव अनुमोदन के लिए भेजा गया है।' },
    { english: 'Regulation', hindi: 'विनियम', pronunciation: 'Viniyam', category: 'विधिक', partOfSpeech: 'संज्ञा', meaning: 'किसी संगठन या सरकार द्वारा बनाए गए नियम।', example: 'रक्षा विनियमों का पालन अनिवार्य है।' },
    { english: 'Sanction', hindi: 'स्वीकृति / मंजूरी', pronunciation: 'Sweekriti', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'किसी कार्य या व्यय के लिए आधिकारिक अनुमति।', example: 'व्यय स्वीकृति की प्रतीक्षा है।' },
    { english: 'Verification', hindi: 'सत्यापन', pronunciation: 'Satyapan', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'किसी तथ्य, दस्तावेज या व्यक्ति की सत्यता की जाँच।', example: 'पृष्ठभूमि सत्यापन अनिवार्य है।' },

    // ── Defence / Military ──
    { english: 'Acquisition', hindi: 'अधिग्रहण', pronunciation: 'Adhigrahan', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'रक्षा उपकरणों या प्रणालियों को आधिकारिक रूप से प्राप्त करने की प्रक्रिया।', example: 'रक्षा अधिग्रहण परिषद ने स्वीकृति दी।' },
    { english: 'Armament', hindi: 'शस्त्रागार / अस्त्र-शस्त्र', pronunciation: 'Shastraagaar', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'युद्ध में प्रयुक्त हथियारों का समूह।', example: 'आधुनिक शस्त्रागार से सेना सुसज्जित है।' },
    { english: 'Ballistic', hindi: 'बैलिस्टिक / प्रक्षेपास्त्र संबंधी', pronunciation: 'Prakshepaastera', category: 'रक्षा', partOfSpeech: 'विशेषण', meaning: 'प्रक्षेपित वस्तुओं की गति एवं प्रक्षेप-पथ से संबंधित।', example: 'बैलिस्टिक मिसाइल परीक्षण सफल रहा।' },
    { english: 'Combat', hindi: 'युद्ध / लड़ाई', pronunciation: 'Yuddh', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'दो पक्षों के बीच सशस्त्र संघर्ष।', example: 'युद्ध प्रशिक्षण में सुधार किया जा रहा है।' },
    { english: 'Classified Information', hindi: 'वर्गीकृत सूचना', pronunciation: 'Vargikrit Soochna', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'राष्ट्रीय सुरक्षा की दृष्टि से संवेदनशील जानकारी जिसे गोपनीय रखा जाता है।', example: 'वर्गीकृत सूचना का प्रकटीकरण वर्जित है।' },
    { english: 'Deployment', hindi: 'तैनाती', pronunciation: 'Tainaati', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'सैनिकों या उपकरणों को निर्धारित स्थान पर नियुक्त करना।', example: 'सीमा पर अतिरिक्त बलों की तैनाती की गई।' },
    { english: 'Deterrence', hindi: 'निवारण / प्रतिरोध', pronunciation: 'Nivaaran', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'शत्रु को आक्रमण से रोकने की क्षमता या नीति।', example: 'परमाणु निवारण नीति राष्ट्र की सुरक्षा करती है।' },
    { english: 'Electronic Warfare', hindi: 'इलेक्ट्रॉनिक युद्ध', pronunciation: 'Ilektronik Yuddh', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'शत्रु की इलेक्ट्रॉनिक प्रणालियों को बाधित करने की सैन्य कार्यवाही।', example: 'इलेक्ट्रॉनिक युद्ध में DRDO अग्रणी है।' },
    { english: 'Encryption', hindi: 'कूटलेखन / एन्क्रिप्शन', pronunciation: 'Kootlekhan', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'सूचना को कूट भाषा में परिवर्तित करना जिसे केवल अधिकृत व्यक्ति पढ़ सके।', example: 'सभी संदेश कूटलेखन के बाद भेजे जाते हैं।' },
    { english: 'Espionage', hindi: 'जासूसी / गुप्तचरी', pronunciation: 'Jasoosi', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'किसी राष्ट्र या संगठन की गुप्त सूचनाएँ प्राप्त करने की अवैध गतिविधि।', example: 'जासूसी राष्ट्र विरोधी अपराध है।' },
    { english: 'Guided Missile', hindi: 'निर्देशित प्रक्षेपास्त्र', pronunciation: 'Nirdeshit Prakshepaastera', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'वह मिसाइल जिसे उड़ान के दौरान दिशा-निर्देशित किया जा सके।', example: 'DRDO ने नई निर्देशित प्रक्षेपास्त्र प्रणाली विकसित की।' },
    { english: 'Intelligence', hindi: 'आसूचना / खुफिया', pronunciation: 'Aasoochna', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'शत्रु की गतिविधियों के बारे में एकत्र की गई जानकारी।', example: 'सैन्य आसूचना सटीक होनी चाहिए।' },
    { english: 'Laser', hindi: 'लेजर / प्रकाश प्रवर्धन', pronunciation: 'Lejar', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'प्रकाश की एकसूत्रीय केंद्रित किरण, जो रक्षा प्रणालियों में उपयोग होती है।', example: 'लेजर निर्देशित बम अत्यंत सटीक होते हैं।' },
    { english: 'Missile', hindi: 'प्रक्षेपास्त्र / मिसाइल', pronunciation: 'Prakshepaastera', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'स्वचालित रूप से लक्ष्य की ओर जाने वाला हथियार।', example: 'पृथ्वी प्रक्षेपास्त्र भारत की शान है।' },
    { english: 'Navigation', hindi: 'नौवहन / दिशा-निर्देशन', pronunciation: 'Navahan', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'किसी वाहन या पोत को सही मार्ग पर चलाने की कला।', example: 'GPS नौवहन प्रणाली अत्यंत उपयोगी है।' },
    { english: 'Radar', hindi: 'राडार / रेडियो तरंग पहचान', pronunciation: 'Raadaar', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'रेडियो तरंगों द्वारा वस्तुओं की स्थिति, दूरी एवं गति का पता लगाने वाली प्रणाली।', example: 'राडार प्रणाली से आकाश में शत्रु विमान का पता चला।' },
    { english: 'Reconnaissance', hindi: 'टोही / जासूसी अभियान', pronunciation: 'Tohi', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'शत्रु या किसी क्षेत्र के बारे में जानकारी एकत्र करने का सैन्य अभियान।', example: 'टोही उड़ान से सीमा की स्थिति स्पष्ट हुई।' },
    { english: 'Satellite', hindi: 'उपग्रह', pronunciation: 'Upagrah', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'पृथ्वी की कक्षा में परिक्रमा करने वाला कृत्रिम यंत्र।', example: 'DRDO का नया उपग्रह सफलतापूर्वक प्रक्षेपित हुआ।' },
    { english: 'Sonar', hindi: 'ध्वनि तरंग नौपरिवहन यंत्र (सोनार)', pronunciation: 'Sonar', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'ध्वनि तरंगों द्वारा पानी के नीचे वस्तुओं का पता लगाने की प्रणाली।', example: 'पनडुब्बी में सोनार प्रणाली लगाई गई है।' },
    { english: 'Stealth', hindi: 'छद्मावरण / चुपके से', pronunciation: 'Chhadmaavaran', category: 'रक्षा', partOfSpeech: 'संज्ञा/विशेषण', meaning: 'शत्रु के राडार या सेंसर से छुपने की तकनीक।', example: 'छद्मावरण विमान राडार पर नहीं दिखता।' },
    { english: 'Surveillance', hindi: 'निगरानी', pronunciation: 'Nigaani', category: 'सुरक्षा', partOfSpeech: 'संज्ञा', meaning: 'किसी व्यक्ति, स्थान या गतिविधि पर सतत नजर रखना।', example: 'सीमा पर 24 घंटे निगरानी रखी जाती है।' },
    { english: 'Torpedo', hindi: 'जलीय प्रक्षेपास्त्र (टारपीडो)', pronunciation: 'Torpedo', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'पानी के नीचे चलने वाला स्वचालित हथियार।', example: 'पनडुब्बी ने टारपीडो दागा।' },
    { english: 'Unmanned Aerial Vehicle', hindi: 'मानव रहित हवाई वाहन (ड्रोन)', pronunciation: 'Manav Rahit Havaai Vaahan', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'बिना पायलट के उड़ने वाला विमान जिसे दूर से नियंत्रित किया जाता है।', example: 'DRDO ने नए मानव रहित हवाई वाहन का परीक्षण किया।' },
    { english: 'Warhead', hindi: 'युद्धाग्र', pronunciation: 'Yuddhaagra', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'मिसाइल या रॉकेट का वह अग्र भाग जिसमें विस्फोटक भरा होता है।', example: 'युद्धाग्र में परमाणु सामग्री भरी थी।' },

    // ── Science & Technology ──
    { english: 'Alloy', hindi: 'मिश्र धातु', pronunciation: 'Mishra Dhatu', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'दो या अधिक धातुओं को मिलाकर बनाई गई नई धातु।', example: 'स्टील लोहे और कार्बन का मिश्र धातु है।' },
    { english: 'Calibration', hindi: 'अंशांकन', pronunciation: 'Anshankana', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'यंत्रों को मानक माप के अनुसार समायोजित करने की प्रक्रिया।', example: 'राडार का अंशांकन प्रतिदिन किया जाता है।' },
    { english: 'Combustion', hindi: 'दहन', pronunciation: 'Dahan', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'किसी पदार्थ का ऑक्सीजन के साथ मिलकर जलना।', example: 'रॉकेट इंजन में दहन प्रक्रिया होती है।' },
    { english: 'Composite', hindi: 'मिश्रित / संयुक्त पदार्थ', pronunciation: 'Sanyukt Padartha', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'दो या अधिक पदार्थों से बना हल्का और मजबूत पदार्थ।', example: 'कार्बन फाइबर मिश्रित पदार्थ हवाई जहाज में उपयोग होता है।' },
    { english: 'Detonator', hindi: 'विस्फोटक यंत्र / डेटोनेटर', pronunciation: 'Visphot Yantra', category: 'रक्षा', partOfSpeech: 'संज्ञा', meaning: 'विस्फोट प्रारंभ करने वाला यंत्र।', example: 'विस्फोटक यंत्र को सुरक्षित रखा जाए।' },
    { english: 'Frequency', hindi: 'आवृत्ति', pronunciation: 'Aavritti', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'एक सेकंड में होने वाले कंपनों की संख्या।', example: 'राडार की आवृत्ति समायोजित करें।' },
    { english: 'Infrared', hindi: 'अवरक्त', pronunciation: 'Avrakta', category: 'विज्ञान', partOfSpeech: 'संज्ञा/विशेषण', meaning: 'दृश्य प्रकाश से अधिक तरंग दैर्ध्य वाला विकिरण।', example: 'अवरक्त सेंसर रात में भी काम करता है।' },
    { english: 'Payload', hindi: 'पेलोड / वहनीय भार', pronunciation: 'Vahaniya Bhaar', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'वाहन या मिसाइल द्वारा ढोया जाने वाला उपयोगी भार।', example: 'इस रॉकेट का पेलोड 1000 किग्रा है।' },
    { english: 'Propellant', hindi: 'प्रणोदक', pronunciation: 'Pranodak', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'रॉकेट या मिसाइल को गति देने वाला ईंधन।', example: 'DRDO ने नया ठोस प्रणोदक विकसित किया।' },
    { english: 'Prototype', hindi: 'प्रतिरूप / प्रोटोटाइप', pronunciation: 'Pratiroop', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'किसी नए उत्पाद का पहला परीक्षण संस्करण।', example: 'टैंक का प्रतिरूप सफलतापूर्वक परीक्षित हुआ।' },
    { english: 'Research', hindi: 'अनुसंधान / शोध', pronunciation: 'Anusandhaan', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'नई जानकारी प्राप्त करने के लिए व्यवस्थित अध्ययन।', example: 'DRDO रक्षा अनुसंधान में अग्रणी है।' },
    { english: 'Spectrum', hindi: 'स्पेक्ट्रम / वर्णक्रम', pronunciation: 'Varnakrama', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'विद्युत चुंबकीय तरंगों की पूरी श्रृंखला।', example: 'रेडियो स्पेक्ट्रम का उपयोग संचार में होता है।' },
    { english: 'Telemetry', hindi: 'दूरमिति / टेलीमेट्री', pronunciation: 'Dooramiti', category: 'तकनीकी', partOfSpeech: 'संज्ञा', meaning: 'दूरस्थ यंत्रों से डेटा स्वतः प्रसारित करने की प्रणाली।', example: 'मिसाइल परीक्षण में दूरमिति डेटा एकत्र किया गया।' },
    { english: 'Thrust', hindi: 'प्रणोद / धक्का', pronunciation: 'Pranod', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'रॉकेट इंजन द्वारा उत्पन्न आगे की दिशा में बल।', example: 'इस इंजन का प्रणोद 50 किलो न्यूटन है।' },
    { english: 'Trajectory', hindi: 'प्रक्षेप-पथ', pronunciation: 'Prakshepa-patha', category: 'विज्ञान', partOfSpeech: 'संज्ञा', meaning: 'किसी प्रक्षेपित वस्तु का उड़ान-मार्ग।', example: 'मिसाइल का प्रक्षेप-पथ गणना से निर्धारित होता है।' },

    // ── Human Resources ──
    { english: 'Appointment', hindi: 'नियुक्ति', pronunciation: 'Niyukti', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'किसी पद पर किसी व्यक्ति को नियुक्त करने का आदेश।', example: 'नई नियुक्ति का आदेश जारी किया गया।' },
    { english: 'Cadre', hindi: 'संवर्ग', pronunciation: 'Sanvarg', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'एक विशेष श्रेणी के सरकारी कर्मचारियों का समूह।', example: 'वैज्ञानिक संवर्ग में नई भर्ती होगी।' },
    { english: 'Deputation', hindi: 'प्रतिनियुक्ति', pronunciation: 'Pratiniyukti', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'किसी कर्मचारी को उनके मूल संगठन से अस्थायी रूप से किसी अन्य स्थान पर कार्य के लिए भेजना।', example: 'वह प्रतिनियुक्ति पर DRDO में कार्यरत हैं।' },
    { english: 'Increment', hindi: 'वेतनवृद्धि', pronunciation: 'Vetanvriddhi', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'वेतन में नियमित रूप से की जाने वाली वृद्धि।', example: 'वार्षिक वेतनवृद्धि जुलाई माह में होती है।' },
    { english: 'Leave', hindi: 'अवकाश / छुट्टी', pronunciation: 'Avkaash', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'कर्मचारी को कार्य से निर्धारित समय के लिए दी जाने वाली छुट्टी।', example: 'अर्जित अवकाश हेतु आवेदन करें।' },
    { english: 'Pension', hindi: 'पेंशन / सेवानिवृत्ति वेतन', pronunciation: 'Pension', category: 'वित्तीय', partOfSpeech: 'संज्ञा', meaning: 'सेवानिवृत्ति के बाद नियमित रूप से प्राप्त होने वाली राशि।', example: 'पेंशन नियमानुसार दी जाती है।' },
    { english: 'Promotion', hindi: 'पदोन्नति', pronunciation: 'Padonnati', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'किसी कर्मचारी को उच्च पद पर नियुक्त करना।', example: 'उत्कृष्ट कार्य के लिए पदोन्नति प्रदान की गई।' },
    { english: 'Recruitment', hindi: 'भर्ती', pronunciation: 'Bharti', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'नए कर्मचारियों को नियुक्त करने की प्रक्रिया।', example: 'DRDO में वैज्ञानिकों की भर्ती की जाती है।' },
    { english: 'Retirement', hindi: 'सेवानिवृत्ति', pronunciation: 'Sevaanivritti', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'नियत आयु पूर्ण होने पर सरकारी सेवा से मुक्त होना।', example: 'उनकी सेवानिवृत्ति 31 मार्च को है।' },
    { english: 'Service', hindi: 'सेवा', pronunciation: 'Seva', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'सरकार या संस्था के लिए किया गया कार्य।', example: 'उन्होंने 30 वर्ष की सेवा पूर्ण की।' },
    { english: 'Transfer', hindi: 'स्थानांतरण', pronunciation: 'Sthaanantaran', category: 'मानव संसाधन', partOfSpeech: 'संज्ञा', meaning: 'किसी कर्मचारी को एक स्थान से दूसरे स्थान पर भेजना।', example: 'स्थानांतरण आदेश प्राप्त हुआ।' },

    // ── Rajbhasha specific ──
    { english: 'Annual Programme', hindi: 'वार्षिक कार्यक्रम', pronunciation: 'Vaarshik Kaaryakram', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'हिंदी प्रयोग बढ़ाने के लिए वर्ष भर चलाया जाने वाला कार्यक्रम।', example: 'वार्षिक कार्यक्रम के तहत हिंदी कार्यशाला आयोजित हुई।' },
    { english: 'Bilingual', hindi: 'द्विभाषी', pronunciation: 'Dvibhaashi', category: 'राजभाषा', partOfSpeech: 'विशेषण', meaning: 'दो भाषाओं में लिखा या बोला गया।', example: 'सभी आधिकारिक दस्तावेज द्विभाषी होने चाहिए।' },
    { english: 'Devanagari', hindi: 'देवनागरी', pronunciation: 'Devnaagari', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'हिंदी, संस्कृत आदि लिखने के लिए प्रयुक्त लिपि।', example: 'हिंदी देवनागरी लिपि में लिखी जाती है।' },
    { english: 'Hindi Fortnight', hindi: 'हिंदी पखवाड़ा', pronunciation: 'Hindi Pakhwaada', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'हिंदी के प्रचार-प्रसार के लिए 14 सितंबर के आसपास मनाया जाने वाला पखवाड़ा।', example: 'हिंदी पखवाड़े में अनेक प्रतियोगिताएं हुईं।' },
    { english: 'Official Language', hindi: 'राजभाषा', pronunciation: 'Raajbhaasha', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'संविधान द्वारा सरकारी कामकाज के लिए निर्धारित भाषा।', example: 'हिंदी भारत की राजभाषा है।' },
    { english: 'Transliteration', hindi: 'लिप्यंतरण', pronunciation: 'Lipyantaran', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'एक लिपि के शब्दों को दूसरी लिपि में लिखना।', example: 'अंग्रेजी से देवनागरी लिप्यंतरण सॉफ्टवेयर उपलब्ध है।' },
    { english: 'Rajbhasha', hindi: 'राजभाषा', pronunciation: 'Raajbhaasha', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'भारत सरकार के कार्यालयों में सरकारी कामकाज की भाषा जो हिंदी है।', example: 'राजभाषा नीति का पालन अनिवार्य है।' },
    { english: 'Unicode', hindi: 'यूनिकोड', pronunciation: 'Yoonikod', category: 'राजभाषा', partOfSpeech: 'संज्ञा', meaning: 'विश्व की सभी भाषाओं के अक्षरों को एक मानक कूट में दर्शाने की प्रणाली।', example: 'यूनिकोड में हिंदी टाइपिंग सरल है।' },
];

const CATEGORIES = ['सभी', 'प्रशासनिक', 'रक्षा', 'विज्ञान', 'तकनीकी', 'वित्तीय', 'विधिक', 'सुरक्षा', 'विनियामक', 'मानव संसाधन', 'राजभाषा'];

const CATEGORY_COLOR: Record<string, string> = {
    प्रशासनिक: '#DBEAFE',  रक्षा: '#FEE2E2',  विज्ञान: '#D1FAE5',
    तकनीकी: '#EDE9FE',     वित्तीय: '#FEF3C7', विधिक: '#F0F9FF',
    सुरक्षा: '#FCE7F3',    विनियामक: '#F0FDF4', 'मानव संसाधन': '#FFFBEB',
    राजभाषा: '#EEF2FF',
};
const CATEGORY_TEXT: Record<string, string> = {
    प्रशासनिक: '#1D4ED8',  रक्षा: '#DC2626',  विज्ञान: '#065F46',
    तकनीकी: '#6D28D9',     वित्तीय: '#D97706', विधिक: '#0369A1',
    सुरक्षा: '#BE185D',    विनियामक: '#166534', 'मानव संसाधन': '#B45309',
    राजभाषा: '#4338CA',
};

// Fetch live definition + translation for words not in glossary
async function fetchLiveDefinition(word: string) {
    // Step 1 – English definition
    const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`);
    let englishMeaning = '';
    let partOfSpeech = '';
    let example = '';
    if (dictRes.ok) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dictData: any[] = await dictRes.json();
        const entry = dictData[0];
        if (entry?.meanings?.[0]) {
            partOfSpeech = entry.meanings[0].partOfSpeech || '';
            englishMeaning = entry.meanings[0].definitions[0]?.definition || '';
            example = entry.meanings[0].definitions[0]?.example || '';
        }
    }

    // Step 2 – Translate word to Hindi
    const transWordRes = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(word)}`
    );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const transWordData: any = await transWordRes.json();
    const hindiWord = (transWordData[0] as any[])
        .filter(Boolean).map((p) => p[0]).join('') || word;

    // Step 3 – Translate meaning to Hindi (if we got one)
    let hindiMeaning = '';
    if (englishMeaning) {
        const transMeaningRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(englishMeaning)}`
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transMeaningData: any = await transMeaningRes.json();
        hindiMeaning = (transMeaningData[0] as any[])
            .filter(Boolean).map((p) => p[0]).join('') || '';
    }

    // Step 4 – Translate example to Hindi (if available)
    let hindiExample = '';
    if (example) {
        const transExRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(example)}`
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const transExData: any = await transExRes.json();
        hindiExample = (transExData[0] as any[])
            .filter(Boolean).map((p) => p[0]).join('') || '';
    }

    return { hindiWord, partOfSpeech, hindiMeaning, hindiExample };
}

export default function EDictionaryPage() {
    const [lang, setLang] = useState<'hi' | 'en'>('hi');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('सभी');
    const [selectedWord, setSelectedWord] = useState<GlossaryEntry | null>(null);
    const [liveResult, setLiveResult] = useState<null | { hindiWord: string; partOfSpeech: string; hindiMeaning: string; hindiExample: string }>(null);
    const [liveLookupWord, setLiveLookupWord] = useState('');
    const [isLooking, setIsLooking] = useState(false);
    const [liveError, setLiveError] = useState('');

    useEffect(() => {
        const onLangChange = () => setLang((localStorage.getItem('drdo-lang') as 'hi' | 'en') || 'hi');
        onLangChange();
        window.addEventListener('languageChange', onLangChange);
        return () => window.removeEventListener('languageChange', onLangChange);
    }, []);

    const filtered = OFFICIAL_GLOSSARY.filter(w => {
        const q = searchQuery.toLowerCase();
        const matchSearch = !q ||
            w.english.toLowerCase().includes(q) ||
            w.hindi.includes(searchQuery) ||
            w.pronunciation.toLowerCase().includes(q) ||
            w.meaning.includes(searchQuery);
        const matchCat = selectedCategory === 'सभी' || w.category === selectedCategory;
        return matchSearch && matchCat;
    });

    const handleLiveLookup = useCallback(async () => {
        if (!liveLookupWord.trim()) return;
        setIsLooking(true);
        setLiveResult(null);
        setLiveError('');
        try {
            const result = await fetchLiveDefinition(liveLookupWord.trim());
            setLiveResult(result);
        } catch {
            setLiveError('अनुरोध विफल हुआ। कृपया इंटरनेट कनेक्शन जाँचें।');
        } finally {
            setIsLooking(false);
        }
    }, [liveLookupWord]);

    return (
        <>
            <style>{`
                .dict-wrap { padding: 24px 30px; background: var(--background); flex: 1; }
                .dict-header { border-bottom: 2px solid var(--accent); padding-bottom: 10px; margin-bottom: 22px; }
                .dict-header h2 { font-size: 1.4rem; font-weight: 800; color: var(--primary); display: flex; align-items: center; gap: 10px; margin: 0; }
                .dict-header h2 i { color: var(--accent); }
                .dict-header p { font-size: .8rem; color: var(--text-light); margin: 4px 0 0; }

                .dict-grid { display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start; }
                .dict-right-col { display: flex; flex-direction: column; gap: 18px; }

                /* Table card */
                .dict-table-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); overflow: hidden; }
                .dict-controls { padding: 16px 18px; display: flex; gap: 10px; border-bottom: 1px solid var(--border-color); flex-wrap: wrap; background: #F8FAFC; }
                .dict-controls input  { flex: 1; min-width: 180px; padding: 8px 12px; }
                .dict-controls select { width: 160px; padding: 8px 10px; }
                .dict-count { padding: 8px 18px; font-size: .78rem; color: var(--text-light); background: #F0F4F8; border-bottom: 1px solid var(--border-color); }

                .dict-table { width: 100%; border-collapse: collapse; font-size: .85rem; }
                .dict-table th { background: var(--primary); color: #fff; padding: 10px 12px; text-align: left; font-weight: 700; font-size: .8rem; letter-spacing: .02em; }
                .dict-table td { padding: 11px 12px; border-bottom: 1px solid var(--border-color); vertical-align: middle; }
                .dict-table tr:last-child td { border-bottom: none; }
                .dict-table tr { cursor: pointer; transition: background .12s; }
                .dict-table tr:hover td { background: #EEF2F7; }
                .dict-table tr.selected td { background: #DBEAFE; }
                .eng-word { font-weight: 700; color: var(--primary); }
                .hindi-word { font-weight: 600; color: #1a3a6e; font-size: .95rem; }
                .pron { font-style: italic; color: var(--text-light); font-size: .78rem; }
                .cat-badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: .72rem; font-weight: 700; }

                /* Detail panel */
                .detail-panel { background: var(--surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); overflow: hidden; }
                .detail-header { background: var(--primary); color: #fff; padding: 16px 18px; }
                .detail-header h3 { font-size: 1.3rem; font-weight: 800; margin: 0 0 2px; }
                .detail-header .d-hindi { font-size: 1.1rem; color: var(--accent-light); margin: 0; }
                .detail-header .d-pos { font-size: .75rem; background: rgba(255,255,255,.15); padding: 2px 8px; border-radius: 99px; display: inline-block; margin-top: 5px; }
                .detail-body { padding: 16px 18px; }
                .detail-section { margin-bottom: 14px; }
                .detail-section label { font-size: .72rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: .06em; display: block; margin-bottom: 4px; }
                .detail-section p { font-size: .88rem; color: var(--text-dark); line-height: 1.6; margin: 0; }
                .detail-section .pron-text { font-style: italic; color: var(--primary); font-weight: 600; }
                .detail-example { background: #F0F4F8; border-left: 3px solid var(--accent); border-radius: 0 6px 6px 0; padding: 8px 12px; font-size: .84rem; color: var(--text-dark); line-height: 1.6; }
                .no-selection { padding: 30px 18px; text-align: center; color: var(--text-light); }
                .no-selection i { font-size: 2.5rem; color: var(--border-color); display: block; margin-bottom: 10px; }

                /* Live lookup */
                .live-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); overflow: hidden; }
                .live-card-head { background: #1D4ED8; color: #fff; padding: 12px 16px; font-size: .88rem; font-weight: 700; display: flex; align-items: center; gap: 8px; }
                .live-card-body { padding: 14px 16px; }
                .live-input-row { display: flex; gap: 8px; }
                .live-input-row input { flex: 1; padding: 8px 10px; font-size: .88rem; }
                .live-btn { background: #1D4ED8; color: #fff; border: none; border-radius: 6px; padding: 8px 14px; font-size: .82rem; font-weight: 700; cursor: pointer; white-space: nowrap; transition: background .15s; }
                .live-btn:hover:not(:disabled) { background: #1E40AF; }
                .live-btn:disabled { opacity: .5; cursor: wait; }
                .live-result { margin-top: 12px; border: 1px solid #BFDBFE; background: #EFF6FF; border-radius: 8px; padding: 12px 14px; }
                .live-result .lw { font-size: 1.1rem; font-weight: 800; color: #1E3A8A; }
                .live-result .lh { font-size: 1rem; color: #1D4ED8; font-weight: 600; margin-bottom: 6px; }
                .live-result p { font-size: .83rem; color: #1E293B; line-height: 1.6; margin: 4px 0; }
                .live-error { margin-top: 10px; background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 6px; padding: 8px 12px; font-size: .82rem; }

                /* Official PDF link */
                .pdf-card { background: var(--surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); padding: 18px; text-align: center; }
                .pdf-card h4 { font-size: .95rem; font-weight: 800; color: var(--primary); margin: 10px 0 6px; }
                .pdf-card p  { font-size: .78rem; color: var(--text-light); margin-bottom: 12px; line-height: 1.5; }

                @media (max-width: 900px) {
                    .dict-grid { grid-template-columns: 1fr; }
                    .dict-wrap { padding: 16px; }
                }
            `}</style>

            <div className="dict-wrap">
                <div className="dict-header">
                    <h2>
                        <i className="fa-solid fa-book-open"></i>
                        {lang === 'hi' ? 'DRDO ई-शब्दकोश — राजभाषा शब्दावली' : 'DRDO E-Dictionary — Official Glossary'}
                    </h2>
                    <p>
                        {lang === 'hi'
                            ? `राजभाषा विभाग द्वारा मान्यता प्राप्त प्रशासनिक, रक्षा एवं तकनीकी शब्दावली — ${OFFICIAL_GLOSSARY.length}+ शब्द`
                            : `Rajbhasha Vibhag approved administrative, defence & technical glossary — ${OFFICIAL_GLOSSARY.length}+ terms`}
                    </p>
                </div>

                <div className="dict-grid">
                    {/* Left — Table */}
                    <div>
                        <div className="dict-table-card">
                            <div className="dict-controls">
                                <input
                                    type="text"
                                    placeholder={lang === 'hi' ? 'अंग्रेजी या हिंदी शब्द खोजें...' : 'Search English or Hindi word...'}
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                                <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
                                    {CATEGORIES.map(c => (
                                        <option key={c} value={c}>
                                            {lang === 'en' && c === 'सभी' ? 'All Categories' : c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="dict-count">
                                <i className="fa-solid fa-list" style={{ marginRight: '5px' }}></i>
                                {filtered.length} {lang === 'hi' ? 'शब्द मिले' : 'terms found'}
                                {searchQuery && ` — "${searchQuery}"`}
                            </div>
                            <div style={{ maxHeight: '520px', overflowY: 'auto' }}>
                                <table className="dict-table">
                                    <thead>
                                        <tr>
                                            <th>English</th>
                                            <th>हिंदी</th>
                                            <th>{lang === 'hi' ? 'उच्चारण' : 'Pronunciation'}</th>
                                            <th>{lang === 'hi' ? 'श्रेणी' : 'Category'}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-light)' }}>
                                                    {lang === 'hi' ? 'कोई शब्द नहीं मिला।' : 'No terms found.'}
                                                </td>
                                            </tr>
                                        ) : (
                                            filtered.map((w, i) => (
                                                <tr
                                                    key={i}
                                                    className={selectedWord?.english === w.english ? 'selected' : ''}
                                                    onClick={() => setSelectedWord(w)}
                                                >
                                                    <td className="eng-word">{w.english}</td>
                                                    <td className="hindi-word">{w.hindi}</td>
                                                    <td className="pron">{w.pronunciation}</td>
                                                    <td>
                                                        <span
                                                            className="cat-badge"
                                                            style={{
                                                                background: CATEGORY_COLOR[w.category] || '#F1F5F9',
                                                                color: CATEGORY_TEXT[w.category] || '#475569',
                                                            }}
                                                        >{w.category}</span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right — Detail + Live lookup + PDF */}
                    <div className="dict-right-col">
                        {/* Word detail panel */}
                        <div className="detail-panel">
                            {selectedWord ? (
                                <>
                                    <div className="detail-header">
                                        <h3>{selectedWord.english}</h3>
                                        <p className="d-hindi">{selectedWord.hindi}</p>
                                        {selectedWord.partOfSpeech && (
                                            <span className="d-pos">{selectedWord.partOfSpeech}</span>
                                        )}
                                    </div>
                                    <div className="detail-body">
                                        <div className="detail-section">
                                            <label>उच्चारण / Pronunciation</label>
                                            <p className="pron-text">{selectedWord.pronunciation}</p>
                                        </div>
                                        <div className="detail-section">
                                            <label>अर्थ / Meaning (हिंदी में)</label>
                                            <p>{selectedWord.meaning}</p>
                                        </div>
                                        {selectedWord.example && (
                                            <div className="detail-section">
                                                <label>उदाहरण / Example</label>
                                                <div className="detail-example">
                                                    <i className="fa-solid fa-quote-left" style={{ marginRight: '5px', color: 'var(--accent)', fontSize: '.8rem' }}></i>
                                                    {selectedWord.example}
                                                </div>
                                            </div>
                                        )}
                                        <div className="detail-section">
                                            <label>श्रेणी / Category</label>
                                            <span
                                                className="cat-badge"
                                                style={{
                                                    background: CATEGORY_COLOR[selectedWord.category] || '#F1F5F9',
                                                    color: CATEGORY_TEXT[selectedWord.category] || '#475569',
                                                    fontSize: '.82rem', padding: '3px 12px'
                                                }}
                                            >{selectedWord.category}</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="no-selection">
                                    <i className="fa-solid fa-hand-pointer"></i>
                                    <p style={{ fontSize: '.85rem' }}>
                                        {lang === 'hi' ? 'किसी शब्द पर क्लिक करें — विस्तृत हिंदी अर्थ और उदाहरण देखें।' : 'Click any word to see its full Hindi meaning & example.'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Live lookup for any English word */}
                        <div className="live-card">
                            <div className="live-card-head">
                                <i className="fa-solid fa-magnifying-glass"></i>
                                {lang === 'hi' ? 'कोई भी अंग्रेजी शब्द खोजें' : 'Look up any English word'}
                            </div>
                            <div className="live-card-body">
                                <p style={{ fontSize: '.78rem', color: 'var(--text-light)', marginBottom: '10px' }}>
                                    {lang === 'hi'
                                        ? 'शब्दकोश में न मिलने वाले किसी भी अंग्रेजी शब्द का हिंदी अर्थ तुरंत जानें।'
                                        : "Get instant Hindi meaning for any English word not in the glossary."}
                                </p>
                                <div className="live-input-row">
                                    <input
                                        type="text"
                                        placeholder={lang === 'hi' ? 'अंग्रेजी शब्द लिखें...' : 'Type English word...'}
                                        value={liveLookupWord}
                                        onChange={e => setLiveLookupWord(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleLiveLookup()}
                                    />
                                    <button className="live-btn" onClick={handleLiveLookup} disabled={isLooking || !liveLookupWord.trim()}>
                                        {isLooking
                                            ? <><i className="fa-solid fa-spinner fa-spin"></i> </>
                                            : <><i className="fa-solid fa-search"></i> </>}
                                        {lang === 'hi' ? 'खोजें' : 'Search'}
                                    </button>
                                </div>
                                {liveError && <div className="live-error"><i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '5px' }}></i>{liveError}</div>}
                                {liveResult && (
                                    <div className="live-result">
                                        <div className="lw">{liveLookupWord}</div>
                                        <div className="lh">→ {liveResult.hindiWord}</div>
                                        {liveResult.partOfSpeech && <p><strong>{liveResult.partOfSpeech}</strong></p>}
                                        {liveResult.hindiMeaning && <p><strong>अर्थ:</strong> {liveResult.hindiMeaning}</p>}
                                        {liveResult.hindiExample && (
                                            <p style={{ marginTop: '6px', borderTop: '1px solid #BFDBFE', paddingTop: '6px' }}>
                                                <strong>उदाहरण:</strong> {liveResult.hindiExample}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Official PDF Glossary */}
                        <div className="pdf-card">
                            <div style={{ width: '54px', height: '54px', background: '#FFF5F5', color: '#EF4444', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', margin: '0 auto' }}>
                                <i className="fa-solid fa-file-pdf"></i>
                            </div>
                            <h4>{lang === 'hi' ? 'आधिकारिक रक्षा शब्दावली पुस्तक' : 'Official Defence Glossary Book'}</h4>
                            <p>
                                {lang === 'hi'
                                    ? 'राजभाषा विभाग, गृह मंत्रालय द्वारा अनुमोदित तकनीकी एवं वैज्ञानिक शब्दावली।'
                                    : 'Technical & scientific glossary approved by Rajbhasha Vibhag, Ministry of Home Affairs.'}
                            </p>
                            <a
                                href="https://rajbhasha.gov.in/hi/glossaries"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary"
                                style={{ justifyContent: 'center', marginBottom: '8px', display: 'flex' }}
                            >
                                <i className="fa-solid fa-external-link-alt"></i>
                                {lang === 'hi' ? 'राजभाषा शब्दकोश पोर्टल खोलें' : 'Open Rajbhasha Glossary Portal'}
                            </a>
                            <button
                                onClick={() => downloadGlossaryPDF(lang)}
                                className="btn-secondary"
                                style={{ justifyContent: 'center', display: 'flex', color: 'var(--primary)', border: '1px solid var(--primary)', width: '100%', cursor: 'pointer' }}
                            >
                                <i className="fa-solid fa-file-arrow-down"></i>
                                {lang === 'hi' ? 'DRDO शब्दावली PDF डाउनलोड करें' : 'Download DRDO Glossary PDF'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

// ── Generates a fully-styled glossary HTML page and triggers browser print-to-PDF ──
function downloadGlossaryPDF(lang: 'hi' | 'en') {
    const rows = OFFICIAL_GLOSSARY.map(w => `
        <tr>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:700;color:#0A255C;">${w.english}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:600;font-size:13px;">${w.hindi}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;font-style:italic;color:#64748b;font-size:11px;">${w.pronunciation}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;font-size:11px;">${w.category}</td>
            <td style="padding:6px 8px;border:1px solid #cbd5e1;font-size:11px;color:#334155;">${w.meaning}</td>
        </tr>`).join('');

    const todayHi = new Date().toLocaleDateString('hi-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    const todayEn = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

    const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8"/>
<title>DRDO राजभाषा शब्दावली</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Inter:wght@400;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Noto Sans Devanagari','Inter',sans-serif;padding:28px;background:#fff;color:#1e293b;font-size:12px;}
  .cover{background:linear-gradient(135deg,#061642,#0A255C);color:#fff;padding:22px 28px;border-radius:8px;margin-bottom:20px;display:flex;align-items:center;gap:18px;}
  .cover-logo{width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.15);border:2px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;flex-shrink:0;}
  .cover h1{font-size:18px;font-weight:700;margin:0 0 3px;}
  .cover h2{font-size:12px;font-weight:400;opacity:.85;margin:0;}
  .cover .sub{font-size:11px;opacity:.65;margin-top:4px;}
  .meta{display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap;}
  .meta span{background:#f1f5f9;padding:3px 10px;border-radius:99px;font-size:11px;color:#475569;border:1px solid #e2e8f0;}
  .notice{background:#FFFBEB;border:1px solid #FDE68A;border-radius:6px;padding:8px 12px;font-size:11px;color:#78350F;margin-bottom:14px;}
  table{width:100%;border-collapse:collapse;font-size:11px;}
  th{background:#0A255C;color:#fff;padding:7px 8px;text-align:left;font-weight:600;font-size:11px;letter-spacing:.02em;}
  tr:nth-child(even) td{background:#f8fafc;}
  tr:hover td{background:#EEF2F7;}
  .footer{margin-top:16px;padding-top:10px;border-top:2px solid #e2e8f0;font-size:10px;color:#94a3b8;text-align:center;}
  @media print{
    body{padding:12px;}
    .no-print{display:none;}
  }
</style>
</head>
<body>
<div class="cover">
  <div class="cover-logo">DRDO</div>
  <div>
    <h1>DRDO राजभाषा शब्दावली — ई-शब्दकोश</h1>
    <h2>Defence Research & Development Organisation | Hindi Cell, Official Language Dept.</h2>
    <div class="sub">रक्षा मंत्रालय, भारत सरकार &nbsp;|&nbsp; तिथि: ${todayHi} &nbsp;|&nbsp; Date: ${todayEn}</div>
  </div>
</div>
<div class="meta">
  <span>📚 Total Words / कुल शब्द: ${OFFICIAL_GLOSSARY.length}</span>
  <span>📁 Source / स्रोत: राजभाषा विभाग, गृह मंत्रालय (MHA)</span>
  <span>🗓️ Edition / संस्करण: 2025-26</span>
</div>
<div class="notice">⚠️ यह शब्दावली राजभाषा विभाग (MHA) एवं DRDO आधिकारिक शब्द-सूची पर आधारित है। This glossary is compiled from Rajbhasha Vibhag & DRDO official terminology lists.</div>
<table>
  <thead>
    <tr>
      <th style="width:15%">English Word</th>
      <th style="width:15%">हिंदी अनुवाद</th>
      <th style="width:14%">Pronunciation</th>
      <th style="width:12%">Category / श्रेणी</th>
      <th style="width:44%">Hindi Meaning / हिंदी अर्थ</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
</table>
<div class="footer">
  © ${new Date().getFullYear()} DRDO राजभाषा सेल &nbsp;|&nbsp; यह दस्तावेज़ आधिकारिक उपयोग के लिए है &nbsp;|&nbsp; For Official Use Only
  <br/>स्रोत: rajbhasha.gov.in &nbsp;|&nbsp; अधिसूचित राजभाषा शब्दावली के आधार पर संकलित
</div>
<script>
  window.onload = function() { setTimeout(function(){ window.print(); }, 900); };
<\/script>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=1000,height=750');
    if (!win) {
        alert(lang === 'hi'
            ? 'पॉप-अप ब्लॉक है। कृपया ब्राउज़र में पॉप-अप की अनुमति दें और दोबारा कोशिश करें।'
            : 'Pop-ups are blocked. Please allow pop-ups in your browser and try again.');
        return;
    }
    win.document.write(html);
    win.document.close();
}
