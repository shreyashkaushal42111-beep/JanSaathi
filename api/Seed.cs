using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
namespace JanSaathi;

public static class Seed {
    public static async Task Admin(AppDb db, Auth auth, string email, string password) {
        if (!new EmailAddressAttribute().IsValid(email) || email.Length > 254 || string.IsNullOrWhiteSpace(password) || password.Length is < 10 or > 128)
            throw new InvalidOperationException("Invalid administrator email or password.");
        var normalized = Auth.Normalize(email);
        var existing = await db.Citizens.SingleOrDefaultAsync(x => x.Email == normalized);
        if (existing?.IsAdmin == true) {
            auth.SetPassword(existing, password);
            await db.SaveChangesAsync();
            return;
        }
        if (existing != null) throw new InvalidOperationException("Admin email belongs to a citizen.");
        var admin = new Citizen { Email = normalized, IsAdmin = true };
        auth.SetPassword(admin,password);
        db.Citizens.Add(admin);
        await db.SaveChangesAsync();
    }
}
