namespace JanSaathi;

public static class Eligibility {
    public static string[]? Reasons(Citizen person, Scheme scheme) {
        if (person.Age is null || person.Age < scheme.MinAge || person.Age > scheme.MaxAge ||
            person.Income > scheme.MaxIncome) return null;
        var reasons = new List<string> { $"Your age ({person.Age}) is within {scheme.MinAge}–{scheme.MaxAge}." };
        if (scheme.MaxIncome.HasValue) reasons.Add($"Your annual income is within the sample limit of ₹{scheme.MaxIncome:N0}.");
        foreach (var (label, actual, required) in new[] {
            ("category", person.Category, scheme.Category), ("occupation", person.Occupation, scheme.Occupation),
            ("district", person.District, scheme.District) }) {
            if (string.IsNullOrWhiteSpace(required)) continue;
            if (!string.Equals(actual.Trim(), required.Trim(), StringComparison.OrdinalIgnoreCase)) return null;
            reasons.Add($"Your {label} matches {required}.");
        }
        return reasons.ToArray();
    }
}
