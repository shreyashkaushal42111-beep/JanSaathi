using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace JanSaathi;

public class Auth(IPasswordHasher<Citizen> passwords, SymmetricSecurityKey key) {
    public static string Normalize(string email) => email.Trim().ToUpperInvariant();
    public void SetPassword(Citizen user, string password) => user.PasswordHash = passwords.HashPassword(user, password);
    public bool Verify(Citizen user, string password) =>
        passwords.VerifyHashedPassword(user, user.PasswordHash, password) != PasswordVerificationResult.Failed;
    public string Token(Citizen user) {
        var claims = new[] { new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Role, user.IsAdmin ? "Admin" : "Citizen") };
        var jwt = new JwtSecurityToken("JanSaathi", "JanSaathi.Web", claims, expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return new JwtSecurityTokenHandler().WriteToken(jwt);
    }
}
