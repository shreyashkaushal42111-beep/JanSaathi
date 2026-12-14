import type {Scheme} from './scheme-data';

type Pair = [string,string];
export type Stage = 'pre'|'inter'|'higher';
export const stages:Record<Stage,Pair> = {
  pre:['Classes 9–10','कक्षा 9–10'], inter:['Classes 11–12','कक्षा 11–12'], higher:['Higher studies after Class 12','बारहवीं के बाद उच्च शिक्षा']
};
export const categories = [
  {key:'general',label:['General','सामान्य'],office:['Social Welfare','समाज कल्याण'],phone:'14568',pre:'2',post:'2',match:/\bgeneral\b|सामान्य|samanya/},
  {key:'sc',label:['Scheduled Caste (SC)','अनुसूचित जाति (SC)'],office:['Social Welfare','समाज कल्याण'],phone:'14568',pre:'2.5',post:'2.5',match:/\bsc\b|scheduled caste|अनुसूचित जाति|एससी/},
  {key:'st',label:['Scheduled Tribe (ST)','अनुसूचित जनजाति (ST)'],office:['Tribal Welfare office','जनजाति कल्याण कार्यालय'],phone:'05222236812',pre:'2.5',post:'2.5',match:/\bst\b|scheduled tribe|अनुसूचित जनजाति|एसटी/},
  {key:'obc',label:['OBC (non-minority)','अन्य पिछड़ा वर्ग (गैर-अल्पसंख्यक)'],office:['Backward Classes Welfare','पिछड़ा वर्ग कल्याण'],phone:'05222288861',pre:'2',post:'2',match:/\bobc\b|ओबीसी|पिछड़ा|पिछड़ा/},
  {key:'minority',label:['Minority','अल्पसंख्यक'],office:['Minority Welfare','अल्पसंख्यक कल्याण'],phone:'05222286150',pre:'2.5',post:'2',match:/minority|अल्पसंख्यक|alpsankhyak/}
];
export function classStage(q:string):Stage|undefined{
  const text=q.toLowerCase().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406));
  if(/after (class )?12|12th pass|बारहवीं के बाद|स्नातक|degree|graduation|diploma|higher|btech|b\.tech/.test(text))return 'higher';
  if(/(?:^|[^0-9])(?:11|12)(?![0-9])|ग्यारहवीं|बारहवीं|intermediate/.test(text))return 'inter';
  if(/(?:^|[^0-9])(?:9|10)(?![0-9])|नौवीं|दसवीं|pre[ -]?matric|पूर्वदशम/.test(text))return 'pre';
  return undefined;
}
export function stateGuide(post:boolean):Scheme{
  return {id:post?'up-post':'up-pre',en:post?'UP Post-Matric Scholarship':'UP Pre-Matric Scholarship',hi:post?'यूपी दशमोत्तर छात्रवृत्ति':'यूपी पूर्वदशम छात्रवृत्ति',
    benefitEn:post?'Scholarship for Classes 11–12 and eligible higher courses.':'Scholarship for Classes 9–10.',
    benefitHi:post?'कक्षा 11–12 और पात्र उच्च पाठ्यक्रमों के लिए छात्रवृत्ति।':'कक्षा 9–10 के लिए छात्रवृत्ति।',
    forEn:'Select your class and category to see the criteria and department.',forHi:'पात्रता और विभाग जानने के लिए अपनी कक्षा और वर्ग चुनें।',
    documentsEn:'Prepare OTR details, income certificate, bank details, last marksheet, admission details and the category certificate where required.',
    documentsHi:'ओटीआर विवरण, आय प्रमाणपत्र, बैंक विवरण, पिछली अंकतालिका, प्रवेश विवरण और जहाँ लागू हो वर्ग प्रमाणपत्र तैयार रखें।',
    stepsEn:'On the UP scholarship portal complete OTR, choose Student and the correct class/category. Use Fresh for a first application or Renewal for a continuing award. Final-submit and follow your institute’s verification instructions and the session timetable.',
    stepsHi:'यूपी छात्रवृत्ति पोर्टल पर ओटीआर पूरा करें। Student में कक्षा और वर्ग चुनें। पहली बार Fresh और जारी छात्रवृत्ति के लिए Renewal चुनें। अंतिम रूप से जमा करके संस्थान का सत्यापन और सत्र की समय-सारिणी देखें।',
    sourceUrl:'https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_18062025010328varshiki2.pdf',applyUrl:'https://scholarship.up.gov.in/',
    keywords:post?['post matric','दशमोत्तर','class 11 scholarship','class 12 scholarship','postmatric']:['pre matric','prematric','पूर्वदशम','class 9 scholarship','class 10 scholarship']};
}
export function forStudent(base:Scheme,stage:Stage,key:string):Scheme{
  const group=categories.find(c=>c.key===key);
  if(!group)return base;
  const limit=stage==='pre'?group.pre:group.post;
  const route=stage==='higher'?['Postmatric Other Than Intermediate','दशमोत्तर (इंटर के अतिरिक्त)']:stage==='inter'?['Postmatric Intermediate','दशमोत्तर इंटरमीडिएट']:['Prematric','पूर्वदशम'];
  return {...base,office:[group.office[0],group.office[1]],phone:group.phone,
    forEn:stages[stage][0]+' · '+group.label[0]+': UP domicile, enrolment in a recognised institution and an eligible course. Published annual parental/guardian income ceiling: ₹'+limit+' lakh. Confirm session-specific conditions with your institute.',
    forHi:stages[stage][1]+' · '+group.label[1]+'। उत्तर प्रदेश का मूल निवास, मान्यता प्राप्त संस्थान और पात्र पाठ्यक्रम में प्रवेश चाहिए। माता-पिता या अभिभावक की प्रकाशित वार्षिक आय सीमा ₹'+limit+' लाख है। सत्र की अन्य शर्तें संस्थान से जाँचें।',
    stepsEn:route[0]+' → '+group.label[0]+'. '+base.stepsEn,stepsHi:route[1]+' → '+group.label[1]+'। '+base.stepsHi};
}
export function applicationWindow(stage:Stage, hindi:boolean){
  const higher=stage==='higher';
  const root='https://scholarship.up.gov.in/';
  const pages={pre:['LoginStudentPreFresh.aspx','LoginStudentPreRenew.aspx'],inter:['LoginStudentPostInter.aspx','LoginStudentPostRenewInter.aspx'],higher:['LoginStudentPost.aspx','LoginStudentPostRenew.aspx']};
  const fresh=higher?'31':'17';
  const title=hindi?'आवेदन अवधि · सत्र 2026–27':'Application window · 2026–27';
  const summary=hindi?'13 दिसंबर 2026 की जाँच: प्रकाशित अवधि समाप्त है। नया आवेदन या नवीनीकरण फिर खुलने की पुष्टि नहीं मिली।':'Checked 13 December 2026: the published application windows have ended. No reopening was verified.';
  const dates=hindi?'नया आवेदन (Fresh): '+fresh+' अक्टूबर 2026। नवीनीकरण (Renewal): 15 अक्टूबर 2026।':'Fresh: '+fresh+' October 2026. Renewal: 15 October 2026.';
  const scope=higher?(hindi?'बारहवीं के बाद की पढ़ाई।':'For studies after Class 12.'):(hindi?'स्कूल समय-सारिणी में कक्षा 9/11 के लिए Fresh और 10/12 के लिए Renewal है। पोर्टल की मूल तालिका में 21 और 19 सितंबर हैं। ऊपर अक्टूबर के संशोधन की रिपोर्ट वाली तारीखें हैं; संशोधित आदेश की प्रति पोर्टल पर नहीं मिली।':'The school timetable lists Fresh for Classes 9/11 and Renewal for 10/12. The portal table still shows 21 and 19 September. The October dates above are from reporting on the revision; its order was not located on the portal.');
  const track=hindi?'फॉर्म जमा कर दिया? नीचे अपना Fresh या Renewal लॉगिन खोलें। सत्र 2026–27 में पंजीकरण विवरण से प्रवेश करें और आवेदन की स्थिति देखें। लंबित सत्यापन दिखे तो पंजीकरण संख्या लेकर संस्थान के छात्रवृत्ति प्रभारी से मिलें।':'Already submitted? Open your Fresh or Renewal login below. Sign in with your registration details for 2026–27 and check application status. If institute verification is pending, give your registration number to your institute’s scholarship officer.';
  return {title,summary,dates,scope,track,freshUrl:root+pages[stage][0],renewUrl:root+pages[stage][1],
    notice:higher?'https://www.ivri.nic.in/circulars/A%26F12102026.pdf':'https://www.jagran.com/uttar-pradesh/kanpur-city-up-scholarship-deadline-extended-new-application-dates-announced-40400896.html'};
}
export interface ScholarshipRow {stage:Stage;group:string;kind:'fresh'|'renewal';start:string;end:string}
export interface ScholarshipFeed {
 state:{checked:string|null;rows:ScholarshipRow[];changes:{row:ScholarshipRow;oldEnd:string;reopened:boolean;seen:string}[];notices:{title:string;groups:string;date:string;url:string}[]};
 unavailable:boolean
}
export function publishedWindow(stage:Stage,key:string,hindi:boolean,feed?:ScholarshipFeed){
 const base=applicationWindow(stage,hindi);
 const rows=feed?.state.rows.filter(r=>r.stage===stage&&r.group===key);
 if(!rows?.length||!feed?.state.checked)return base;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const format=(s:string)=>new Intl.DateTimeFormat(hindi?'hi-IN':'en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'long',year:'numeric'}).format(new Date(s));
 const dates=rows.map(r=>{
   const kind=r.kind==='fresh'?(hindi?'नया आवेदन':'Fresh'):(hindi?'नवीनीकरण':'Renewal');
   const status=today<r.start?(hindi?'अभी शुरू नहीं':'Upcoming'):today>r.end?(hindi?'बंद':'Closed'):(hindi?'खुला':'Open');
   return kind+' · '+status+' · '+format(r.start)+' – '+format(r.end);
 }).join('\n');
 const revised=feed.state.changes.some(c=>c.row.group===key&&c.row.stage===stage);
 return {...base,dates,summary:(feed.unavailable?(hindi?'पोर्टल उपलब्ध नहीं। पिछली जाँच: ':'Portal unavailable. Last checked: '):(hindi?'सरकारी समय-सारिणी की जाँच: ':'Timetable checked: '))+format(feed.state.checked),
   scope:revised?(hindi?'ऊपर चुने गए वर्ग और कक्षा की नवीनतम प्रकाशित आवेदन अवधि है।':'The application windows above apply to your selected class and category.'):base.scope,
   notice:revised?'https://scholarship.up.gov.in/':base.notice};
}
