using System.Diagnostics;
using System.Reflection;
namespace JanSaathi;

internal static class ScholarshipPortal {
    const string Root="https://scholarship.up.gov.in/";
    public static async Task<string> Download(string page,CancellationToken ct){
        using var client=new HttpClient(new HttpClientHandler{AllowAutoRedirect=false}){Timeout=TimeSpan.FromSeconds(25),MaxResponseContentBufferSize=2_000_000};
        if(page=="home")return await client.GetStringAsync(Root,ct);
        if(page!="Pre"&&page!="Post")throw new ArgumentException("Unknown timetable");
        using var res=await client.PostAsJsonAsync(Root+"index.aspx/GetAlertBoxData",new{scheme=page},ct);
        res.EnsureSuccessStatusCode();
        return await res.Content.ReadAsStringAsync(ct);
    }
    public static async Task<string> Read(string page,CancellationToken ct){
        if(!OperatingSystem.IsLinux())return await Download(page,ct);
        // The portal requires legacy server-connect on OpenSSL 3. Scope it to this
        // process and host; certificate and hostname checks stay enabled.
        var start=new ProcessStartInfo("dotnet"){RedirectStandardOutput=true,UseShellExecute=false};
        start.ArgumentList.Add(Assembly.GetExecutingAssembly().Location);
        start.ArgumentList.Add("--read-scholarship-portal");start.ArgumentList.Add(page);
        start.Environment["OPENSSL_CONF"]=Path.Combine(AppContext.BaseDirectory,"scholarship-openssl.cnf");
        using var child=Process.Start(start)??throw new IOException("Portal reader unavailable");
        try{
            var output=child.StandardOutput.ReadToEndAsync(ct);
            await child.WaitForExitAsync(ct);
            if(child.ExitCode!=0)throw new HttpRequestException("Portal reader failed");
            return await output;
        }finally{if(!child.HasExited)child.Kill();}
    }
}
