import {Component, OnInit, provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';
import {DatePipe} from '@angular/common';

type Language = 'en' | 'hi';
type ComplaintStatus = 'submitted' | 'progress' | 'resolved';
interface Category { id:string; icon:string; en:string; hi:string }
interface DemoScheme { id:string; category:string; titleEn:string; titleHi:string; benefitEn:string; benefitHi:string; forEn:string; forHi:string }
interface Complaint { id:string; category:string; location:string; details:string; photoName:string; photoData?:string; status:ComplaintStatus; createdAt:string; progressAt?:string; resolvedAt?:string }
interface Draft { category:string; location:string; details:string; photoName:string; photoData?:string }

const categories:Category[] = [
  {id:'road',icon:'↗',en:'Road',hi:'सड़क'}, {id:'water',icon:'◉',en:'Water',hi:'पानी'},
  {id:'sanitation',icon:'✦',en:'Sanitation',hi:'सफाई'}, {id:'streetlight',icon:'☼',en:'Street light',hi:'स्ट्रीट लाइट'},
  {id:'other',icon:'＋',en:'Other',hi:'अन्य'}
];
const schemes:DemoScheme[] = [
  {id:'student',category:'student',titleEn:'DEMO SCHEME: Student Support',titleHi:'डेमो योजना: विद्यार्थी सहायता',benefitEn:'An example listing for education-related support.',benefitHi:'शिक्षा से जुड़ी सहायता के लिए एक उदाहरण।',forEn:'Example profile: a student looking for education-related support.',forHi:'उदाहरण: शिक्षा से जुड़ी सहायता खोज रहा विद्यार्थी।'},
  {id:'farmer',category:'farmer',titleEn:'DEMO SCHEME: Farmer Services',titleHi:'डेमो योजना: किसान सेवा',benefitEn:'An example listing for information about farmer services.',benefitHi:'किसान सेवाओं की जानकारी के लिए एक उदाहरण।',forEn:'Example profile: a farmer exploring available public services.',forHi:'उदाहरण: उपलब्ध सार्वजनिक सेवाएँ देख रहा किसान।'},
  {id:'senior',category:'senior',titleEn:'DEMO SCHEME: Senior Citizen Help',titleHi:'डेमो योजना: वरिष्ठ नागरिक सहायता',benefitEn:'An example listing for senior citizen service information.',benefitHi:'वरिष्ठ नागरिक सेवाओं की जानकारी के लिए एक उदाहरण।',forEn:'Example profile: a senior citizen looking for service information.',forHi:'उदाहरण: सेवा की जानकारी खोज रहे वरिष्ठ नागरिक।'}
];
const emptyDraft = ():Draft => ({category:'',location:'',details:'',photoName:''});

@Component({selector:'jan-app',standalone:true,imports:[FormsModule,DatePipe],templateUrl:'./app.html'})
class App implements OnInit {
  language:Language='en'; city='Lucknow'; page='home'; step=1;
  readonly categories=categories; readonly allSchemes=schemes;
  complaints:Complaint[]=[]; draft:Draft=emptyDraft(); lastCreated:Complaint|null=null; selectedComplaint:Complaint|null=null;
  selectedScheme:DemoScheme|null=null; selectedState='Uttar Pradesh'; selectedCategory='all'; schemeSearch=''; lookupId=''; lookupMessage=''; formError=''; photoName=''; copied=false;

  ngOnInit() {
    try {
      const savedLanguage=localStorage.getItem('jansaathi-language');
      if(savedLanguage==='en'||savedLanguage==='hi') this.language=savedLanguage;
      this.city=localStorage.getItem('jansaathi-city')||'Lucknow';
      document.documentElement.lang=this.language;
      const saved=JSON.parse(localStorage.getItem('jansaathi-complaints')||'[]');
      if(Array.isArray(saved)) this.complaints=saved;
    } catch { this.complaints=[]; }
  }
  get visibleSchemes() {
    const q=this.schemeSearch.trim().toLowerCase();
    return this.allSchemes.filter(s=>(this.selectedState==='Uttar Pradesh')&&(this.selectedCategory==='all'||s.category===this.selectedCategory)&&(!q||`${s.titleEn} ${s.titleHi} ${s.benefitEn} ${s.benefitHi}`.toLowerCase().includes(q)));
  }
  t(en:string,hi:string) { return this.language==='en'?en:hi; }
  toggleLanguage() { this.language=this.language==='en'?'hi':'en'; localStorage.setItem('jansaathi-language',this.language); document.documentElement.lang=this.language; }
  saveCity(city:string) { this.city=city; localStorage.setItem('jansaathi-city',city); }
  goHome() { this.page='home'; this.selectedComplaint=null; this.selectedScheme=null; window.scrollTo({top:0,behavior:'smooth'}); }
  openSchemes() { this.page='schemes'; this.selectedScheme=null; window.scrollTo({top:0,behavior:'smooth'}); }
  openComplaints() { this.page='complaints'; this.selectedComplaint=null; this.lookupMessage=''; window.scrollTo({top:0,behavior:'smooth'}); }
  startReport() { this.draft=emptyDraft(); this.photoName=''; this.formError=''; this.step=1; this.page='report'; window.scrollTo({top:0,behavior:'smooth'}); }
  chooseCategory(id:string) { this.draft.category=id; this.formError=''; }
  nextStep() {
    this.formError='';
    if(this.step===1&&!this.draft.category) { this.formError=this.t('Choose a category to continue.','आगे बढ़ने के लिए एक श्रेणी चुनें।'); return; }
    if(this.step===2) {
      if(!this.draft.location.trim()) { this.formError='location'; return; }
      if(this.draft.details.trim().length<5) { this.formError='details'; return; }
    }
    this.step=Math.min(3,this.step+1); window.scrollTo({top:0,behavior:'smooth'});
  }
  async onPhoto(event:Event) {
    const input=event.target as HTMLInputElement; const file=input.files?.[0];
    this.formError=''; this.draft.photoData=undefined;
    if(!file) { this.draft.photoName=''; this.photoName=''; return; }
    if(!file.type.startsWith('image/')||file.size>1024*1024) { this.formError='photo'; input.value=''; return; }
    this.draft.photoName=file.name; this.photoName=file.name;
    const reader=new FileReader(); reader.onload=()=>this.draft.photoData=String(reader.result||''); reader.readAsDataURL(file);
  }
  submitReport() {
    const now=new Date();
    const datePart=`${String(now.getFullYear()).slice(-2)}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const random=String(Math.floor(Math.random()*9000)+1000);
    const report:Complaint={id:`JS-${datePart}-${random}`,category:this.draft.category,location:this.draft.location.trim(),details:this.draft.details.trim(),photoName:this.draft.photoName,photoData:this.draft.photoData,status:'submitted',createdAt:now.toISOString()};
    this.complaints=[report,...this.complaints];
    try { localStorage.setItem('jansaathi-complaints',JSON.stringify(this.complaints)); localStorage.setItem('jansaathi-city',this.city); }
    catch { this.complaints=this.complaints.filter(c=>c.id!==report.id); this.formError=this.t('Device storage is full. Remove a large photo and try again.','डिवाइस की जगह भर गई है। बड़ी फोटो हटाकर फिर कोशिश करें।'); return; }
    this.lastCreated=report; this.page='success'; this.step=1; window.scrollTo({top:0,behavior:'smooth'});
  }
  showComplaint(item:Complaint) { this.selectedComplaint=item; this.lookupMessage=''; this.page='complaints'; window.scrollTo({top:0,behavior:'smooth'}); }
  lookupComplaint() {
    const id=this.lookupId.trim().toUpperCase(); const item=this.complaints.find(c=>c.id.toUpperCase()===id);
    if(item) { this.showComplaint(item); return; }
    this.lookupMessage=this.t('No report found for that ID on this device. Check the ID and try again.','इस डिवाइस पर इस ID की रिपोर्ट नहीं मिली। ID जाँचकर फिर कोशिश करें।');
  }
  categoryName(id:string) { const c=this.categories.find(x=>x.id===id); return c?this.t(c.en,c.hi):id; }
  iconFor(id:string) { return this.categories.find(x=>x.id===id)?.icon||'•'; }
  schemeCategoryName(id:string) { return this.t(id==='student'?'Students':id==='farmer'?'Farmers':'Senior citizens',id==='student'?'विद्यार्थी':id==='farmer'?'किसान':'वरिष्ठ नागरिक'); }
  schemeIcon(id:string) { return id==='student'?'▤':id==='farmer'?'♧':'♡'; }
  statusName(status:ComplaintStatus) { return status==='resolved'?this.t('Resolved','समाधान हुआ'):status==='progress'?this.t('Work in progress','काम जारी है'):this.t('Reported','दर्ज हुई'); }
  schemeTitle(s:DemoScheme) { return this.t(s.titleEn,s.titleHi); }
  schemeBenefit(s:DemoScheme) { return this.t(s.benefitEn,s.benefitHi); }
  copyId() { if(!this.lastCreated)return; void navigator.clipboard?.writeText(this.lastCreated.id); this.copied=true; setTimeout(()=>this.copied=false,1600); }
}
bootstrapApplication(App,{providers:[provideZoneChangeDetection()]}).catch(console.error);
