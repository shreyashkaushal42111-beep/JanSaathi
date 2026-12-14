import {stateGuide} from './up-scholarship';
export interface Scheme {
  id: string;
  en: string;
  hi: string;
  benefitEn: string;
  benefitHi: string;
  forEn: string;
  forHi: string;
  isDemo?: boolean;
  documentsEn?: string;
  documentsHi?: string;
  stepsEn?: string;
  stepsHi?: string;
  sourceUrl?: string;
  applyUrl?: string;
  phone?:string;
  office?:[string,string];
  keywords?: string[];
}

export const schemes: Scheme[] = [
  {id:'pm-kisan',en:'PM Kisan Samman Nidhi',hi:'प्रधानमंत्री किसान सम्मान निधि',
    benefitEn:'₹6,000 per year in three instalments for eligible farming families.',benefitHi:'पात्र किसान परिवार को साल में तीन किस्तों में ₹6,000।',
    forEn:'A family must own cultivable land in the land records. Institutional owners are excluded. Exclusions also cover income-tax payers and specified officeholders, government employees, pensioners and practising professionals in the family. Check the full list before applying.',
    forHi:'परिवार के नाम खेती योग्य ज़मीन भू-अभिलेख में दर्ज हो। संस्थागत भूमिधारक बाहर हैं। परिवार में आयकरदाता, कुछ पदाधिकारी, सरकारी कर्मचारी, पेंशनर या पंजीकृत पेशेवर होने पर भी अपात्रता लागू हो सकती है। पूरी सूची देखें।',
    documentsEn:'Keep Aadhaar, bank account details and land records ready.',documentsHi:'आधार, बैंक खाते और ज़मीन के रिकॉर्ड तैयार रखें।',
    stepsEn:'Open Farmers Corner, choose New Farmer Registration, enter the requested details and complete e-KYC. Use Know Your Status to check verification and instalments.',
    stepsHi:'पोर्टल में Farmers Corner खोलें। New Farmer Registration चुनें, जानकारी भरें और ई-केवाईसी पूरी करें। Know Your Status से सत्यापन और किस्त देखें।',
    sourceUrl:'https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf',applyUrl:'https://pmkisan.gov.in/',phone:'01124300606',office:['PM-KISAN helpdesk','पीएम-किसान हेल्पडेस्क'],keywords:['kisan samman nidhi','pm kisan','किसान सम्मान','kisan ki kist','किसान की किस्त']},
  stateGuide(false),stateGuide(true),
  {id:'college-scholarship',en:'College scholarship (PM-USP CSSS)',hi:'कॉलेज छात्रवृत्ति (पीएम-यूएसपी)',
    benefitEn:'Financial support for higher education after Class 12.',benefitHi:'बारहवीं के बाद नियमित उच्च शिक्षा के खर्च में सहायता।',
    forEn:'For fresh applications: above the 80th percentile in your Class 12 board and stream, family income up to ₹4.5 lakh a year, and a regular degree course without a gap after Class 12. Diploma, distance study and recipients of another scholarship or fee reimbursement are excluded.',
    forHi:'नए आवेदन के लिए अपने बोर्ड और विषय वर्ग में बारहवीं के सफल विद्यार्थियों के 80वें पर्सेंटाइल से ऊपर हों। पारिवारिक आय सालाना ₹4.5 लाख तक हो और बारहवीं के बाद बिना अंतराल नियमित डिग्री में प्रवेश हो। डिप्लोमा, दूरस्थ शिक्षा या दूसरी छात्रवृत्ति अथवा शुल्क प्रतिपूर्ति मिलने पर पात्रता नहीं है।',
    documentsEn:'Have your Class 12 marksheet, income certificate, admission and bank details ready.',documentsHi:'बारहवीं की अंकतालिका, आय प्रमाणपत्र, प्रवेश और बैंक की जानकारी तैयार रखें।',
    stepsEn:'On the National Scholarship Portal complete One Time Registration, sign in and select PM-USP CSSS for the relevant academic year. Check the closing date and submit for institute verification.',
    stepsHi:'राष्ट्रीय छात्रवृत्ति पोर्टल पर एक बार का पंजीकरण करें। लॉग इन करके सही शैक्षणिक वर्ष और PM-USP CSSS चुनें। अंतिम तारीख देखें और संस्थान के सत्यापन के लिए आवेदन जमा करें।',
    sourceUrl:'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP_CSSS_scheme.pdf',applyUrl:'https://scholarships.gov.in/',phone:'01206619540',office:['National Scholarship Portal helpdesk','राष्ट्रीय छात्रवृत्ति पोर्टल हेल्पडेस्क'],keywords:['scholarship','scholarship for college','छात्रवृत्ति','छात्रवृति','स्कॉलरशिप','chhatravriti','scholership']},
  {id:'ujjwala',en:'PM Ujjwala LPG connection',hi:'प्रधानमंत्री उज्ज्वला गैस कनेक्शन',
    benefitEn:'A deposit-free LPG connection for eligible households.',benefitHi:'पात्र परिवारों के लिए बिना सुरक्षा जमा के रसोई गैस कनेक्शन।',
    forEn:'A woman aged 18 or above from a poor household can apply if no member of the household has an LPG connection. A deprivation declaration is required.',
    forHi:'गरीब परिवार की 18 वर्ष या अधिक उम्र की महिला आवेदन कर सकती है। घर के किसी सदस्य के पास एलपीजी कनेक्शन नहीं होना चाहिए। निर्धारित वंचना घोषणा देनी होती है।',
    documentsEn:'Prepare KYC, Aadhaar, bank details and a family composition document. The portal gives alternative declarations for migrants.',
    documentsHi:'केवाईसी, आधार, बैंक विवरण और परिवार के सदस्यों का प्रमाण तैयार रखें। प्रवासी परिवारों के लिए वैकल्पिक घोषणा पोर्टल पर है।',
    stepsEn:'Choose Apply for New PMUY Connection, select the LPG company and submit the form. You can also take it to a local LPG distributor.',
    stepsHi:'नए PMUY कनेक्शन का विकल्प चुनें, गैस कंपनी चुनकर फॉर्म भरें। पास के गैस वितरक को भी आवेदन दे सकते हैं।',
    sourceUrl:'https://pmuy.gov.in/ujjwala2.html',applyUrl:'https://pmuy.gov.in/index.aspx',phone:'14438',office:['Ujjwala helpline','उज्ज्वला हेल्पलाइन'],keywords:['ujwala','ujjwala','gas cylinder','गैस सिलेंडर','रसोई गैस']},
  {id:'ayushman-70',en:'Ayushman Vay Vandana Card (70+)',hi:'आयुष्मान वय वंदना कार्ड (70+)',
    benefitEn:'Hospital treatment cover under Ayushman Bharat PM-JAY for seniors aged 70 and above.',benefitHi:'70 साल या अधिक उम्र के बुज़ुर्गों के लिए आयुष्मान भारत के तहत अस्पताल में इलाज का कवर।',
    forEn:'Age 70 or above as recorded in Aadhaar, irrespective of income. If already covered by another government health scheme, check the choice-of-scheme rules.',
    forHi:'आधार में दर्ज उम्र 70 वर्ष या अधिक हो। आय की सीमा नहीं है। दूसरी सरकारी स्वास्थ्य योजना का लाभ लेते हैं तो योजना चुनने की शर्तें देखें।',
    documentsEn:'Aadhaar is required for age verification and e-KYC.',documentsHi:'उम्र की जाँच और ई-केवाईसी के लिए आधार चाहिए।',
    stepsEn:'Use the NHA beneficiary portal or Ayushman App, select the senior citizen enrolment option and complete Aadhaar e-KYC.',
    stepsHi:'एनएचए के लाभार्थी पोर्टल या आयुष्मान ऐप में वरिष्ठ नागरिक पंजीकरण चुनें और आधार ई-केवाईसी पूरी करें।',
    sourceUrl:'https://nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf',applyUrl:'https://beneficiary.nha.gov.in/',phone:'14555',office:['Ayushman Bharat helpline','आयुष्मान भारत हेल्पलाइन'],keywords:['ayushman card','ayushman 70','आयुष्मान कार्ड','बुज़ुर्ग इलाज']},
  {id: 'old-age-pension', en: 'National Old Age Pension Scheme', hi: 'राष्ट्रीय वृद्धावस्था पेंशन योजना',
    benefitEn: 'Check the current pension amount and payment schedule on the Uttar Pradesh Integrated Pension Portal.',
    benefitHi: 'पेंशन की मौजूदा राशि और भुगतान का समय उत्तर प्रदेश के एकीकृत पेंशन पोर्टल पर देखें।',
    forEn: 'UP residents aged 60 or above. Published annual income limits are ₹46,080 in rural areas and ₹56,460 in urban areas. The Social Welfare Department verifies each application.',
    forHi: 'उत्तर प्रदेश के निवासी जिनकी उम्र 60 वर्ष या अधिक है। प्रकाशित सालाना आय सीमा गाँव में ₹46,080 और शहर में ₹56,460 है। अंतिम जाँच समाज कल्याण विभाग करता है।',
    documentsEn: 'The portal shows the current required documents during the application process. Check that list before applying.',
    documentsHi: 'आवेदन के समय पोर्टल पर ज़रूरी दस्तावेज़ों की मौजूदा सूची देखें। आवेदन से पहले सूची जाँचें।',
    stepsEn: 'Open the official Uttar Pradesh Integrated Pension Portal and choose Old Age Pension. For help, contact your district Social Welfare Department.',
    stepsHi: 'उत्तर प्रदेश का सरकारी एकीकृत पेंशन पोर्टल खोलें और वृद्धावस्था पेंशन चुनें। मदद के लिए अपने ज़िले के समाज कल्याण विभाग से संपर्क करें।',
    sourceUrl:'https://nhm.up.gov.in/Uploads/Bahraich/2025-26/Jul/2025-Jul-15-dlvmc-Bahraich.pdf', phone:'14568', office:['Social Welfare · Kalyan Saathi','समाज कल्याण · कल्याण साथी'], applyUrl: 'https://sspy-up.gov.in/', keywords: [
      'vridhavastha pension', 'vridha pension', 'budhape ki pension', 'buzurg pension', 'bujurg pension',
      'वृद्धा पेंशन', 'बुजुर्ग पेंशन', 'बुजुर्गों की पेंशन', 'बुढ़ापे की पेंशन', 'वरिष्ठ नागरिक पेंशन',
      'पिता की पेंशन', 'पिता के लिए पेंशन', 'मेरे पिता को पेंशन चाहिए', 'पापा के लिए पेंशन', 'माता पिता की पेंशन',
      'elderly pension', 'pension for seniors', 'senior citizen pension', 'pension for old people',
      'pension for elderly people', 'pension for my father', 'pension for my mother', 'pension for my parents',
      'father pension', 'mother pension', 'dad pension', 'dadi pension', 'dada pension',
      'pension for grandparents', 'financial help for seniors', 'monthly support for elderly',
      'help for my father pension', 'help for my mother pension'
    ]},
  {id:'kamal', en:'CM KAMAL Yojana', hi:'मुख्यमंत्री कमल योजना',
    benefitEn:'The 11 December 2026 announcement describes ₹10,000 in initial support for women starting a business.',
    benefitHi:'11 दिसंबर 2026 की घोषणा में कारोबार शुरू करने वाली महिलाओं के लिए ₹10,000 की शुरुआती सहायता बताई गई है।',
    forEn:'The announced age range is 18–60 on 1 January 2027 for women in Uttar Pradesh. Ask the district office to confirm the full selection rules.',
    forHi:'घोषणा के अनुसार उत्तर प्रदेश की महिलाओं की उम्र 1 जनवरी 2027 को 18 से 60 वर्ष होनी चाहिए। बाकी चयन शर्तें ज़िला कार्यालय से पक्की करें।',
    documentsEn:'The announcement does not list mandatory documents. Ask the district office for its current checklist.',
    documentsHi:'घोषणा में अनिवार्य दस्तावेज़ों की सूची नहीं दी गई है। ज़िला कार्यालय से मौजूदा सूची लें।',
    stepsEn:'Ask your district office where enrolment is being handled. A dedicated application link and scheme phone have not been verified.',
    stepsHi:'अपने ज़िला कार्यालय से पंजीकरण की जगह पूछें। योजना के अलग फ़ोन और आवेदन लिंक की पुष्टि अभी नहीं हुई है।',
    sourceUrl:'https://newsonair.gov.in/hi/up-cm-kamal-yojana-announced/',phone:'1076',office:['UP CM helpline · departmental referral','मुख्यमंत्री हेल्पलाइन · विभाग से संपर्क के लिए'],keywords:['kamal yojna','कमल','mahila karobar','महिला उद्यमिता']}
];

