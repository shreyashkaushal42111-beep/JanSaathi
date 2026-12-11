import {Component, OnInit, provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';
import {DatePipe} from '@angular/common';

type Language = 'en' | 'hi';
type ComplaintStatus = 'submitted' | 'progress' | 'resolved';
type AssistantStage = 'choose'|'scheme'|'report';
interface AssistantMessage { role:'assistant'|'citizen'; en:string; hi:string }
interface Category { id:string; icon:string; en:string; hi:string }
interface DemoScheme { id:string; category:string; titleEn:string; titleHi:string; benefitEn:string; benefitHi:string; forEn:string; forHi:string }
interface PlaceOption { id:string; englishName:string; hindiName:string|null; lgdCode:number|null; count?:number|null; type?:string|null }
interface Complaint { id:string; category:string; location:string; district?:string; tehsil?:string; locality?:string; localityType?:'town'|'village'; landmark?:string; details:string; photoName:string; photoData?:string; status:ComplaintStatus; createdAt:string; progressAt?:string; resolvedAt?:string }
interface Draft { category:string; districtId:string; tehsilId:string; localityId:string; placeMode:'town'|'village'; landmark:string; location:string; details:string; photoName:string; photoData?:string }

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
const emptyDraft = ():Draft => ({category:'',districtId:'',tehsilId:'',localityId:'',placeMode:'village',landmark:'',location:'',details:'',photoName:''});

@Component({selector:'jan-app',standalone:true,imports:[FormsModule,DatePipe],templateUrl:'./app.html'})
class App implements OnInit {
  language:Language='en'; selectedDistrictId=''; page='home'; step=1;
  readonly categories=categories; readonly allSchemes=schemes;
  districts:PlaceOption[]=[]; tehsils:PlaceOption[]=[]; towns:PlaceOption[]=[]; localities:PlaceOption[]=[]; directoryBusy=false; directoryError=''; villageSearch='';
  complaints:Complaint[]=[]; draft:Draft=emptyDraft(); lastCreated:Complaint|null=null; selectedComplaint:Complaint|null=null;
  selectedScheme:DemoScheme|null=null; selectedState='Uttar Pradesh'; selectedCategory='all'; schemeSearch=''; lookupId=''; lookupMessage=''; formError=''; photoName=''; copied=false;
  assistantOpen=false; assistantStage:AssistantStage='choose'; assistantMessages:AssistantMessage[]=[];

  ngOnInit() {
    try {
      const savedLanguage=localStorage.getItem('jansaathi-language');
      if(savedLanguage==='en'||savedLanguage==='hi') this.language=savedLanguage;
      this.selectedDistrictId=localStorage.getItem('jansaathi-district')||'';
      document.documentElement.lang=this.language;
      const saved=JSON.parse(localStorage.getItem('jansaathi-complaints')||'[]');
      if(Array.isArray(saved)) this.complaints=saved;
    } catch { this.complaints=[]; }
    void this.loadDistricts();
  }
  get visibleSchemes() {
    const q=this.schemeSearch.trim().toLowerCase();
    return this.allSchemes.filter(s=>(this.selectedState==='Uttar Pradesh')&&(this.selectedCategory==='all'||s.category===this.selectedCategory)&&(!q||`${s.titleEn} ${s.titleHi} ${s.benefitEn} ${s.benefitHi}`.toLowerCase().includes(q)));
  }
  t(en:string,hi:string) { return this.language==='en'?en:hi; }
  toggleLanguage() { this.language=this.language==='en'?'hi':'en'; localStorage.setItem('jansaathi-language',this.language); document.documentElement.lang=this.language; if(this.assistantOpen)this.speakLastAssistant(); }
  districtLabel(item:PlaceOption) { return this.language==='hi'?(item.hindiName||item.englishName):item.englishName; }
  get selectedDistrict() { return this.districts.find(x=>x.id===this.selectedDistrictId); }
  get visibleLocalities() { const q=this.villageSearch.trim().toLocaleLowerCase(); return this.localities.filter(x=>!q||`${x.englishName} ${x.hindiName||''} ${x.lgdCode||''}`.toLocaleLowerCase().includes(q)); }
  async loadDistricts() {
    this.directoryBusy=true; this.directoryError='';
    try { this.districts=await this.request<PlaceOption[]>('locations/up/districts'); }
    catch { this.directoryError=this.t('Could not load the UP district directory.','उत्तर प्रदेश की ज़िला सूची लोड नहीं हुई।'); }
    finally { this.directoryBusy=false; }
  }
  async request<T>(path:string):Promise<T> {
    const response=await fetch('/api/'+path);
    const payload=await response.text();
    const data=payload&&response.headers.get('content-type')?.includes('json')?JSON.parse(payload):null;
    if(!response.ok) throw new Error(data?.detail||this.t('Location list request failed.','स्थान सूची नहीं मिल सकी।'));
    return data as T;
  }
  setHeaderDistrict(id:string) { this.selectedDistrictId=id; localStorage.setItem('jansaathi-district',id); }
  focusDistrictPicker() { document.querySelector<HTMLSelectElement>('.city-picker select')?.focus(); window.scrollTo({top:0,behavior:'smooth'}); }
  selectedPlaceText() {
    const district=this.districts.find(x=>x.id===this.draft.districtId); const tehsil=this.tehsils.find(x=>x.id===this.draft.tehsilId); const place=this.localities.find(x=>x.id===this.draft.localityId);
    return [place?.englishName,this.draft.placeMode==='village'?tehsil?.englishName:null,district?.englishName,this.draft.landmark.trim()].filter(Boolean).join(', ');
  }
  async changeDraftDistrict(id:string) {
    this.draft.districtId=id; this.draft.tehsilId=''; this.draft.localityId=''; this.tehsils=[]; this.towns=[]; this.localities=[]; this.villageSearch=''; this.formError='';
    this.setHeaderDistrict(id);
    if(!id) return;
    this.directoryBusy=true; this.directoryError='';
    try {
      const [tehsils,towns]=await Promise.all([
        this.request<PlaceOption[]>(`locations/up/districts/${id}/tehsils`),
        this.request<PlaceOption[]>(`locations/up/districts/${id}/towns`)
      ]);
      this.tehsils=tehsils; this.towns=towns;
      if(this.draft.placeMode==='town') this.localities=towns;
    }
    catch { this.directoryError=this.t('Could not load local places for this district. Retry the list.','इस ज़िले की स्थान सूची लोड नहीं हुई। फिर कोशिश करें।'); }
    finally { this.directoryBusy=false; }
  }
  changePlaceMode(mode:'town'|'village') {
    this.draft.placeMode=mode; this.draft.localityId=''; this.draft.tehsilId=''; this.localities=[]; this.villageSearch=''; this.formError='';
    if(mode==='town') this.localities=this.towns;
  }
  async changeDraftTehsil(id:string) {
    this.draft.tehsilId=id; this.draft.localityId=''; this.localities=[]; this.villageSearch=''; this.formError='';
    if(!id) return;
    this.directoryBusy=true; this.directoryError='';
    try { this.localities=await this.request<PlaceOption[]>(`locations/up/tehsils/${id}/villages`); }
    catch { this.directoryError=this.t('Could not load villages for this tehsil. Retry the list.','इस तहसील के गाँव लोड नहीं हुए। सूची फिर लोड करें।'); }
    finally { this.directoryBusy=false; }
  }
  goHome() { this.page='home'; this.selectedComplaint=null; this.selectedScheme=null; window.scrollTo({top:0,behavior:'smooth'}); }
  openSchemes() { this.page='schemes'; this.selectedScheme=null; window.scrollTo({top:0,behavior:'smooth'}); }
  openComplaints() { this.page='complaints'; this.selectedComplaint=null; this.lookupMessage=''; window.scrollTo({top:0,behavior:'smooth'}); }
  openAssistant() {
    this.assistantOpen=true; this.assistantStage='choose';
    this.assistantMessages=[{role:'assistant',en:'Hello! I am your JanSaathi helper. Tap a big choice below. I can help you find a scheme, report a local problem, or check a complaint.',hi:'नमस्ते! मैं आपकी मदद के लिए हूँ। नीचे बड़ा विकल्प दबाएँ। योजना खोजनी है, समस्या बतानी है या शिकायत की स्थिति देखनी है?'}];
    this.speakLastAssistant();
  }
  closeAssistant() { this.assistantOpen=false; if('speechSynthesis' in window) window.speechSynthesis.cancel(); }
  private addAssistantReply(en:string,hi:string) { this.assistantMessages=[...this.assistantMessages,{role:'assistant',en,hi}]; this.speakLastAssistant(); }
  private addCitizenChoice(en:string,hi:string) { this.assistantMessages=[...this.assistantMessages,{role:'citizen',en,hi}]; }
  speakLastAssistant() {
    const message=[...this.assistantMessages].reverse().find(item=>item.role==='assistant');
    if(!message||!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(this.t(message.en,message.hi));
    utterance.lang=this.language==='hi'?'hi-IN':'en-IN';
    const voices=window.speechSynthesis.getVoices();
    const voice=voices.find(item=>item.lang.toLowerCase().startsWith(this.language==='hi'?'hi':'en-in'));
    if(voice) utterance.voice=voice;
    window.speechSynthesis.speak(utterance);
  }
  assistantChoose(intent:'scheme'|'report'|'track') {
    if(intent==='scheme') {
      this.addCitizenChoice('Find a scheme','योजना खोजनी है'); this.assistantStage='scheme';
      this.addAssistantReply('Who needs help? Choose student, farmer, or older person.','किसके लिए योजना चाहिए? विद्यार्थी, किसान या वरिष्ठ नागरिक चुनें।');
    } else if(intent==='report') {
      this.addCitizenChoice('Report a local problem','इलाके की समस्या बतानी है'); this.assistantStage='report';
      this.addAssistantReply('What is wrong? Choose road, water, cleaning, street light, or other.','क्या समस्या है? सड़क, पानी, सफाई, स्ट्रीट लाइट या अन्य चुनें।');
    } else {
      this.addCitizenChoice('Check complaint status','शिकायत की स्थिति देखनी है');
      this.addAssistantReply('Type the complaint number from your receipt, then tap Find.','अपनी रसीद पर लिखी शिकायत संख्या बॉक्स में लिखें, फिर खोजें दबाएँ।');
      this.closeAssistant(); this.openComplaints(); this.speakLastAssistant();
    }
  }
  assistantChooseScheme(category:'student'|'farmer'|'senior') {
    const en=category==='student'?'Student':category==='farmer'?'Farmer':'Older person';
    const hi=category==='student'?'विद्यार्थी':category==='farmer'?'किसान':'वरिष्ठ नागरिक';
    this.addCitizenChoice(en,hi); this.addAssistantReply('I am opening the sample scheme cards. Ask for help before applying.','मैं नमूना योजना कार्ड खोल रहा हूँ। आवेदन से पहले असली जानकारी ज़रूर जाँचें।'); this.selectedCategory=category; this.selectedState='Uttar Pradesh';
    this.assistantOpen=false; this.openSchemes(); this.speakLastAssistant();
  }
  assistantChooseReport(category:string) {
    const item=this.categories.find(option=>option.id===category); if(!item)return;
    this.addCitizenChoice(item.en,item.hi); this.addAssistantReply('I have chosen this problem type. Now choose your district and place.','समस्या चुन ली है। अब अपना ज़िला और जगह चुनें।'); this.startReport(); this.chooseCategory(category); this.step=2;
    this.assistantOpen=false; this.speakLastAssistant();
  }
  assistantBack() {
    this.assistantStage='choose';
    this.addAssistantReply('What would you like help with? Tap one option.','आपको किस काम में मदद चाहिए? एक विकल्प दबाएँ।');
  }
  startReport() { this.draft=emptyDraft(); this.photoName=''; this.formError=''; this.tehsils=[]; this.towns=[]; this.localities=[]; this.villageSearch=''; this.step=1; this.page='report'; if(this.selectedDistrictId) void this.changeDraftDistrict(this.selectedDistrictId); window.scrollTo({top:0,behavior:'smooth'}); }
  chooseCategory(id:string) { this.draft.category=id; this.formError=''; }
  nextStep() {
    this.formError='';
    if(this.step===1&&!this.draft.category) { this.formError=this.t('Choose a category to continue.','आगे बढ़ने के लिए एक श्रेणी चुनें।'); return; }
    if(this.step===2) {
      if(!this.draft.districtId) { this.formError='district'; return; }
      if(this.draft.placeMode==='village'&&!this.draft.tehsilId) { this.formError='tehsil'; return; }
      if(!this.draft.localityId) { this.formError='locality'; return; }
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
    const district=this.districts.find(x=>x.id===this.draft.districtId); const tehsil=this.tehsils.find(x=>x.id===this.draft.tehsilId); const locality=this.localities.find(x=>x.id===this.draft.localityId);
    if(!district||!locality||(this.draft.placeMode==='village'&&!tehsil)) { this.formError=this.t('Choose a district and place from the location lists.','स्थान सूची से ज़िला और जगह चुनें।'); this.step=2; return; }
    const place=[locality.englishName,this.draft.placeMode==='village'?tehsil?.englishName:null,district.englishName,'Uttar Pradesh'].filter(Boolean).join(', ');
    const report:Complaint={id:`JS-${datePart}-${random}`,category:this.draft.category,district:district.englishName,tehsil:tehsil?.englishName,locality:locality.englishName,localityType:this.draft.placeMode,landmark:this.draft.landmark.trim(),location:this.draft.landmark.trim()?`${this.draft.landmark.trim()}, ${place}`:place,details:this.draft.details.trim(),photoName:this.draft.photoName,photoData:this.draft.photoData,status:'submitted',createdAt:now.toISOString()};
    this.complaints=[report,...this.complaints];
    try { localStorage.setItem('jansaathi-complaints',JSON.stringify(this.complaints)); localStorage.setItem('jansaathi-district',district.id); this.setHeaderDistrict(district.id); }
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
