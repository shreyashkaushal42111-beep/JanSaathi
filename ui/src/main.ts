import {Component, OnInit, provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';

interface Profile {
  age: number|null; income: number|null;
  isUpResident:boolean; isFemale:boolean; isWidowed:boolean; childrenCount:number; educationLevel:number;
  hasOtherGovtPension:boolean; hasOtherLoanSubsidy:boolean;
}
interface Scheme {
  id: number; name: string; description: string; department:string; sector:string; eligibility:string;
  requiresUpResident:boolean; requiresFemale:boolean; requiresWidowed:boolean; maxChildren:number|null;
  minEducationLevel:number|null; disallowOtherGovtPension:boolean; disallowOtherLoanSubsidy:boolean;
  minAge: number; maxAge: number; maxIncome: number|null; category: string; occupation: string; district: string;
  documents: string; nextSteps: string; sourceUrl:string; applyUrl:string; lastVerifiedUtc:string; isSample:boolean;
}
interface Match { scheme: Scheme; reasons: string[] }
interface Complaint { id: number; subject: string; details: string; status: string; createdUtc:string }
interface Session { token: string; isAdmin: boolean; email?:string }
const emptyProfile = ():Profile => ({age:null,income:null,isUpResident:false,isFemale:false,
  isWidowed:false,childrenCount:0,educationLevel:0,hasOtherGovtPension:false,hasOtherLoanSubsidy:false});
const emptyScheme = (): Scheme => ({id:0,name:'',description:'',department:'',sector:'',eligibility:'',requiresUpResident:false,
  requiresFemale:false,requiresWidowed:false,maxChildren:null,minEducationLevel:null,disallowOtherGovtPension:false,
  disallowOtherLoanSubsidy:false,minAge:0,maxAge:120,maxIncome:null,category:'',occupation:'',district:'',documents:'',
  nextSteps:'',sourceUrl:'',applyUrl:'',lastVerifiedUtc:new Date().toISOString(),isSample:false});

@Component({selector:'jan-app',standalone:true,imports:[FormsModule],templateUrl:'./app.html'})
class App implements OnInit {
  session: Session|null = null;
  register = false; authOpen=false; email = ''; password = ''; page = 'Home'; message = ''; busy = false;
  profile: Profile = emptyProfile();
  matches: Match[] = []; schemes: Scheme[] = []; complaints: Complaint[] = [];
  savedSchemes:Scheme[]=[]; search = ''; publicSearch = ''; selectedSector='All'; subject = ''; details = ''; scheme = emptyScheme(); editing = false;
  readonly schemeFields = ['category','occupation','district'] as const;
  readonly statuses = ['Open','In review','Resolved'];
  get publicSchemes() {
    const q = this.publicSearch.trim().toLocaleLowerCase();
    return this.schemes.filter(s => (this.selectedSector==='All' || s.sector===this.selectedSector) &&
      (!q || `${s.name} ${s.description} ${s.department} ${s.sector} ${s.eligibility}`.toLocaleLowerCase().includes(q)));
  }
  get sectors() { return [...new Set(this.schemes.map(x=>x.sector))].sort(); }
  get savedIds() { return new Set(this.savedSchemes.map(x=>x.id)); }
  get pendingRequests() { return this.complaints.filter(c=>c.status!=='Resolved').length; }
  get resolvedRequests() { return this.complaints.filter(c=>c.status==='Resolved').length; }
  get filteredMatches() { return this.matches.filter(m=>this.selectedSector==='All'||m.scheme.sector===this.selectedSector); }

  ngOnInit() {
    void this.loadPublicCatalog();
    const saved = sessionStorage.getItem('session');
    if (saved) {
      try { this.session = JSON.parse(saved); void this.run(() => this.home()); }
      catch { sessionStorage.removeItem('session'); }
    }
  }
  async loadPublicCatalog() {
    try { this.schemes = await this.request<Scheme[]>('schemes'); }
    catch { this.message = 'Scheme catalogue is temporarily unavailable. Please try again shortly.'; }
  }
  async request<T>(path: string, method='GET', body?: unknown): Promise<T> {
    const headers: Record<string,string> = {};
    if (this.session) headers['Authorization'] = 'Bearer ' + this.session.token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch('/api/'+path,{method,headers,body:JSON.stringify(body)});
    const data = await res.text();
    const result = data && res.headers.get('content-type')?.includes('json') ? JSON.parse(data) : null;
    if (!res.ok) {
      if (res.status === 401 && this.session) { this.logout(); throw Error('Your session expired. Sign in again.'); }
      throw Error(result?.detail || Object.values(result?.errors || {}).flat().join(' ') || 'Request failed ('+res.status+').');
    }
    return result as T;
  }
  async run(action: () => Promise<void>) {
    if (this.busy) return;
    this.busy = true; this.message = '';
    try { await action(); } catch (e) { this.message = e instanceof Error ? e.message : 'Please try again.'; }
    finally { this.busy = false; }
  }
  signIn() { void this.run(async () => {
    this.session = await this.request<Session>('auth/'+(this.register?'register':'login'),'POST',{email:this.email,password:this.password});
    this.session.email=this.email;
    sessionStorage.setItem('session',JSON.stringify(this.session)); this.password = ''; this.authOpen=false; await this.home();
  }); }
  async home() {
    if (this.session?.isAdmin) { await this.open('Overview'); return; }
    this.profile = {...emptyProfile(),...await this.request<Profile>('profile')};
    await this.open('Home');
  }
  logout() { sessionStorage.removeItem('session'); this.session = null; this.editing = false; this.password = '';
    this.page='Home'; this.subject = ''; this.details = ''; this.search = ''; this.message = ''; }
  navigate(tab:string) { void this.run(() => this.open(tab)); }
  async open(tab:string) {
    this.page = tab;
    if(tab==='Home') {
      await this.loadPublicCatalog();
      if(this.session?.isAdmin) {
        this.schemes=await this.request<Scheme[]>('admin/schemes');
        this.complaints=await this.request<Complaint[]>('admin/grievances');
      } else {
        this.savedSchemes=await this.request<Scheme[]>('saved-schemes');
        this.complaints=await this.request<Complaint[]>('grievances');
        this.matches=this.profile.age===null?[]:await this.request<Match[]>('matches');
      }
    }
    if(tab==='Overview' && this.session?.isAdmin) {
      this.schemes=await this.request<Scheme[]>('admin/schemes');
      this.complaints=await this.request<Complaint[]>('admin/grievances');
    }
    if (tab==='Matches') { this.matches = await this.request<Match[]>('matches?'+new URLSearchParams({search:this.search})); }
    if (tab==='Saved') this.savedSchemes=await this.request<Scheme[]>('saved-schemes');
    if (tab==='Catalogue') { this.editing=false; this.schemes = await this.request<Scheme[]>('admin/schemes'); }
    if (tab==='Grievances') this.complaints = await this.request<Complaint[]>((this.session?.isAdmin?'admin/':'')+'grievances');
  }
  isSaved(id:number) { return this.savedIds.has(id); }
  async saveToggle(item:Scheme) {
    if(!this.session){ this.openLogin(); return; }
    await this.run(async()=>{
      if(this.isSaved(item.id)) {
        await this.request('saved-schemes/'+item.id,'DELETE');
        this.savedSchemes=this.savedSchemes.filter(x=>x.id!==item.id);
        this.message='Removed from saved schemes.';
      } else {
        await this.request('saved-schemes/'+item.id,'POST');
        this.savedSchemes=[item,...this.savedSchemes];
        this.message='Scheme saved to your list.';
      }
    });
  }
  openLogin() { this.register=false; this.authOpen=true; }
  openRegistration() { this.register=true; this.authOpen=true; }
  closeAuth() { this.authOpen=false; this.password=''; }
  saveProfile() { void this.run(async () => { await this.request('profile','PUT',this.profile); await this.open('Matches'); }); }
  file() { void this.run(async () => { await this.request('grievances','POST',{subject:this.subject,details:this.details});
    this.subject = ''; this.details = ''; await this.open('Grievances'); this.message='Grievance filed.'; }); }
  status(item:Complaint, status:string) { void this.run(async () => {
    try { await this.request('admin/grievances/'+item.id,'PUT',{status}); this.message='Status updated.'; }
    finally { await this.open('Grievances'); }
  }); }
  edit(item?:Scheme) { this.scheme = item ? {...item} : emptyScheme(); this.editing=true; this.message=''; }
  saveScheme() { void this.run(async () => {
    const id = this.scheme.id;
    await this.request('admin/schemes'+(id?'/'+id:''),id?'PUT':'POST',this.scheme); await this.open('Catalogue');
  }); }
  remove(item:Scheme) { if (confirm('Delete '+item.name+'?')) void this.run(async () => {
    await this.request('admin/schemes/'+item.id,'DELETE'); await this.open('Catalogue');
  }); }
}
bootstrapApplication(App,{providers:[provideZoneChangeDetection()]}).catch(console.error);