const stopWords = new Set(`a an the i me my we our you your he she they them his her their is are am was were do does did can could would should need needs want wants looking find searching for of to in on at and or with please tell show get someone anybody anyone who what which scheme yojana yojna ka ki ke ko hai hain ho chahiye mujhe mere meri mera mereko unko unke liye batao kya koi kuchh kuch योजना योजनाएं योजना के का की को में मेरे मेरी मेरा मुझे उनको लिए बताओ`.split(/\s+/).map(normalize));

function normalize(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

function editDistance(a: string, b: string): number {
  const left = Array.from(a), right = Array.from(b);
  if (left.length === right.length) {
    const differences = left.map((letter, i) => letter === right[i] ? -1 : i).filter(i => i >= 0);
    if (differences.length === 2) {
      const [i, j] = differences;
      if (j === i + 1 && left[i] === right[j] && left[j] === right[i]) return 1;
    }
  }
  let previous = Array.from({length: right.length + 1}, (_, i) => i);
  for (let i = 0; i < left.length; i++) {
    const current = [i + 1];
    for (let j = 0; j < right.length; j++) current.push(Math.min(current[j] + 1, previous[j + 1] + 1, previous[j] + (left[i] === right[j] ? 0 : 1)));
    previous = current;
  }
  return previous[right.length];
}

function similarWord(a: string, b: string): boolean {
  if (a === b) return true;
  // Keep fuzzy correction for Latin-script input; short edit distances between
  // unrelated Devanagari words can otherwise create misleading scheme matches.
  if (!/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b)) return false;
  const length = Math.max(Array.from(a).length, Array.from(b).length);
  if (length < 5 || Math.abs(a.length - b.length) > 2) return false;
  return editDistance(a, b) <= (length >= 7 ? 2 : 1);
}

