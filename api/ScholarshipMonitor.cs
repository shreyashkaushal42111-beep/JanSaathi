using System.Globalization;
using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace JanSaathi;

public record WindowRow(string Stage,string Group,string Kind,DateOnly Start,DateOnly End);
public record WindowChange(WindowRow Row,DateOnly OldEnd,bool Reopened,DateTimeOffset Seen);
public record OfficialNotice(string Title,string Groups,string Date,string Url);
public sealed class ScholarshipState {
    public DateTimeOffset? Checked {get;set;}
    public List<WindowRow> Rows {get;set;}=[];
    public List<WindowChange> Changes {get;set;}=[];
    public List<OfficialNotice> Notices {get;set;}=[];
}
public class ScholarshipMonitor(IServiceScopeFactory scopes,ILogger<ScholarshipMonitor> log):BackgroundService {
    public ScholarshipState Current {get;private set;}=new();
    public bool Unavailable {get;private set;}
    const string Portal="https://scholarship.up.gov.in/";
    static readonly string[] Groups=["general","sc","st","obc","minority"];
    static string Plain(string html)=>Regex.Replace(WebUtility.HtmlDecode(Regex.Replace(html,"<[^>]+>"," ")),@"\s+"," ").Trim();
    static IEnumerable<string> Rows(string html)=>Regex.Matches(html,@"(?is)<tr\b[^>]*>.*?</tr>").Select(m=>m.Value);
    static string[] Cells(string row)=>Regex.Matches(row,@"(?is)<td\b[^>]*>(.*?)</td>").Select(m=>Plain(m.Groups[1].Value)).ToArray();
    static string[] Audience(string label){
        var patterns=new[]{@"सामान्य|\bgeneral\b",@"अनुसूचित जाति|\bsc\b",@"अनुसूचित जनजाति|\bst\b",@"पिछड़|पिछड़|\bobc\b",@"अल्पसंख्यक|minority"};
        return Groups.Where((_,i)=>Regex.IsMatch(label,patterns[i],RegexOptions.IgnoreCase)).ToArray();
    }
    public static IEnumerable<WindowRow> Parse(string html,bool higher){
        string[] audience=Groups;
        string[] stages=higher?["higher"]:["pre","inter"];
        string[] SchoolStages(string label,string[] fallback){
            if(higher)return ["higher"];
            var numbers=Regex.Matches(label,"(?<![0-9])(?:9|10|11|12)(?![0-9])").Select(m=>m.Value).ToArray();
            bool pre=numbers.Any(n=>n=="9"||n=="10"),inter=numbers.Any(n=>n=="11"||n=="12");
            return pre&&inter?["pre","inter"]:pre?["pre"]:inter?["inter"]:fallback;
        }
        foreach(var row in Rows(html)){
            var c=Cells(row);if(c.Length!=3)continue;
            var label=c[0];
            if(c[1].Contains("---") && Regex.IsMatch(label,"आवेदन|Fresh|Renewal",RegexOptions.IgnoreCase)){
                stages=SchoolStages(label,higher?["higher"]:["pre","inter"]);var found=Audience(label);audience=found.Length==0?Groups:found;continue;
            }
            var renewal=Regex.IsMatch(label,"नवीनीकरण|नवीनकरण|renewal",RegexOptions.IgnoreCase);
            var fresh=Regex.IsMatch(label,"नवीन|fresh",RegexOptions.IgnoreCase);
            if(!(renewal||fresh)||!Regex.IsMatch(label,"आवेदन|रजिस्ट्रेशन")||Regex.IsMatch(label,"स्क्रूटनी|सत्यापन|अग्रसारित|प्रिन्ट|संशोधन"))continue;
            if(!DateOnly.TryParse(c[1],CultureInfo.InvariantCulture,out var start)||!DateOnly.TryParse(c[2],CultureInfo.InvariantCulture,out var end)||end<start||start.Year<2026||end>new DateOnly(2027,6,30))continue;
            var direct=Audience(label);var targets=direct.Length>0?direct:audience;
            foreach(var stage in SchoolStages(label,stages))
                foreach(var group in targets)yield return new(stage,group,renewal?"renewal":"fresh",start,end);
        }
    }
    async Task<List<WindowRow>> Fetch(string scheme,CancellationToken ct){
        using var doc=JsonDocument.Parse(await ScholarshipPortal.Read(scheme,ct));
        var rows=Parse(doc.RootElement.GetProperty("d").GetString()!,scheme=="Post").ToList();
        if(!rows.Any(r=>r.Kind=="fresh")||!rows.Any(r=>r.Kind=="renewal"))throw new InvalidDataException("Incomplete application timetable");
        return rows;
    }
    public static WindowRow Initial(WindowRow r){
        bool school=r.Stage!="higher",fresh=r.Kind=="fresh";
        return r with {Start=school?new(2026,8,11):new(2026,9,15),End=new(2026,10,fresh?(school?17:31):15)};
    }
    protected override async Task ExecuteAsync(CancellationToken ct){
        while(!ct.IsCancellationRequested){
            try{
                using var scope=scopes.CreateScope();
                var db=scope.ServiceProvider.GetRequiredService<AppDb>();
                var json=await db.Database.SqlQueryRaw<string>("SELECT Payload AS Value FROM ScholarshipWatch WHERE Id=1").SingleAsync(ct);
                var prev=JsonSerializer.Deserialize<ScholarshipState>(json)??new();
                Current=prev;
                var home=await ScholarshipPortal.Read("home",ct);
                if(!Regex.IsMatch(Plain(home),@"(?:Postmatric|Prematric)\s*\(2026-27\)",RegexOptions.IgnoreCase))throw new InvalidDataException("Session requires verification");
                var notices=new List<OfficialNotice>();
                foreach(var tr in Rows(home)){
                    var c=Cells(tr);var link=Regex.Match(tr,"href=[\"']([^\"']+\\.pdf)[\"']",RegexOptions.IgnoreCase);
                    if(c.Length<4||!link.Success||!c[1].Contains("2026-27")||!Uri.TryCreate(new Uri(Portal),link.Groups[1].Value,out var uri)||uri.Host!="scholarship.up.gov.in"||uri.Scheme!="https")continue;
                    if(c[3]!="20-07-2026")notices.Add(new(c[1],c[2],c[3],uri.AbsoluteUri));
                }
                var lists=await Task.WhenAll(Fetch("Pre",ct),Fetch("Post",ct));
                var now=DateTimeOffset.UtcNow;var today=DateOnly.FromDateTime(now.ToOffset(TimeSpan.FromHours(5.5)).DateTime);
                var next=new ScholarshipState{Checked=now,Changes=[..prev.Changes],Rows=[..prev.Rows],Notices=notices};
                foreach(var raw in lists.SelectMany(x=>x).GroupBy(r=>(r.Stage,r.Group,r.Kind)).Select(g=>g.Last())){
                    var baseRow=Initial(raw);
                    // The original portal table predates the published October school extension.
                    var row=raw.Stage!="higher"&&raw.Start==baseRow.Start&&raw.End==new DateOnly(2026,9,raw.Kind=="fresh"?21:19)?baseRow:raw;
                    int i=next.Rows.FindIndex(x=>x.Stage==row.Stage&&x.Kind==row.Kind&&x.Group==row.Group);
                    var old=i<0?baseRow:next.Rows[i];
                    if(old!=row)next.Changes.Insert(0,new(row,old.End,row.Start>old.End&&row.End>=today,now));
                    if(i<0)next.Rows.Add(row);else next.Rows[i]=row;
                }
                next.Changes=next.Changes.Take(180).ToList();
                var payload=JsonSerializer.Serialize(next);
                await db.Database.ExecuteSqlInterpolatedAsync($"UPDATE ScholarshipWatch SET Payload={payload} WHERE Id=1",ct);
                Current=next;Unavailable=false;
            }catch(Exception ex) when(!ct.IsCancellationRequested){Unavailable=true;log.LogWarning(ex,"Scholarship timetable refresh failed");}
            await Task.Delay(Unavailable?TimeSpan.FromMinutes(5):TimeSpan.FromMinutes(30),ct);
        }
    }
}
