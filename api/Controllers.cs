using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace JanSaathi;

[ApiController, Route("api/schemes")]
public class SchemesController(AppDb db) : ControllerBase {
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> List([FromQuery] string? search, [FromQuery] string? sector) {
        var query = db.Schemes.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search)) query = query.Where(x => x.Name.Contains(search) || x.Description.Contains(search) || x.Eligibility.Contains(search));
        if (!string.IsNullOrWhiteSpace(sector)) query = query.Where(x => x.Sector == sector);
        return Ok(await query.OrderBy(x => x.Name).ToListAsync());
    }
}

[ApiController, Route("api/auth")]
public class AuthController(AppDb db, Auth auth) : ControllerBase {
    [HttpPost("register")]
    public async Task<IActionResult> Register(Credentials input) {
        var user = new Citizen { Email = Auth.Normalize(input.Email) };
        auth.SetPassword(user, input.Password);
        db.Citizens.Add(user);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 }) {
            return Conflict(new { detail = "Email already registered." });
        }
        return Ok(new { token = auth.Token(user), isAdmin = false });
    }
    [HttpPost("login")]
    public async Task<IActionResult> Login(Credentials input) {
        var email = Auth.Normalize(input.Email);
        var user = await db.Citizens.SingleOrDefaultAsync(x => x.Email == email);
        if (user == null || !auth.Verify(user,input.Password)) return Unauthorized(new { detail = "Invalid email or password." });
        return Ok(new { token = auth.Token(user), user.IsAdmin });
    }
}

[ApiController, Authorize, Route("api")]
public class CitizenController(AppDb db) : ControllerBase {
    int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile() => Ok(await db.Citizens.Where(x => x.Id == UserId)
        .Select(x => new { x.Age, x.Income, x.Category, x.Occupation, x.District, x.IsUpResident, x.IsFemale, x.IsWidowed, x.ChildrenCount, x.EducationLevel, x.HasOtherGovtPension, x.HasOtherLoanSubsidy }).SingleAsync());
    [HttpPut("profile")]
    public async Task<IActionResult> Save(Profile input) {
        var user = await db.Citizens.FindAsync(UserId);
        if (user == null) return Unauthorized();
        (user.Age,user.Income,user.Category,user.Occupation,user.District) =
            (input.Age,input.Income,input.Category.Trim(),input.Occupation.Trim(),input.District.Trim());
        (user.IsUpResident,user.IsFemale,user.IsWidowed,user.ChildrenCount,user.EducationLevel,user.HasOtherGovtPension,user.HasOtherLoanSubsidy) =
            (input.IsUpResident,input.IsFemale,input.IsWidowed,input.ChildrenCount,input.EducationLevel,input.HasOtherGovtPension,input.HasOtherLoanSubsidy);
        await db.SaveChangesAsync();
        return NoContent();
    }
    [HttpGet("matches")]
    public async Task<IActionResult> Matches(string? search, string? district) {
        var user = await db.Citizens.FindAsync(UserId);
        if (user?.Age == null) return BadRequest(new { detail = "Save your profile first." });
        var query = db.Schemes.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search)) query = query.Where(x => x.Name.Contains(search) || x.Description.Contains(search));
        if (!string.IsNullOrWhiteSpace(district)) query = query.Where(x => x.District == district);
        var schemes = await query.OrderBy(x => x.Name).ToListAsync();
        return Ok(schemes.Select(scheme => new { scheme, reasons = Eligibility.Reasons(user,scheme) }).Where(x => x.reasons != null));
    }
    [HttpGet("grievances")]
    public async Task<IActionResult> Grievances() => Ok(await db.Grievances.Where(x => x.CitizenId == UserId)
        .OrderByDescending(x => x.Id).ToListAsync());
    [HttpGet("saved-schemes")]
    public async Task<IActionResult> SavedSchemes() => Ok(await db.SavedSchemes.AsNoTracking()
        .Where(x => x.CitizenId == UserId).OrderByDescending(x => x.SavedUtc)
        .Join(db.Schemes, saved => saved.SchemeId, scheme => scheme.Id, (_, scheme) => scheme).ToListAsync());
    [HttpPost("saved-schemes/{schemeId:int}")]
    public async Task<IActionResult> SaveScheme(int schemeId) {
        if (!await db.Schemes.AnyAsync(x => x.Id == schemeId)) return NotFound();
        if (!await db.SavedSchemes.AnyAsync(x => x.CitizenId == UserId && x.SchemeId == schemeId)) {
            db.SavedSchemes.Add(new SavedScheme { CitizenId = UserId, SchemeId = schemeId });
            await db.SaveChangesAsync();
        }
        return NoContent();
    }
    [HttpDelete("saved-schemes/{schemeId:int}")]
    public async Task<IActionResult> UnsaveScheme(int schemeId) {
        await db.SavedSchemes.Where(x => x.CitizenId == UserId && x.SchemeId == schemeId).ExecuteDeleteAsync();
        return NoContent();
    }
    [HttpPost("grievances")]
    public async Task<IActionResult> FileComplaint(Complaint input) {
        var item = new Grievance { CitizenId = UserId, Subject = input.Subject.Trim(), Details = input.Details.Trim() };
        db.Grievances.Add(item);
        await db.SaveChangesAsync();
        return Ok(item);
    }
}

[ApiController, Authorize(Roles="Admin"), Route("api/admin")]
public class AdminController(AppDb db) : ControllerBase {
    [HttpGet("schemes")]
    public async Task<IActionResult> List() => Ok(await db.Schemes.OrderBy(x => x.Name).ToListAsync());
    [HttpPost("schemes")]
    public async Task<IActionResult> Create(Scheme scheme) {
        if (scheme.MinAge > scheme.MaxAge) return BadRequest(new { detail = "Minimum age exceeds maximum age." });
        scheme.Id = 0;
        db.Schemes.Add(scheme);
        await db.SaveChangesAsync();
        return Ok(scheme);
    }
    [HttpPut("schemes/{id:int}")]
    public async Task<IActionResult> Update(int id, Scheme scheme) {
        if (scheme.MinAge > scheme.MaxAge) return BadRequest(new { detail = "Minimum age exceeds maximum age." });
        var existing = await db.Schemes.FindAsync(id);
        if (existing == null) return NotFound();
        scheme.Id = id;
        db.Entry(existing).CurrentValues.SetValues(scheme);
        await db.SaveChangesAsync();
        return NoContent();
    }
    [HttpDelete("schemes/{id:int}")]
    public async Task<IActionResult> Delete(int id) => await db.Schemes.Where(x => x.Id == id).ExecuteDeleteAsync() == 1 ? NoContent() : NotFound();
    [HttpGet("grievances")]
    public async Task<IActionResult> Queue() => Ok(await db.Grievances.OrderByDescending(x => x.Id).ToListAsync());
    [HttpPut("grievances/{id:int}")]
    public async Task<IActionResult> Status(int id, StatusChange change) =>
        await db.Grievances.Where(x => x.Id == id).ExecuteUpdateAsync(set => set.SetProperty(x => x.Status,change.Status)) == 1 ? NoContent() : NotFound();
}
