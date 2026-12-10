namespace JanSaathi;

public static class Eligibility {
    public static string[]? Reasons(Citizen person, Scheme scheme) {
        if (person.Age is null || person.Age < scheme.MinAge || person.Age > scheme.MaxAge ||
            person.Income > scheme.MaxIncome) return null;
        var reasons = new List<string>();
        if (scheme.MinAge > 0 || scheme.MaxAge < 120) reasons.Add($"Your age ({person.Age}) is within the listed range of {scheme.MinAge}–{scheme.MaxAge}.");
        if (scheme.MaxIncome.HasValue) reasons.Add($"Your annual family income is within the listed cap of ₹{scheme.MaxIncome:N0}.");
        if (scheme.RequiresUpResident && !person.IsUpResident) return null;
        if (scheme.RequiresUpResident) reasons.Add("You confirmed permanent Uttar Pradesh residence.");
        if (scheme.RequiresFemale && !person.IsFemale) return null;
        if (scheme.RequiresFemale) reasons.Add("Your profile meets the listed beneficiary group.");
        if (scheme.RequiresWidowed && !person.IsWidowed) return null;
        if (scheme.RequiresWidowed) reasons.Add("You confirmed the listed marital status.");
        if (scheme.MaxChildren.HasValue && person.ChildrenCount > scheme.MaxChildren) return null;
        if (scheme.MaxChildren.HasValue) reasons.Add($"Your reported number of children is within the listed limit of {scheme.MaxChildren}.");
        if (scheme.MinEducationLevel.HasValue && person.EducationLevel < scheme.MinEducationLevel) return null;
        if (scheme.MinEducationLevel.HasValue) reasons.Add("Your reported education meets the listed minimum.");
        if (scheme.DisallowOtherGovtPension && person.HasOtherGovtPension) return null;
        if (scheme.DisallowOtherGovtPension) reasons.Add("You confirmed you do not receive another government pension.");
        if (scheme.DisallowOtherLoanSubsidy && person.HasOtherLoanSubsidy) return null;
        if (scheme.DisallowOtherLoanSubsidy) reasons.Add("You confirmed you do not receive another government loan subsidy.");
        foreach (var (label, actual, required) in new[] {
            ("category", person.Category, scheme.Category), ("occupation", person.Occupation, scheme.Occupation),
            ("district", person.District, scheme.District) }) {
            if (string.IsNullOrWhiteSpace(required)) continue;
            if (!string.Equals(actual.Trim(), required.Trim(), StringComparison.OrdinalIgnoreCase)) return null;
            reasons.Add($"Your {label} matches {required}.");
        }
        if (reasons.Count == 0) reasons.Add("No additional age or income restriction is configured in this guide.");
        return reasons.ToArray();
    }
}
