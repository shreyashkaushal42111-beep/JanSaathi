using System.Text;
using JanSaathi;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

if(args is ["--read-scholarship-portal", var page]){
    try{Console.Write(await ScholarshipPortal.Download(page,CancellationToken.None));}
    catch(HttpRequestException ex){Console.Error.WriteLine(ex.Message);Environment.ExitCode=1;}
    return;
}
var builder = WebApplication.CreateBuilder(args);
string Env(string name) => Environment.GetEnvironmentVariable(name) ?? throw new InvalidOperationException($"Missing {name}.");
var secret = Encoding.UTF8.GetBytes(Env("JWT_KEY"));
if (secret.Length < 32) throw new InvalidOperationException("JWT_KEY requires at least 32 bytes.");
var key = new SymmetricSecurityKey(secret);
builder.Services.AddSingleton(key);
builder.Services.AddScoped<IPasswordHasher<Citizen>, PasswordHasher<Citizen>>();
builder.Services.AddScoped<Auth>();
var connection = Env("SQL_CONNECTION");
builder.Services.AddDbContext<AppDb>(options => options.UseSqlServer(connection, sql => sql.EnableRetryOnFailure()));
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<ScholarshipMonitor>();
builder.Services.AddHostedService(sp=>sp.GetRequiredService<ScholarshipMonitor>());
builder.Services.AddHttpClient("official-pages", c => { c.Timeout = TimeSpan.FromSeconds(8); c.MaxResponseContentBufferSize = 2_000_000; }).ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
builder.Services.AddHttpClient<LocationDirectory>(client => {
    client.Timeout = TimeSpan.FromSeconds(20);
    client.DefaultRequestHeaders.UserAgent.ParseAdd("JanSaathi/1.0 (+public official-directory requests)");
});
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
    options.TokenValidationParameters = new TokenValidationParameters {
        ValidIssuer = "JanSaathi", ValidAudience = "JanSaathi.Web", IssuerSigningKey = key,
        ValidateLifetime = true, ValidateIssuerSigningKey = true, ClockSkew = TimeSpan.FromSeconds(15)
    });
builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
var app = builder.Build();
using (var scope = app.Services.CreateScope()) {
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    await db.Database.MigrateAsync();
    await Seed.Admin(db, scope.ServiceProvider.GetRequiredService<Auth>(), Env("ADMIN_EMAIL"), Env("ADMIN_PASSWORD"));
}
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseSwagger();
app.UseSwaggerUI();
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/api/scholarship/windows", (ScholarshipMonitor monitor)=>new {state=monitor.Current,unavailable=monitor.Unavailable});
app.MapGet("/health", async (AppDb db) => await db.Database.CanConnectAsync() ? Results.Ok(new { status = "healthy" }) : Results.StatusCode(503));
app.MapFallback("/api/{**path}", () => Results.NotFound());
app.MapFallbackToFile("index.html");
app.Run();
