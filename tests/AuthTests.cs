using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Xunit;

namespace JanSaathi.Tests;

public class AuthTests {
    readonly SymmetricSecurityKey key = new(RandomNumberGenerator.GetBytes(32));

    [Fact]
    public void HashesAndVerifiesPassword() {
        var auth = new Auth(new PasswordHasher<Citizen>(), key);
        var citizen = new Citizen();
        const string password = "unit-test-password";
        auth.SetPassword(citizen, password);
        Assert.NotEqual(password, citizen.PasswordHash);
        Assert.True(auth.Verify(citizen, password));
        Assert.False(auth.Verify(citizen, password + "!"));
    }

    [Theory]
    [InlineData(false, "Citizen")]
    [InlineData(true, "Admin")]
    public void SignsJwtWithSubjectAndRole(bool admin, string role) {
        var auth = new Auth(new PasswordHasher<Citizen>(), key);
        var token = auth.Token(new Citizen { Id = 42, IsAdmin = admin });
        var handler = new JwtSecurityTokenHandler();
        var parameters = new TokenValidationParameters {
            ValidIssuer = "JanSaathi",
            ValidAudience = "JanSaathi.Web",
            IssuerSigningKey = key,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true
        };
        var principal = handler.ValidateToken(token, parameters, out _);
        Assert.Equal("42", principal.FindFirstValue(ClaimTypes.NameIdentifier));
        Assert.True(principal.IsInRole(role));
        parameters.IssuerSigningKey = new SymmetricSecurityKey(RandomNumberGenerator.GetBytes(32));
        Assert.ThrowsAny<SecurityTokenException>(() => handler.ValidateToken(token, parameters, out _));
    }

    [Fact]
    public void NormalizesEmailForLoginAndUniqueness() {
        Assert.Equal("CITIZEN@EXAMPLE.COM", Auth.Normalize(" citizen@example.com "));
    }
}
