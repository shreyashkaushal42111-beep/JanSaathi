using System.Net.Http.Json;
using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;

namespace JanSaathi;

public sealed record PlaceOption(string Id, string EnglishName, string? HindiName, int? LgdCode, int? Count = null, string? Type = null);

public sealed class LocationDirectory(HttpClient http, IMemoryCache cache)
{
    private const string BaseUrl = "https://www.voiceofvillage.com/api/v1/";
    private const string UlbUrl = "https://e-nagarsewaup.gov.in/ulbappsmain/showUlbList?type=";

    public Task<IReadOnlyList<PlaceOption>> Districts(CancellationToken ct) => cache.GetOrCreateAsync("up-lgd-districts", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24);
        using var root = await Fetch("states/uttar-pradesh/districts", ct);
        return (IReadOnlyList<PlaceOption>)root.RootElement.GetProperty("data").EnumerateArray().Select(item => new PlaceOption(
            item.GetProperty("id").GetInt32().ToString(), item.GetProperty("name_en").GetString()!, Text(item, "name_local"),
            Number(item, "lgd_code"))).OrderBy(x => x.EnglishName).ToArray();
    })!;

    public Task<IReadOnlyList<PlaceOption>> Tehsils(int districtId, CancellationToken ct) => cache.GetOrCreateAsync($"up-lgd-tehsils:{districtId}", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24);
        using var root = await Fetch($"districts/{districtId}/mandals", ct);
        return (IReadOnlyList<PlaceOption>)root.RootElement.GetProperty("data").EnumerateArray().Select(item => new PlaceOption(
            item.GetProperty("id").GetInt32().ToString(), item.GetProperty("name_en").GetString()!, Text(item, "name_local"),
            Number(item, "lgd_code"), Number(item, "villages"), Text(item, "type"))).OrderBy(x => x.EnglishName).ToArray();
    })!;

    public Task<IReadOnlyList<PlaceOption>> Towns(int districtId, CancellationToken ct) => cache.GetOrCreateAsync($"up-lgd-towns:{districtId}", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24);
        var district = (await Districts(ct)).FirstOrDefault(x => x.Id == districtId.ToString());
        if (district?.LgdCode is null) return (IReadOnlyList<PlaceOption>)Array.Empty<PlaceOption>();
        var kinds = new[] { (Code: "NN", Name: "Nagar Nigam"), (Code: "NPP", Name: "Nagar Palika Parishad"), (Code: "NP", Name: "Nagar Panchayat") };
        var pages = await Task.WhenAll(kinds.Select(async kind => (kind, html: await http.GetStringAsync(UlbUrl + kind.Code, ct))));
        var results = pages.SelectMany(page => ParseTownRows(page.html, page.kind.Code, page.kind.Name))
            .Where(place => SameDistrict(place.District, district.EnglishName))
            .Select(place => new PlaceOption(place.Id, CleanTownName(place.Name, district.EnglishName), null, null, null, place.Type))
            .OrderBy(x => x.EnglishName).ToArray();
        return (IReadOnlyList<PlaceOption>)results;
    })!;

    public Task<IReadOnlyList<PlaceOption>> Villages(int tehsilId, CancellationToken ct) => cache.GetOrCreateAsync($"up-lgd-villages:{tehsilId}", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24);
        using var first = await Fetch($"mandals/{tehsilId}/villages?page=1", ct);
        var firstRoot = first.RootElement;
        var pages = firstRoot.TryGetProperty("pages", out var pageCount) ? pageCount.GetInt32() : 1;
        var results = new List<PlaceOption>();
        AddVillages(firstRoot, results);
        if (pages > 1)
        {
            var requests = Enumerable.Range(2, pages - 1).Select(async page =>
            {
                using var root = await Fetch($"mandals/{tehsilId}/villages?page={page}", ct);
                return root.RootElement.Clone();
            });
            foreach (var root in await Task.WhenAll(requests)) AddVillages(root, results);
        }
        return (IReadOnlyList<PlaceOption>)results.OrderBy(x => x.EnglishName).ToArray();
    })!;

    private async Task<JsonDocument> Fetch(string path, CancellationToken ct)
    {
        using var response = await http.GetAsync(BaseUrl + path, ct);
        response.EnsureSuccessStatusCode();
        return await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync(ct), cancellationToken: ct);
    }

    private sealed record TownRow(string Id, string Name, string District, string Type);

    private static IEnumerable<TownRow> ParseTownRows(string html, string code, string type)
    {
        var index = 0;
        foreach (Match row in Regex.Matches(html, "<tr\\b[^>]*>(.*?)</tr>", RegexOptions.IgnoreCase | RegexOptions.Singleline))
        {
            var cells = Regex.Matches(row.Groups[1].Value, "<td\\b[^>]*>(.*?)</td>", RegexOptions.IgnoreCase | RegexOptions.Singleline)
                .Select(cell => WebUtility.HtmlDecode(Regex.Replace(cell.Groups[1].Value, "<[^>]+>", " ")).Replace('\u00a0', ' '))
                .Select(value => Regex.Replace(value, "\\s+", " ").Trim()).ToArray();
            if (cells.Length < 4 || !int.TryParse(cells[0], out _)) continue;
            index++;
            yield return new TownRow($"{code}:{index}", cells[1], cells[3], type);
        }
    }

    private static bool SameDistrict(string source, string selected)
    {
        static string Key(string value) => Regex.Replace(value, "[^a-z0-9]", "", RegexOptions.IgnoreCase).ToLowerInvariant();
        var a = Key(source); var b = Key(selected);
        if (a == b) return true;
        return b switch
        {
            "ayodhya" => a.StartsWith("ayodhya", StringComparison.Ordinal),
            "kheri" => a is "kheri" or "lakhimpurkheri",
            "gautambuddhanagar" => a is "gautambuddhanagar" or "gbnagar",
            _ => false
        };
    }

    private static string CleanTownName(string town, string district)
    {
        var suffix = " - " + district;
        return town.EndsWith(suffix, StringComparison.OrdinalIgnoreCase) ? town[..^suffix.Length].Trim() : town;
    }

    private static void AddVillages(JsonElement root, ICollection<PlaceOption> places)
    {
        foreach (var item in root.GetProperty("data").EnumerateArray())
        {
            var name = item.GetProperty("name");
            var code = Number(item, "lgd_code");
            var english = Text(name, "en");
            if (code is not null && english is not null)
                places.Add(new PlaceOption(code.Value.ToString(), english, Text(name, "local"), code));
        }
    }

    private static string? Text(JsonElement parent, string property) => parent.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
    private static int? Number(JsonElement parent, string property) => parent.TryGetProperty(property, out var value) && value.TryGetInt32(out var number) ? number : null;
}

[ApiController, AllowAnonymous, Route("api/locations/up")]
public sealed class LocationsController(LocationDirectory directory, ILogger<LocationsController> logger) : ControllerBase
{
    [HttpGet("districts")]
    public async Task<IActionResult> Districts(CancellationToken ct) => await Get(() => directory.Districts(ct));

    [HttpGet("districts/{id:int}/tehsils")]
    public async Task<IActionResult> Tehsils(int id, CancellationToken ct) => await Get(() => directory.Tehsils(id, ct));

    [HttpGet("districts/{id:int}/towns")]
    public async Task<IActionResult> Towns(int id, CancellationToken ct) => await Get(() => directory.Towns(id, ct));

    [HttpGet("tehsils/{id:int}/villages")]
    public async Task<IActionResult> Villages(int id, CancellationToken ct) => await Get(() => directory.Villages(id, ct));

    private async Task<IActionResult> Get(Func<Task<IReadOnlyList<PlaceOption>>> load)
    {
        try { return Ok(await load()); }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            logger.LogWarning(ex, "UP location directory request failed");
            return Problem(statusCode: StatusCodes.Status503ServiceUnavailable, title: "Location directory unavailable", detail: "Try loading the government location list again in a moment.");
        }
    }
}
