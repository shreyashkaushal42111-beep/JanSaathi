using System.Net;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;

namespace JanSaathi;

[ApiController, AllowAnonymous, Route("api/civic-advice")]
public class CivicAdvice(IHttpClientFactory clients, IMemoryCache cache) : ControllerBase
{
    // Official UP directory: https://up.gov.in/en/page/districts
    static string Key(string name) => name.Replace(" ", "").ToLowerInvariant() switch {
        "bulandshahr"=>"bulandshahar", "kheri"=>"lakhimpurkheri", "mahrajganj"=>"maharajganj",
        "shrawasti"=>"shravasti", var key=>key
    };
    static readonly Dictionary<string,string> Sites = System.Text.Json.JsonSerializer
        .Deserialize<Dictionary<string,string>>(System.IO.File.ReadAllText(Path.Combine(AppContext.BaseDirectory,"district-sites.json")))!
        .ToDictionary(x=>Key(x.Key),x=>x.Value);
    static string Plain(string html) => Regex.Replace(WebUtility.HtmlDecode(Regex.Replace(html, "<[^>]+>", " ")), @"\s+", " ").Trim();
    static string[] Words(string s) => Regex.Matches(s.ToLowerInvariant(), @"[\p{L}\p{M}]{3,}").Select(m => m.Value).Except(new[]{"the","what","where","please","contact","number","hardoi","issue","problem","near","hai","liye","mera","karna","kaise","gaon","chahiye","kya","मुझे","क्या","नंबर","समस्या","करें"}).Distinct().Take(12).ToArray();

    async Task<string> Read(string url, CancellationToken ct)
    {
        if(cache.TryGetValue<string>("advice:"+url,out var saved) && saved != null)return saved;
        var html=await clients.CreateClient("official-pages").GetStringAsync(url,ct);
        if(html.Length>2_000_000)throw new HttpRequestException();
        cache.Set("advice:"+url,html,TimeSpan.FromMinutes(10));
        return html;
    }

    [HttpGet("updates")]
    public async Task<IActionResult> Updates(bool hindi, CancellationToken ct)
    {
        var language = hindi ? "hi" : "en";
        var search = Uri.EscapeDataString(hindi ? "उत्तर प्रदेश योजना" : "Uttar Pradesh scheme");
        var url = $"https://newsonair.gov.in/wp-json/wp/v2/posts?lang={language}&search={search}&per_page=16&_fields=date,title,excerpt,link";
        try {
            using var json = System.Text.Json.JsonDocument.Parse(await Read(url, ct));
            var items = json.RootElement.EnumerateArray().Select(post => new {
                title = Plain(post.GetProperty("title").GetProperty("rendered").GetString() ?? ""),
                excerpt = Plain(post.GetProperty("excerpt").GetProperty("rendered").GetString() ?? ""),
                date = post.GetProperty("date").GetString(), link = post.GetProperty("link").GetString()
            }).Where(item => Regex.IsMatch(item.title+" "+item.excerpt, @"Uttar Pradesh|उत्तर प्रदेश|यूपी", RegexOptions.IgnoreCase)
                && Regex.IsMatch(item.title, @"scheme|yojana|pension|scholarship|योजना|पेंशन|छात्रवृत्ति", RegexOptions.IgnoreCase)
                && Uri.TryCreate(item.link, UriKind.Absolute, out var link) && link.Host=="newsonair.gov.in" && link.Scheme=="https")
                .Select(item=>new {item.title,item.date,item.link}).Take(8).ToArray();
            return Ok(items);
        } catch(Exception e) when(e is HttpRequestException or System.Text.Json.JsonException or TaskCanceledException) {return StatusCode(503);}
    }

    [HttpGet("officers")]
    public async Task<IActionResult> Officers(string district, string service, CancellationToken ct)
    {
        if(!Sites.TryGetValue(Key(district),out var host))return BadRequest();
        var roles=service switch {
            "pension"=>new[]{"district social welfare officer","social welfare officer","district magistrate"},
            "voter"=>new[]{"district election officer","deputy district election officer","district magistrate"},
            "village"=>new[]{"district panchayat raj officer","district panchayati raj officer","chief development officer","district magistrate"},
            _=>new[]{"district magistrate","additional district magistrate"}
        };
        foreach(var path in new[]{"/about-district/whos-who/","/whoswho/","/directory/"}){
            var source="https://"+host+path;
            try{
                var html=await Read(source,ct);
                var contacts=new List<(int Rank,string Role,string Phone)>();
                foreach(Match row in Regex.Matches(html,@"(?is)<tr\b[^>]*>(.*?)</tr>")){
                    var cells=Regex.Matches(row.Value,@"(?is)<td\b[^>]*>(.*?)</td>").Select(m=>Plain(m.Groups[1].Value)).ToArray();
                    var phone=cells.FirstOrDefault(c=>Regex.IsMatch(c,@"^(?:\+91[ -]?)?0?[0-9][0-9 -]{8,13}[0-9]$"));
                    if(phone==null)continue;
                    foreach(var cell in cells){
                        var rank=Array.FindIndex(roles,r=>cell.Equals(r,StringComparison.OrdinalIgnoreCase) || cell.StartsWith(r+",",StringComparison.OrdinalIgnoreCase));
                        if(rank>=0)contacts.Add((rank,cell,phone));
                    }
                }
                if(contacts.Count>0){var hit=contacts.OrderBy(c=>c.Rank).First();return Ok(new{role=hit.Role,phone=hit.Phone,source});}
            }catch(Exception e) when(e is HttpRequestException or TaskCanceledException && !ct.IsCancellationRequested){}
        }
        return Ok(new {role="",phone="",source="https://"+host+"/"});
    }

