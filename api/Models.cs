using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace JanSaathi;

public class Citizen {
    public int Id { get; set; }
    [MaxLength(254)] public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public bool IsAdmin { get; set; }
    public int? Age { get; set; }
    public int Income { get; set; }
    public string Category { get; set; } = "";
    public string Occupation { get; set; } = "";
    public string District { get; set; } = "";
}
public record Credentials([Required, EmailAddress, MaxLength(254)] string Email,
    [Required, StringLength(128, MinimumLength=10)] string Password);
public record Profile([property: System.Text.Json.Serialization.JsonRequired] [Range(0,120)] int Age, [property: System.Text.Json.Serialization.JsonRequired] [Range(0,int.MaxValue)] int Income,
    [Required, MaxLength(100)] string Category, [Required, MaxLength(100)] string Occupation,
    [Required, MaxLength(100)] string District);
public class Scheme {
    public int Id { get; set; }
    [Required, MaxLength(150)] public string Name { get; set; } = "";
    [Required, MaxLength(1200)] public string Description { get; set; } = "";
    [Range(0,120)] public int MinAge { get; set; }
    [Range(0,120)] public int MaxAge { get; set; } = 120;
    [Range(0,int.MaxValue)] public int? MaxIncome { get; set; }
    [MaxLength(100)] public string Category { get; set; } = "";
    [MaxLength(100)] public string Occupation { get; set; } = "";
    [MaxLength(100)] public string District { get; set; } = "";
    [Required, MaxLength(1000)] public string Documents { get; set; } = "";
    [Required, MaxLength(1000)] public string NextSteps { get; set; } = "";
    public bool IsSample => true;
}
public class Grievance {
    public int Id { get; set; }
    public int CitizenId { get; set; }
    public string Subject { get; set; } = "";
    public string Details { get; set; } = "";
    public string Status { get; set; } = "Open";
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}
public record Complaint([Required, MaxLength(150)] string Subject, [Required, MaxLength(2000)] string Details);
public record StatusChange([Required, RegularExpression("^(Open|In review|Resolved)$")] string Status);
public class AppDb(DbContextOptions<AppDb> options) : DbContext(options) {
    public DbSet<Citizen> Citizens => Set<Citizen>();
    public DbSet<Scheme> Schemes => Set<Scheme>();
    public DbSet<Grievance> Grievances => Set<Grievance>();
    protected override void OnModelCreating(ModelBuilder model) {
        model.Entity<Citizen>().HasIndex(x => x.Email).IsUnique();
        model.Entity<Grievance>().HasOne<Citizen>().WithMany().HasForeignKey(x => x.CitizenId);
    }
}