function relevance(scheme: Scheme, query: string): number {
  const names = [scheme.en, scheme.hi, ...(scheme.keywords || [])].map(normalize);
  if (names.some(name => name.length >= 4 && (' '+query+' ').includes(' '+name+' '))) return 3;
  const fields = [scheme.en, scheme.hi, scheme.benefitEn, scheme.benefitHi, scheme.forEn, scheme.forHi, ...(scheme.keywords || [])].map(normalize).filter(Boolean);
  if (fields.some(field => query.length >= 3 && field.includes(query))) return 2;
  const terms = query.split(' ').filter(term => !stopWords.has(term) && !/^\d+$/.test(term));
  if (!terms.length) return 0;
  let best = 0;
  for (const field of fields) {
    const candidates = field.split(' ');
    const matched = terms.filter(term => candidates.some(candidate => similarWord(term, candidate))).length;
    const coverage = matched / terms.length;
    if (matched && (terms.length <= 2 ? matched === terms.length : coverage >= .4)) best = Math.max(best, coverage + (matched === terms.length ? .25 : 0));
  }
  return best;
}

export function filterSchemes(items: readonly Scheme[], query: string): Scheme[] {
  const normalized = normalize(query);
  if (!normalized) return [...items];
  return items.map((scheme, index) => ({scheme, score: relevance(scheme, normalized), index}))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).map(item => item.scheme);
}