    [HttpPost]
    public async Task<IActionResult> Answer(Query query,CancellationToken ct)
    {
        if(string.IsNullOrWhiteSpace(query.Question)||query.Question.Length>500)return BadRequest();
        var hindi=query.Hindi;
        string T(string en,string hi)=>hindi?hi:en;
        var q=query.Question.ToLowerInvariant();
        var aliases=new (string pattern,string term)[]{("rishwat|रिश्वत|bribe|bhrashtachar","corruption"),("garbage|sanitation|कूड़|कूड़|कचरा|सफाई|kuda|kooda|kachr|safai","sanitation"),("national highway|highway|हाईवे|राष्ट्रीय राजमार्ग","nhai"),("traffic|यातायात|ट्रैफिक","traffic"),("railway|रेलवे","railway"),("बाढ़|baadh","flood"),("rashan|राशन","ration")};
        var term=aliases.FirstOrDefault(a=>Regex.IsMatch(q,a.pattern)).term;
        var words=Words((term??"")+" "+q);
        var name=query.District?.Trim() ?? "";
        if(term=="sanitation")words=new[]{"sanitation","garbage","cleanliness","swachh","सफाई","कूड़ा","कचरा"};
        const string portal="https://jansunwai.up.nic.in/";
        if(Sites.TryGetValue(Key(name),out var host))
        {
            try{
                var district="https://"+host;
                var url=district+"/helpline/";
                string html="";
                try { html=await Read(url,ct); } catch(HttpRequestException) { /* District search remains available. */ }
                foreach(Match row in Regex.Matches(html,@"(?is)<tr\b[^>]*>(.*?)</tr>")){
                    var cells=Regex.Matches(row.Value,@"(?is)<td\b[^>]*>(.*?)</td>").Select(m=>Plain(m.Groups[1].Value)).ToArray();
                    for(int i=0;i+1<cells.Length;i++){
                        var label=cells[i];var phone=cells[i+1];
                        if(!Words(label).Intersect(words).Any()){label=cells[i+1];phone=cells[i];}
                        if(!Regex.IsMatch(phone,@"^[0-9][0-9 -]{2,14}$") || !Words(label).Intersect(words).Any())continue;
                        var contact=label+" · "+phone;
                        return Ok(new {answer=T($"{name} lists {contact}. Call and explain where and when you need help.",$"{name} की सरकारी सूची में संपर्क है {contact}। फ़ोन पर जगह और समस्या बताएं।"),source=url,phone});
                    }                }
                if(words.Length>0){
                    // Search for topic terms only. Keep all subsequent requests on the district host.
                    var search=await Read(district+"/?s="+Uri.EscapeDataString(term??string.Join(" ",words.Take(3))),ct);
                    foreach(Match item in Regex.Matches(search,@"(?is)<h2[^>]*>\s*<a[^>]*href=""([^""]+)""[^>]*>(.*?)</a>")){
                        var title=Plain(item.Groups[2].Value);
                        if(!Words(title).Intersect(words).Any() || !Uri.TryCreate(item.Groups[1].Value,UriKind.Absolute,out var page)||page.Scheme!="https"||page.Host!=host||!page.IsDefaultPort)continue;
                        var body=await Read(page.AbsoluteUri,ct);
                        var excerpt=Regex.Matches(body,@"(?is)<p\b[^>]*>(.*?)</p>").Select(m=>Plain(m.Groups[1].Value)).FirstOrDefault(p=>p.Length is >30 and <600 && Words(p).Intersect(words).Any());
                        if(excerpt!=null)return Ok(new {answer=title+"\n"+excerpt+"\n"+T("For departmental follow-up, submit the location and details on UP Jansunwai and save the reference number.","विभाग से कार्रवाई के लिए यूपी जनसुनवाई पर जगह और विवरण दें और संदर्भ संख्या रखें।"),source=page.AbsoluteUri,followup=portal});
                        break;
                    }
                }
            }catch(Exception e) when(e is HttpRequestException or TaskCanceledException && !ct.IsCancellationRequested){}
        }
        if(term=="sanitation")
            return Ok(new {
                answer=T($"For {name}, I could not verify a district sanitation number. Within municipal limits, call the UP urban helpline 1533 for waste collection. Give your locality, nearest landmark and how long collection has stopped. Ask for the complaint number.",$"{name} के लिए अलग सफाई नंबर की पुष्टि नहीं हुई। नगर निकाय सीमा में कूड़ा उठवाने के लिए यूपी की हेल्पलाइन 1533 मिलाएँ। मोहल्ला, पास की पहचान और कितने दिन से कूड़ा पड़ा है बताएं। शिकायत संख्या माँग लें।"),
                phone="1533",source="https://urbandevelopment.up.nic.in/data/Govt_Orders/NV-7-1693%5B17-04-25%5D-TT.pdf",followup=portal});        try{
            var html=await Read(portal,ct);
            if(!Regex.IsMatch(html,"जनसुनवाई|jansunwai|grievance",RegexOptions.IgnoreCase))return StatusCode(503);
            return Ok(new {answer=T("I could verify the general UP grievance route for this question. Open Jansunwai, register the issue with your district, location and a short description, then save the reference number to track the department’s response.","इस सवाल के लिए यूपी जनसुनवाई का सरकारी रास्ता मिला। पोर्टल पर शिकायत पंजीकरण खोलें, ज़िला, जगह और समस्या लिखें। विभाग का जवाब देखने के लिए संदर्भ संख्या संभालकर रखें।"),source=portal});
        }catch(HttpRequestException){return StatusCode(503);}
    }
    public record Query(string Question,string? District,bool Hindi);
}
