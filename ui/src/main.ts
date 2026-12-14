import {publishedWindow,type ScholarshipFeed,categories,stages,forStudent,classStage,type Stage} from './up-scholarship';
import {NgTemplateOutlet} from '@angular/common';
import {districtSites,districtLabels} from './district-sites';
import {Component, HostListener, OnInit, provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';
import {filterSchemes, schemes, type Scheme} from './scheme-data';
import {sandilaWinners2023, type WardWinner2023} from './sandila-wards';

type Language='en'|'hi';
interface Place {id:string;englishName:string;hindiName:string|null;lgdCode:number|null;type?:string|null}
interface GramContact {id:string;block:string;name:string;pradhanName:string;pradhanMobile:string|null;secretaryName:string;secretaryMobile:string|null;womenWardMembers:number|null;menWardMembers:number|null;source:string}
interface DistrictContact {district:string;contactName:string;mobile:string;role:string;source:string}
const issueTypes=[{id:'road',icon:'↗',en:'Road',hi:'सड़क'},{id:'water',icon:'◉',en:'Water',hi:'पानी'},{id:'clean',icon:'✦',en:'Waste / cleaning',hi:'कचरा / सफाई'},{id:'light',icon:'☼',en:'Street light',hi:'स्ट्रीट लाइट'},{id:'other',icon:'＋',en:'Something else',hi:'अन्य समस्या'}];
@Component({selector:'jan-app',standalone:true,imports:[FormsModule,NgTemplateOutlet],templateUrl:'./app.html'})
class App implements OnInit {
 language:Language='en';page='home';localStep=1;districtId='';districts:Place[]=[];tehsils:Place[]=[];towns:Place[]=[];gramPanchayats:GramContact[]=[];panchayatContacts:DistrictContact[]=[];busy=false;error='';retryableError=false;mode:'town'|'village'='town';townId='';wardId='';tehsilId='';gramId='';issue='';scheme:Scheme|null=null;schemeSearch='';suggestionsOpen=false;activeSuggestion=0;helperOpen=false;helperText='';helperInput='';helperMessages:{text:string;from:'bot'|'citizen'}[]=[];
 readonly types=issueTypes;readonly allSchemes=schemes;


 scheduleFeed?:ScholarshipFeed;private poll?:number;private fetchingSchedule=false;
 async refreshSchedule(){
   if(this.fetchingSchedule)return;
   this.fetchingSchedule=true;
   try{this.scheduleFeed=await this.get<ScholarshipFeed>('scholarship/windows');}
   catch{if(this.scheduleFeed)this.scheduleFeed={...this.scheduleFeed,unavailable:true};}
   finally{this.fetchingSchedule=false;}
 }
 ngOnDestroy(){clearInterval(this.poll);}
 groupName(key:string){const c=categories.find(v=>v.key===key);return c?this.t(c.label[0],c.label[1]):key;}
 noticesOpen=false;newsBusy=false;newsFailed=false;news:{title:string;date:string;link:string}[]=[];
 readonly kamal=schemes.find(s=>s.id==='kamal')!;
 async notifications(){
   this.noticesOpen=!this.noticesOpen;if(!this.noticesOpen)return;
   void this.refreshSchedule();this.newsBusy=true;this.newsFailed=false;this.news=[];
   try{const rows=await this.get<typeof this.news>('civic-advice/updates?hindi='+(this.language==='hi'));this.news=rows.filter(n=>!/kamal|कमल/i.test(n.title));}
   catch{this.newsFailed=true;}finally{this.newsBusy=false;}
 }
 openKamal(){this.noticesOpen=false;this.openSchemes();this.openScheme(this.kamal);}
 officer?:{role:string;phone:string;source:string};officerLoading=false;private officerRequest=0;
 async loadOfficer(service:string){
   const request=++this.officerRequest,d=this.selectedDistrict;this.officer=undefined;this.officerLoading=false;if(!d)return;
   this.officerLoading=true;
   try{const record=await this.get<NonNullable<typeof this.officer>>('civic-advice/officers?district='+encodeURIComponent(d.englishName)+'&service='+service);if(request===this.officerRequest)this.officer=record;}
   catch{if(request===this.officerRequest)this.officer={role:'',phone:'',source:'https://'+districtSites[d.englishName]+'/'};}
   finally{if(request===this.officerRequest)this.officerLoading=false;}
 }
 voter(q:string){
   this.chatTopic=undefined;this.inWards=false;
   const options=[
     ['New registration','नया पंजीकरण','An eligible Indian citizen aged 18 or above can use Form 6 for first registration at their ordinary residence.','18 साल या अधिक उम्र के पात्र भारतीय नागरिक पहली बार अपने सामान्य निवास पर नाम जोड़ने के लिए फॉर्म 6 भरें।'],
     ['Correct or move','सुधार या पता बदलें','For a correction, change of residence or replacement voter card, use Form 8.','नाम में सुधार, पता बदलने या नया कार्ड लेने के लिए फॉर्म 8 भरें।'],
     ['Search or track','नाम या स्थिति देखें','Use Search in Electoral Roll to find your polling station. Track an application with its reference number.','मतदाता सूची में नाम और मतदान केंद्र खोजें। आवेदन की स्थिति संदर्भ संख्या से देखें।'],
     ['Report a deletion','नाम हटाने का अनुरोध','For a death, duplicate entry or objection, read Form 7 and submit the grounds to the Electoral Registration Officer.','मृत्यु, दोहरी प्रविष्टि या आपत्ति के लिए फॉर्म 7 पढ़ें और कारण निर्वाचक रजिस्ट्रीकरण अधिकारी को दें।']
   ];
   const index=/form ?7|delete|death|मृत्यु|हटाने/.test(q)?3:/form ?8|correct|shift|address|sudhar|सुधार|पता/.test(q)?1:/track|status|list|booth|सूची|स्थिति|नाम नहीं/.test(q)?2:/form ?6|new|नया|जोड़/.test(q)?0:-1;
   this.reply((index<0?this.t('What voter service do you need?','मतदाता सूची या कार्ड में क्या मदद चाहिए?'):this.t(options[index][2],options[index][3]))+'\n'+this.t('Call 1950 for your BLO or election office.','अपने बीएलओ या चुनाव कार्यालय के लिए 1950 मिलाएँ।'));
   this.links=[{title:this.t('Voter helpline · 1950','मतदाता हेल्पलाइन · 1950'),url:'tel:1950'},{title:this.t('Election Commission portal','निर्वाचन आयोग पोर्टल'),url:'https://voters.eci.gov.in/'}];
   this.choices=options.map((o,i)=>({title:this.t(o[0],o[1]),act:()=>this.voter(['new','correct','track','delete'][i])}));void this.loadOfficer('voter');
 }

 get studentWindow(){return this.scheme?.id.startsWith('up-')&&this.studentStage&&this.studentGroup?publishedWindow(this.studentStage,this.studentGroup,this.language==='hi',this.scheduleFeed):undefined;}
 readonly scholarshipGroups=categories;readonly scholarshipStages=stages;
 studentStage:Stage|''='';studentGroup='';chatStage:Stage|undefined;chatGroup='';
 setStudent(stage:Stage|'',group:string){
   if(!this.scheme)return;
   this.studentStage=stage;this.studentGroup=group;
   const base=schemes.find(s=>s.id===this.scheme!.id)!;
   this.scheme=stage&&group?forStudent(base,stage,group):base;
 }
 scholarshipChat(base:Scheme,q:string,stage?:Stage,group=''){
   this.chatTopic=base;this.chatStage=stage;this.chatGroup=group;
   if(!stage){this.reply(this.t('Which class or course are you in?','आप किस कक्षा या पाठ्यक्रम में हैं?'));this.choices=(['inter','higher'] as Stage[]).map(k=>({title:this.t(...stages[k]),act:()=>this.scholarshipChat(base,'',k,group)}));return;}
   if(!group){this.reply(this.t('Which scholarship category should I check?','किस वर्ग की छात्रवृत्ति देखनी है?'));this.choices=categories.map(c=>({title:this.t(c.label[0],c.label[1]),act:()=>this.scholarshipChat(base,'',stage,c.key)}));return;}
   this.guide(forStudent(base,stage,group),q);
 }
 ngOnInit(){void this.refreshSchedule();this.poll=window.setInterval(()=>void this.refreshSchedule(),60000);const language=localStorage.getItem('jansaathi-language');if(language==='hi'||language==='en')this.language=language;this.districtId=localStorage.getItem('jansaathi-district')||'';document.documentElement.lang=this.language;
  // Remove the earlier prototype's fake, device-only complaint records and selection state.
  localStorage.removeItem('jansaathi-complaints');localStorage.removeItem('jansaathi-last-complaint');void this.loadDistricts();}
 t(en:string,hi:string){return this.language==='en'?en:hi;} toggleLanguage(){this.language=this.language==='en'?'hi':'en';localStorage.setItem('jansaathi-language',this.language);document.documentElement.lang=this.language;}
 districtName(p:Place){return this.language==='hi'?(p.hindiName||p.englishName):p.englishName;} placeType(p:Place){if(this.language==='en')return p.type||'';return ({'Nagar Nigam':'नगर निगम','Nagar Palika Parishad':'नगर पालिका परिषद','Nagar Panchayat':'नगर पंचायत'} as Record<string,string>)[p.type||'']||p.type||'';} async get<T>(path:string):Promise<T>{const r=await fetch('/api/'+path);if(!r.ok)throw new Error('Directory unavailable');return await r.json() as T;}
 async loadDistricts(){this.busy=true;this.error='';this.retryableError=false;try{this.districts=await this.get<Place[]>('locations/up/districts');if(this.districtId)await this.selectDistrict(this.districtId);}catch{this.error=this.t('Location lists could not be loaded. Try again.','स्थान सूची नहीं खुली। फिर कोशिश करें।');this.retryableError=true;}finally{this.busy=false;}}
 async selectDistrict(id:string){if(id!==this.districtId){this.officerRequest++;this.officer=undefined;this.officerLoading=false;this.inWards=false;this.chatWards=[];this.helperMessages=[];this.choices=[];this.links=[];this.chatTopic=undefined;}this.districtId=id;this.localStep=1;this.issue='';this.wardId='';localStorage.setItem('jansaathi-district',id);this.tehsils=[];this.towns=[];this.gramPanchayats=[];this.townId='';this.tehsilId='';this.gramId='';if(!id)return;this.busy=true;this.error='';this.retryableError=false;const blocks=this.mode==='village'?this.get<Place[]>(`locations/up/districts/${id}/blocks`):Promise.resolve([] as Place[]);const [tehsils,towns]=await Promise.allSettled([blocks,this.placesFor(id)]);if(id!==this.districtId)return;if(tehsils.status==='fulfilled')this.tehsils=tehsils.value;if(towns.status==='fulfilled')this.towns=towns.value;else{this.error=this.t('Town list could not be loaded. Retry below.','कस्बों की सूची नहीं खुली। नीचे फिर कोशिश करें।');this.retryableError=true;}if(tehsils.status==='rejected'&&this.mode==='village'){this.error=this.t('Block list could not be loaded. Retry below.','विकासखंडों की सूची नहीं खुली। फिर कोशिश करें।');this.retryableError=true;}this.busy=false;}
 key(v:string){return v.toLowerCase().replace(/[^a-z0-9]/g,'');} async setMode(mode:'town'|'village'){this.mode=mode;this.error='';this.retryableError=false;this.townId='';this.wardId='';this.tehsilId='';this.gramId='';this.gramPanchayats=[];if(mode==='village'&&this.districtId){this.busy=true;const [blocks,contacts]=await Promise.allSettled([this.tehsils.length?Promise.resolve(this.tehsils):this.get<Place[]>(`locations/up/districts/${this.districtId}/blocks`),this.panchayatContacts.length?Promise.resolve(this.panchayatContacts):this.get<DistrictContact[]>('locations/up/panchayat-contacts')]);if(blocks.status==='fulfilled')this.tehsils=blocks.value;else{this.error=this.t('Block list could not be loaded.','विकासखंडों की सूची नहीं खुली।');this.retryableError=true;}if(contacts.status==='fulfilled')this.panchayatContacts=contacts.value;this.busy=false;}}
 async selectTehsil(id:string){this.tehsilId=id;this.gramId='';this.gramPanchayats=[];if(!id)return;this.busy=true;this.error='';this.retryableError=false;try{this.gramPanchayats=await this.get<GramContact[]>(`locations/up/districts/${this.districtId}/blocks/${id}/gram-panchayats`)}catch{this.error=this.t('Gram Panchayat list could not be loaded. Retry below.','ग्राम पंचायत सूची नहीं खुली। नीचे फिर कोशिश करें।');this.retryableError=true;}finally{this.busy=false;}}
 async retryLocalData(){if(this.mode==='village'&&this.localStep===3&&this.tehsilId){await this.selectTehsil(this.tehsilId);return;}if(this.mode==='village'&&this.localStep===2&&this.districtId){this.busy=true;this.error='';try{this.tehsils=await this.get<Place[]>(`locations/up/districts/${this.districtId}/blocks`)}catch{this.error=this.t('Block list could not be loaded. Retry below.','विकासखंडों की सूची नहीं खुली। फिर कोशिश करें।');this.retryableError=true;}finally{this.busy=false;}return;}if(this.mode==='town'&&this.localStep===2&&this.districtId){this.busy=true;this.error='';try{this.towns=await this.placesFor(this.districtId)}catch{this.error=this.t('Town list could not be loaded. Retry below.','कस्बों की सूची नहीं खुली। फिर कोशिश करें।');this.retryableError=true;}finally{this.busy=false;}return;}if(this.districtId)await this.selectDistrict(this.districtId);else await this.loadDistricts();}
  get selectedDistrict(){return this.districts.find(x=>x.id===this.districtId);}get selectedTown(){return this.towns.find(x=>x.id===this.townId);}get selectedGram(){return this.gramPanchayats.find(x=>x.id===this.gramId);}get selectedType(){return this.types.find(x=>x.id===this.issue);}get selectedDepartmentContact(){const district=this.selectedDistrict;if(!district)return undefined;const key=this.key(district.englishName);return this.panchayatContacts.find(contact=>this.key(contact.district)===key);}get pensionSourceUrl(){return this.selectedDistrict?.englishName==='Hardoi'?'https://hardoi.nic.in/service/integrated-pension-portal/':this.selectedDistrict&&districtSites[this.selectedDistrict.englishName]?'https://'+districtSites[this.selectedDistrict.englishName]+'/':'https://sspy-up.gov.in/';}get pensionSourceLabel(){return this.selectedDistrict?.englishName==='Hardoi'?this.t('Hardoi district pension information','हरदोई ज़िला पेंशन जानकारी'):this.selectedDistrict&&districtSites[this.selectedDistrict.englishName]?this.districtName(this.selectedDistrict)+' · '+this.t('District website','ज़िला वेबसाइट'):this.t('Uttar Pradesh pension portal','उत्तर प्रदेश पेंशन पोर्टल');}private wardLoad?:Promise<void>;
 private wardsByTown=new Map<string,WardWinner2023[]>();
 private townsByDistrict=new Map<string,Place[]>();
 private districtKey(name:string){return name.normalize('NFD').replace(/[़\s]/g,'');}

 private async loadWardDirectory(){
   const response=await fetch('/wards-2023.json');
   if(!response.ok)throw Error('Ward directory unavailable');
   const rows:string[][]=await response.json();
   const types:Record<string,string>={'8':'Nagar Nigam','10':'Nagar Palika Parishad','12':'Nagar Panchayat'};
   for(const [district,role,town,ward,area,name,party,phone] of rows){
     const id=[district,role,town].join('|');
     if(!this.wardsByTown.has(id)){
       this.wardsByTown.set(id,[]);
       const key=this.districtKey(district);
       const list=this.townsByDistrict.get(key)||[];
       list.push({id,englishName:town,hindiName:town,lgdCode:null,type:types[role]});
       this.townsByDistrict.set(key,list);
     }
     this.wardsByTown.get(id)!.push({ward,area,name,partyEn:party,partyHi:party,phone});
   }
   for(const list of this.wardsByTown.values())list.sort((a,b)=>Number(a.ward)-Number(b.ward));
 }
 async placesFor(id:string){
   const district=this.districts.find(p=>p.id===id);
   if(!district)return [];
   this.wardLoad??=this.loadWardDirectory().catch(()=>{this.wardLoad=undefined});
   await this.wardLoad;
   const published=this.townsByDistrict.get(this.districtKey(districtLabels[district.englishName]||district.hindiName||''));
   if(published?.length)return published;
   return this.get<Place[]>('locations/up/districts/'+id+'/towns');
 }
 wardRecords(d:Place|undefined,p:Place|undefined):WardWinner2023[]{
   if(!d||!p)return [];
   return this.wardsByTown.get(p.id)??(d.englishName==='Hardoi'&&p.englishName==='Sandila'?sandilaWinners2023:[]);
 }
 get wardWinners(){return this.wardRecords(this.selectedDistrict,this.selectedTown);} get selectedWardWinner(){return this.wardWinners.find(winner=>winner.ward===this.wardId);}get visibleSchemes(){return filterSchemes(this.allSchemes,this.schemeSearch);}get schemeSuggestions(){return this.suggestionsOpen&&this.schemeSearch.trim().length>=2?this.visibleSchemes.slice(0,5):[];}
  updateSchemeSearch(value:string){this.schemeSearch=value;this.activeSuggestion=0;this.suggestionsOpen=true;}
  showSchemeSuggestions(){this.suggestionsOpen=true;if(this.activeSuggestion<0)this.activeSuggestion=0;}
  clearSchemeSearch(){this.schemeSearch='';this.suggestionsOpen=false;this.activeSuggestion=-1;document.querySelector<HTMLInputElement>('.scheme-search input')?.focus();}
  schemeSearchKeydown(event:KeyboardEvent){const count=this.schemeSuggestions.length;if(event.key==='ArrowDown'&&count){event.preventDefault();this.activeSuggestion=(this.activeSuggestion+1)%count;}else if(event.key==='ArrowUp'&&count){event.preventDefault();this.activeSuggestion=(this.activeSuggestion-1+count)%count;}else if(event.key==='Enter'&&count){event.preventDefault();this.openScheme(this.schemeSuggestions[Math.min(this.activeSuggestion,count-1)]);}else if(event.key==='Escape'){this.suggestionsOpen=false;this.activeSuggestion=-1;}}
 focusDistrict(){document.querySelector<HTMLSelectElement>('.city-picker select')?.focus();}
 openHome(){this.page='home';this.scheme=null;this.error='';this.retryableError=false;}openLocalHelp(){this.page='local';this.localStep=1;this.issue='';this.scheme=null;this.error='';this.retryableError=false;}openSchemes(){this.page='schemes';this.scheme=null;this.error='';this.retryableError=false;this.suggestionsOpen=false;}openScheme(item:Scheme){this.studentStage=item.id==='up-pre'?'pre':'';this.studentGroup='';void this.loadOfficer(item.id==='old-age-pension'?'pension':'district');this.scheme=item;this.suggestionsOpen=false;this.speak(this.t(item.benefitEn,item.benefitHi));}callNumber(number:string){return `tel:${number.replace(/\D/g,'')}`;}get localHelpReady(){return this.localStep===5&&!!this.districtId&&(this.mode==='town'?!!this.townId:!!this.gramId)&&!!this.issue;}
  get areaName(){const town=this.selectedTown;return this.mode==='town'?(town?this.districtName(town):undefined):this.selectedGram?.name;}get isMunicipal(){return this.mode==='town'&&!!this.selectedTown;}
  nextLocalStep(){if(this.localStep===1){if(!this.districtId){this.error=this.t('Choose your district first.','पहले अपना ज़िला चुनें।');this.retryableError=false;return;}this.localStep=2;return;}if(this.localStep===2){if(this.mode==='town'&&!this.townId){this.error=this.t('Choose your town from the list.','सूची से अपना कस्बा चुनें।');this.retryableError=false;return;}if(this.mode==='village'&&!this.tehsilId){this.error=this.t('Choose your block.','अपना विकासखंड चुनें।');this.retryableError=false;return;}this.localStep=3;return;}if(this.localStep===3){if(this.mode==='village'&&!this.gramId){this.error=this.t('Choose your Gram Panchayat.','अपनी ग्राम पंचायत चुनें।');this.retryableError=false;return;}if(this.mode==='town'&&this.wardWinners.length>0&&!this.wardId){this.error=this.t('Choose your ward to see its representative.','अपने वार्ड का प्रतिनिधि देखने के लिए वार्ड चुनें।');this.retryableError=false;return;}this.localStep=4;return;}if(this.localStep===4){if(!this.issue){this.error=this.t('Choose the problem.','समस्या चुनें।');this.retryableError=false;return;}this.localStep=5;void this.loadOfficer(this.mode);return;}this.error='';this.retryableError=false;}
  chooseIssue(id:string){this.issue=id;this.error='';this.retryableError=false;const type=this.types.find(x=>x.id===id);if(type)this.speak(this.t(`You chose ${type.en}.`,`आपने ${type.hi} चुना है।`));}
  backLocalStep(){this.error='';this.retryableError=false;if(this.localStep>1)this.localStep--;else this.openHome();}
 speakPrompt(){if(this.page==='local'){if(this.localStep===5&&this.selectedGram){const g=this.selectedGram;const en='Gram Pradhan '+g.pradhanName+'. Phone '+(g.pradhanMobile||'not listed')+'. Panchayat Secretary '+g.secretaryName+'. Phone '+(g.secretaryMobile||'not listed')+'.';const hi='ग्राम प्रधान '+g.pradhanName+'। मोबाइल '+(g.pradhanMobile||'दर्ज नहीं')+'। पंचायत सचिव '+g.secretaryName+'। मोबाइल '+(g.secretaryMobile||'दर्ज नहीं')+'।';this.speak(this.t(en,hi));return;}if(this.localStep===5&&this.selectedTown){const w=this.selectedWardWinner;this.speak([this.districtName(this.selectedTown),w?this.t('Ward','वार्ड')+' '+w.ward+' · '+w.name+' · '+(w.phone||''):''].filter(Boolean).join('. '));return;}const prompts:Record<number,[string,string]>={1:this.selectedDistrict?['Tell us if you live in a town or a village.','बताएं कि आप कस्बे में रहते हैं या गाँव में।']:['First choose your district from the top menu, then choose town or village.','पहले ऊपर के मेन्यू में ज़िला चुनें, फिर कस्बा या गाँव चुनें।'],2:this.mode==='town'?['Choose your town from the list.','सूची से अपना कस्बा चुनें।']:['Choose your block.','अपना विकासखंड चुनें।'],3:this.mode==='village'?['Choose your Gram Panchayat.','अपनी ग्राम पंचायत चुनें।']:['Choose your municipal ward.','अपना नगर वार्ड चुनें।'],4:['Choose the problem you need help with.','जिस समस्या में मदद चाहिए, उसे चुनें।']};const p=prompts[this.localStep];this.speak(this.t(p[0],p[1]));return;}if(this.page==='schemes'&&this.scheme){const s=this.scheme;const en=[s.en,s.benefitEn,s.forEn,s.documentsEn||'Documents are examples; check the official list.',s.stepsEn||'This is a demonstration guide.'].join('. ');const hi=[s.hi,s.benefitHi,s.forHi,s.documentsHi||'दस्तावेज़ केवल उदाहरण हैं; सरकारी सूची जाँचें।',s.stepsHi||'यह नमूना जानकारी है।'].join('। ');this.speak(this.t(en,hi));return;}this.speak(this.page==='schemes'?this.t('Choose a scheme to hear its eligibility and next steps.','पात्रता और आवेदन का तरीका सुनने के लिए योजना चुनें।'):this.t('Choose schemes or local help. Tap the speaker to hear each step.','योजना या स्थानीय मदद चुनें। हर कदम सुनने के लिए आवाज़ का बटन दबाएँ।'));}
 chatTopic?:Scheme;
 links:{title:string;url:string}[]=[];
 choices:{title:string;act:()=>void}[]=[];
 pending=false;
 startHelper(){this.helperOpen=true;if(!this.helperMessages.length)this.welcome();}
 reply(answer:string){
   this.helperMessages.push({from:'bot',text:answer});this.helperText=answer;this.links=[];this.choices=[];
   requestAnimationFrame(()=>{const box=document.querySelector('.assistant-chat');if(box)box.scrollTop=box.scrollHeight;});
 }
 pick(c:{title:string;act:()=>void}){this.helperMessages.push({from:'citizen',text:c.title});c.act();}
 welcome(){
   this.chatTopic=undefined;this.reply(this.t('Ask about a scheme, a ward councillor or a Gram Pradhan.','योजना, सभासद या ग्राम प्रधान के बारे में पूछें।'));
   this.choices=[{title:this.t('Schemes','योजनाएँ'),act:()=>this.catalog()},{title:this.t('Local contacts','स्थानीय संपर्क'),act:()=>this.localChat()}];
 }
 catalog(){this.reply(this.t('Which scheme?','कौन सी योजना?'));this.choices=this.allSchemes.map(s=>({title:this.t(s.en,s.hi),act:()=>this.guide(s,'')}));}
 guide(s:Scheme,q:string){
   if(s.id.startsWith('up-')&&!s.phone){this.scholarshipChat(s,q,s.id==='up-pre'?'pre':classStage(q),categories.find(c=>c.match.test(q))?.key);return;}
   this.chatTopic=s;void this.loadOfficer(s.id==='old-age-pension'?'pension':'district');
   let info=[this.t(s.benefitEn,s.benefitHi),this.t('Eligibility','पात्रता')+' · '+this.t(s.forEn,s.forHi),this.t('Apply','आवेदन')+' · '+this.t(s.stepsEn||'',s.stepsHi||'')].join('\n');
   if(/document|paper|kagaz|काग|दस्तावेज/i.test(q))info=this.t(s.documentsEn||'Sample: identity and supporting proof.',s.documentsHi||'उदाहरण: पहचान और संबंधित प्रमाण।');
   else if(/apply|आवेदन|avedan/i.test(q))info=this.t(s.stepsEn||'This sample has no application form.',s.stepsHi||'इस नमूने का आवेदन फॉर्म नहीं है।');
   else if(/eligib|who|पात्र|किसके|योग्य/i.test(q))info=this.t(s.forEn,s.forHi);
   const window=s.id.startsWith('up-')&&this.chatStage?publishedWindow(this.chatStage,this.chatGroup,this.language==='hi',this.scheduleFeed):undefined;
   if(window){const schedule=[window.summary,window.dates,window.scope,window.track].join('\n');info=/date|deadline|status|open|closed|renewal|fresh|last|kab|tarikh|तारीख|स्थिति|खुल|बंद|आखिरी|अंतिम/.test(q)?schedule:info+'\n'+schedule;}
   this.reply((s.isDemo?this.t('Demo · ','डेमो · '):'')+this.t(s.en,s.hi)+'\n'+info);
   if(s.id.startsWith('up-'))this.links.push({title:this.t('Department directory','विभागीय संपर्क सूची'),url:'https://scholarship.up.gov.in/Contactus.aspx'});if(s.phone&&s.office)this.links.push({title:this.t(...s.office)+' · '+s.phone,url:this.callNumber(s.phone)});if(s.sourceUrl)this.links.push({title:this.t('Read source','स्रोत पढ़ें'),url:s.sourceUrl});if(s.applyUrl)this.links.push({title:this.t('Application portal','आवेदन पोर्टल'),url:s.applyUrl});
   if(s.id==='old-age-pension'&&this.selectedDistrict)this.links.push({title:this.pensionSourceLabel,url:this.pensionSourceUrl});
   if(window)this.links.push({title:this.t('Fresh login · status','Fresh लॉगिन · स्थिति'),url:window.freshUrl},{title:this.t('Renewal login · status','Renewal लॉगिन · स्थिति'),url:window.renewUrl},{title:this.t('Deadline reference','तारीख का संदर्भ'),url:window.notice});
   this.choices=[['Eligibility','पात्रता'],['Documents','दस्तावेज़'],['How to apply','आवेदन कैसे करें']].map(([en,hi])=>({title:this.t(en,hi),act:()=>this.guide(s,en)}));
 }
 async directory<T>(path:string,prompt:string,label:(v:T)=>string,next:(v:T)=>void){
   this.pending=true;this.reply(this.t('Loading directory…','सूची खुल रही है…'));
   try{const rows=path.endsWith("/towns")?await this.placesFor(path.split("/").at(-2)!) as T[]:await this.get<T[]>(path);this.reply(rows.length?prompt:this.t('No records listed here.','यहाँ रिकॉर्ड उपलब्ध नहीं है।'));this.choices=rows.map(v=>({title:label(v),act:()=>next(v)}));}
   catch{this.reply(this.t('Directory unavailable. Try again.','सूची नहीं खुली। फिर कोशिश करें।'));this.choices=[{title:this.t('Retry','फिर कोशिश करें'),act:()=>this.directory(path,prompt,label,next)}];}
   finally{this.pending=false;}
 }
 localChat(district=this.selectedDistrict){
   this.chatTopic=undefined;
   const districts=()=>this.directory<Place>('locations/up/districts',this.t('Choose district','ज़िला चुनें'),d=>this.districtName(d),area);
   const area=(d:Place)=>{
     const base='locations/up/districts/'+encodeURIComponent(d.id);
     this.reply(this.districtName(d)+' · '+this.t('Town or village?','कस्बा या गाँव?'));
     this.choices=[{title:this.t('Town','कस्बा'),act:()=>this.directory<Place>(base+'/towns',this.t('Choose town','कस्बा चुनें'),p=>this.districtName(p),p=>{
       this.chatWards=this.wardRecords(d,p);this.chatTown=p.englishName;if(this.chatWards.length){this.wards('');return;}
       this.reply(this.placeType(p)+' '+this.districtName(p)+' · '+this.t('Use the municipal directory for contacts.','संपर्क के लिए नगर निकाय सूची देखें।'));this.links=[{title:this.t('Municipal directory','नगर निकाय सूची'),url:'https://localbodies.up.nic.in/listnn.htm'}];
     })},{title:this.t('Village','गाँव'),act:()=>this.directory<Place>(base+'/blocks',this.t('Choose block','विकासखंड चुनें'),p=>this.districtName(p),p=>this.directory<GramContact>(base+'/blocks/'+encodeURIComponent(p.id)+'/gram-panchayats',this.t('Choose Gram Panchayat','ग्राम पंचायत चुनें'),g=>g.name,g=>{
       this.reply([g.name,this.t('Gram Pradhan','ग्राम प्रधान')+' · '+g.pradhanName+' '+(g.pradhanMobile||''),this.t('Secretary','सचिव')+' · '+g.secretaryName+' '+(g.secretaryMobile||'')].join('\n'));
       this.links=[{title:this.t('Official roster','सरकारी सूची'),url:g.source}];if(g.pradhanMobile)this.links.push({title:this.t('Call Pradhan','प्रधान को फ़ोन करें'),url:this.callNumber(g.pradhanMobile)});
     }))},{title:this.t('Change district','ज़िला बदलें'),act:districts}];
   };
   if(district)area(district);else districts();
 }
 chatWards:WardWinner2023[]=[];chatTown="";inWards=false;
 wards(q:string){
   this.inWards=true;this.chatTopic=undefined;
   const number=q.match(/\d+/)?.[0];const winner=this.chatWards.find(w=>w.ward===number);
   if(winner){this.reply(this.chatTown+' · '+this.t('Ward ','वार्ड ')+winner.ward+' · '+winner.area+'\n2023 · '+winner.name+' · '+this.t(winner.partyEn,winner.partyHi)+'\n'+winner.phone);
     this.links=[{title:this.t('Election record','चुनाव रिकॉर्ड'),url:'https://sec.up.nic.in/site/NewWinnerList2023.aspx'}];if(winner.phone)this.links.unshift({title:this.t('Call','फ़ोन करें'),url:this.callNumber(winner.phone)});return;}
   this.reply(number?this.t('No record for this ward. Choose a listed ward.','इस वार्ड का रिकॉर्ड नहीं मिला। सूची से वार्ड चुनें।'):this.chatTown+' · '+this.t('Choose ward','वार्ड चुनें'));this.choices=this.chatWards.map(w=>({title:w.ward+' · '+w.area,act:()=>this.wards(w.ward)}));
 }
 async namedPradhan(d:Place,question:string){
   this.pending=true;this.chatTopic=undefined;this.inWards=false;

   try{
     const rows=await this.get<GramContact[]>('locations/up/districts/'+d.id+'/gram-panchayats');
     const query=' '+question.toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu,' ').trim()+' ';
     const matches=rows.filter(g=>query.includes(' '+g.name.toLowerCase().trim()+' ')||(/अहिरी|अहीरी/.test(query)&&g.name.toLowerCase()==='ahiri'));
     if(matches.length!==1){this.reply(matches.length?this.t("Several Panchayats match. Choose the block.","एक से अधिक पंचायत मिलीं। विकासखंड चुनें।"):this.t("Choose your village from the official roster.","सरकारी सूची से अपना गाँव चुनें।"));this.localChat(d);return;}
     const gram=matches[0];
     this.reply([d.englishName,gram.block,gram.name].join(' · ')+'\n'+this.t('Gram Pradhan','ग्राम प्रधान')+' · '+gram.pradhanName+' · '+(gram.pradhanMobile||this.t('Number unavailable','नंबर उपलब्ध नहीं है')));
     this.links=[{title:this.t('Official roster','सरकारी सूची'),url:gram.source}];
     if(gram.pradhanMobile)this.links.unshift({title:this.t('Call Pradhan','प्रधान को फ़ोन करें'),url:this.callNumber(gram.pradhanMobile)});
   }catch{this.reply(this.t('Could not load the village record. Try again.','ग्राम पंचायत का रिकॉर्ड नहीं खुला। फिर कोशिश करें।'));this.choices=[{title:this.t('Retry','फिर कोशिश करें'),act:()=>this.namedPradhan(d,question)}];}
   finally{this.pending=false;}
 }
 civicHelp(q:string):boolean{
   const animal=/कुत्त|कुत्ता|बिल्ली|पशु|जानवर|kutt|billi|dog\b|cat\b|animal|janwar|pashu/.test(q);
   const dead=animal&&/मरा|मरी|मृत|मरे|मर ग|dead|mara|mari|mar gaya|mar gayi|carcass/.test(q);
   const topics:[RegExp,string,string][]=[
     [/कूड़|कूड़|कचरा|सफाई|कचड़ा|kooda|kuda|kachr|garbage|litter|safai|rubbish|waste collection/,'garbage collection','कूड़ा उठाने'],
     [/नाली|नाला|जलभराव|naali|nali|drain|waterlog/,'drain cleaning','नाली की सफाई'],
     [/स्ट्रीट लाइट|street.?light|sadak ki light/,'street light repair','स्ट्रीट लाइट की मरम्मत'],
     [/पाइप|पानी|water supply|pipe leak|paani|pani/,'water supply repair','पानी की समस्या ठीक करने']
   ];
   const topic=topics.find(([pattern])=>pattern.test(q));
   if(!dead&&!topic)return false;
   const service=dead?this.t('removal of a dead animal','मृत पशु उठाने'):this.t(topic![1],topic![2]);
   this.chatTopic=undefined;this.inWards=false;
   if(this.selectedDistrict?.englishName==='Lucknow' && !dead && topic?.[1]==='garbage collection' && !/गाँव|गांव|gaon|village/.test(q)){
     void this.loadOfficer('town');
     this.reply(this.t(
       'If your neighbourhood is within Lucknow Nagar Nigam, call its control room on 1533 for missed door-to-door garbage collection. You can also call or WhatsApp 9219902911. Give your mohalla, nearest landmark and how many days the waste has been waiting. Ask for the complaint number so you can follow up.',
       'अगर आपका मोहल्ला लखनऊ नगर निगम की सीमा में है, तो घर-घर कूड़ा उठाने वाली टीम के लिए निगम के कंट्रोल रूम पर 1533 मिलाएँ। 9219902911 पर भी फ़ोन या WhatsApp कर सकते हैं। मोहल्ला, पास की पहचान और कितने दिन से कूड़ा नहीं उठा है, बताएं। शिकायत संख्या माँग लें ताकि दोबारा उसी पर जानकारी ले सकें।'));
     this.links=[
       {title:this.t('Call control room · 1533','कंट्रोल रूम · 1533'),url:'tel:1533'},
       {title:this.t('WhatsApp control room','WhatsApp पर बताएं'),url:'https://wa.me/919219902911'},
       {title:this.t('Municipal contact numbers','नगर निगम के नंबर'),url:'https://lmc.up.nic.in/helpline.aspx/helpline.aspx'},
       {title:this.t('Collection by zone','ज़ोन की कूड़ा सेवा'),url:'https://lmc.up.nic.in/dtod.aspx'}];
     this.choices=[{title:this.t('Outside city limits','नगर निगम सीमा से बाहर'),act:()=>this.localChat()}];
     return true;
   }
   this.reply((dead?this.t('Leave the animal where it is and keep children and pets away. ','पशु को वहीं रहने दें। बच्चों और पालतू जानवरों को दूर रखें। '):'')+
     this.t('For '+service+', which area needs help?','आपको '+service+' के लिए किस इलाके में मदद चाहिए?'));
   const instructions=(urban:boolean)=>{
     void this.loadOfficer(urban?'town':'village');
     if(urban && !dead && topic?.[1]==='garbage collection' && this.selectedDistrict){void this.onlineAdvice('sanitation garbage collection');return;}
     const who=urban?this.t('Call the UP municipal helpline on 1533.','नगर निकाय हेल्पलाइन 1533 पर फ़ोन करें।'):this.t('Contact your Gram Pradhan or Panchayat Secretary.','ग्राम प्रधान या पंचायत सचिव को बताएं।');
     this.reply(who+'\n'+this.t('Say “We need '+service+' near ___.” Give the ward or village and nearest landmark. Ask when the team can visit. Keep any reference number. If unresolved, follow up with that number or use UP Jansunwai.','बताएँ “हमारे यहाँ ___ के पास '+service+' की ज़रूरत है।” वार्ड या गाँव और पास की पहचान बताएं। पूछें कि टीम कब आएगी। संदर्भ नंबर मिले तो लिख लें। काम बाकी रहे तो उसी नंबर से पूछें या यूपी जनसुनवाई पर संपर्क करें।'));
     this.links=[{title:this.t('Departmental escalation · 1076','विभागीय सहायता · 1076'),url:'tel:1076'},{title:this.t('UP Jansunwai','यूपी जनसुनवाई'),url:'https://jansunwai.up.nic.in/'}];
     if(urban)this.links.unshift({title:this.t('Call 1533','1533 पर फ़ोन करें'),url:'tel:1533'},{title:this.t('Government order','सरकारी आदेश'),url:'https://urbandevelopment.up.nic.in/data/Govt_Orders/NV-7-1693%5B17-04-25%5D-TT.pdf'});
     else this.choices=[{title:this.t('Find my Panchayat contact','अपनी पंचायत का संपर्क खोजें'),act:()=>this.localChat()}];
   };
   this.choices=[{title:this.t('Town','कस्बा'),act:()=>instructions(true)},{title:this.t('Village','गाँव'),act:()=>instructions(false)}];
   if(/गाँव|गांव|gaon|village/.test(q))instructions(false);
   else if(/मोहल्ल|mohall|moholl|शहर|कस्ब|नगर|shahar|town|city/.test(q))instructions(true);
   return true;
 }
 sendHelperMessage(){
   const input=this.helperInput.trim();if(!input||this.pending)return;
   this.helperInput='';this.helperMessages.push({from:'citizen',text:input});
   const q=input.toLowerCase().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406));
   this.officerRequest++;this.officer=undefined;this.officerLoading=false;
   if(this.chatTopic?.id.startsWith('up-')&&this.chatTopic.phone&&/status|deadline|last date|form bhar|form khul|स्थिति|आखिरी तारीख|अंतिम तिथि/.test(q)&&!classStage(q)&&!categories.some(c=>c.match.test(q))&&!/voter|वोटर|pension|पेंशन|kisan|किसान/.test(q)){this.guide(this.chatTopic,q);return;}
   const stage=classStage(q),group=categories.find(c=>c.key==='minority'&&c.match.test(q))||categories.find(c=>c.match.test(q));
   const scholarship=/scholarship|scholership|छात्रवृत्ति|छात्रवृति|स्कॉलरशिप|chatravriti|chhatravriti|matric|पूर्वदशम|दशमोत्तर/.test(q);
   if(scholarship&&!/csss|pm.usp|पीएम.यूएसपी/.test(q)&&(stage||group||/post[ -]?matric|दशमोत्तर|up scholarship|यूपी/.test(q))||this.chatTopic?.id.startsWith('up-')&&(stage||group)){
     const explicitPost=/post[ -]?matric|दशमोत्तर/.test(q);
     const selected=stage||(!scholarship?this.chatStage:undefined);
     if(!selected&&!explicitPost&&scholarship){this.reply(this.t('Which class are you in?','आप किस कक्षा में हैं?'));this.choices=(Object.keys(stages) as Stage[]).map(k=>({title:this.t(...stages[k]),act:()=>this.scholarshipChat(schemes.find(s=>s.id===(k==='pre'?'up-pre':'up-post'))!,'',k,group?.key)}));return;}
     const base=schemes.find(s=>s.id===(selected==='pre'?'up-pre':'up-post'))!;
     this.scholarshipChat(base,q,selected,group?.key||(!scholarship?this.chatGroup:''));return;
   }
   if(/voter|votar|matdata|matdaata|मतदान|मतदाता|वोटर|बीएलओ|electoral|voting card|फॉर्म [678]/i.test(q)){this.voter(q);return;}
   if(this.chatTopic&&/helpline|number|नंबर|नम्बर|पात्रता|eligibility/.test(q)&&!/(village|pradhan|गाँव|प्रधान)/.test(q)&&!filterSchemes(this.allSchemes,q).length){this.guide(this.chatTopic,q);return;}
   if(/pradhan|प्रधान/.test(q)&&!/pradhan\s*mantri|प्रधान\s*मंत्री/.test(q)){
     const district=this.districts.find(x=>[x.englishName,x.hindiName,districtLabels[x.englishName]].some(n=>n&&q.includes(n.toLowerCase())))||this.selectedDistrict;
     if(district){void this.namedPradhan(district,q);return;}
   }
   const option=this.choices.find(x=>x.title.toLowerCase()===q);if(option){option.act();return;}
   if(this.civicHelp(q))return;
   if((this.inWards&&/^(?:ward|वार्ड)?\s*\d+$/.test(q))){this.wards(q);return;}
   this.inWards=false;
   if(/pradhan|parshad|ward|वार्ड|councillor|प्रधान|सभासद/.test(q)&&!/pradhan\s*mantri|प्रधान\s*मंत्री/.test(q)){this.localChat();return;}
   const found=filterSchemes(this.allSchemes,q)[0];
   if(found){this.guide(found,q);return;}
   if(this.chatTopic&&/document|paper|kagaz|काग|दस्तावेज|apply|आवेदन|eligib|पात्र/.test(q)){this.guide(this.chatTopic,q);return;}
   if(/scheme|yojana|yojna|योजना/.test(q)){this.catalog();return;}
   void this.onlineAdvice(input);
 }
 async onlineAdvice(question:string){
   void this.loadOfficer(this.mode);
   this.pending=true;
   this.reply(this.t('Checking government pages…','सरकारी स्रोत देख रहा हूँ…'));
   try{
     const response=await fetch('/api/civic-advice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,district:this.selectedDistrict?.englishName,hindi:this.language==='hi'})});
     if(!response.ok)throw Error();
     const data=await response.json();
     this.reply(data.answer);
     this.links=[{title:this.t('Departmental escalation · 1076','विभागीय सहायता · 1076'),url:'tel:1076'},{title:this.t('Government source','सरकारी स्रोत'),url:data.source}];
     if(data.phone)this.links.unshift({title:this.t('Call','फ़ोन करें'),url:this.callNumber(data.phone)});
     if(data.followup)this.links.push({title:this.t('UP Jansunwai','यूपी जनसुनवाई'),url:data.followup});
   }catch{
     this.reply(this.t('The government lookup is unavailable. Try again or use the local directory.','सरकारी स्रोत अभी नहीं खुला। फिर कोशिश करें या स्थानीय संपर्क देखें।'));
     this.choices=[{title:this.t('Retry','फिर कोशिश करें'),act:()=>this.onlineAdvice(question)},{title:this.t('Local contacts','स्थानीय संपर्क'),act:()=>this.localChat()}];
   }finally{this.pending=false;}
 }
 @HostListener('document:keydown.escape') closeHelperOnEscape(){if(this.helperOpen){this.helperOpen=false;window.speechSynthesis?.cancel();}}
 speak(text:string){if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=this.language==='hi'?'hi-IN':'en-IN';window.speechSynthesis.speak(u);}helper(action:'schemes'|'local'){this.helperOpen=false;if(action==='schemes')this.openSchemes();else this.openLocalHelp();}
}
bootstrapApplication(App,{providers:[provideZoneChangeDetection({eventCoalescing:true})]}).catch(console.error);
