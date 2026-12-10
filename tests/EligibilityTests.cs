using Xunit;

namespace JanSaathi.Tests;

public class EligibilityTests {
    [Theory]
    [InlineData(18, 200000, "General", "Student", " lucknow ", true)]
    [InlineData(25, 200000, "general", "student", "Lucknow", true)]
    [InlineData(17, 200000, "General", "Student", "Lucknow", false)]
    [InlineData(26, 200000, "General", "Student", "Lucknow", false)]
    [InlineData(18, 200001, "General", "Student", "Lucknow", false)]
    [InlineData(18, 200000, "Other", "Student", "Lucknow", false)]
    [InlineData(18, 200000, "General", "Worker", "Lucknow", false)]
    [InlineData(18, 200000, "General", "Student", "Agra", false)]
    [InlineData(null, 0, "General", "Student", "Lucknow", false)]
    public void AppliesAllConfiguredRules(int? age, int income, string category, string occupation, string district, bool eligible) {
        var citizen = new Citizen { Age = age, Income = income, Category = category, Occupation = occupation, District = district };
        var scheme = new Scheme { MinAge = 18, MaxAge = 25, MaxIncome = 200000, Category = "General", Occupation = "Student", District = "Lucknow" };
        var reasons = Eligibility.Reasons(citizen, scheme);
        if (eligible) {
            Assert.NotNull(reasons);
            Assert.Equal(5, reasons.Length);
        } else {
            Assert.Null(reasons);
        }
    }

    [Fact]
    public void AllowsUnrestrictedProfile() {
        Assert.Single(Eligibility.Reasons(new Citizen { Age = 40, Income = int.MaxValue }, new Scheme())!);
    }
}
