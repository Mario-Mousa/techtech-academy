using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
builder.Services.AddCors(options => options.AddPolicy("storefront", policy => policy
    .WithOrigins(builder.Configuration["Storefront:Origin"] ?? "http://localhost:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()));
builder.Services.AddScoped<IStoreRepository, InMemoryStoreRepository>();

var app = builder.Build();
app.UseCors("storefront");
if (app.Environment.IsDevelopment()) app.MapOpenApi();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

var catalog = app.MapGroup("/api/catalog");
catalog.MapGet("/items", async (IStoreRepository repository, CancellationToken ct) =>
    Results.Ok(await repository.ListCatalogAsync(ct)));

var contacts = app.MapGroup("/api/contact");
contacts.MapPost("/enquiries", async (CreateEnquiryRequest request, IStoreRepository repository, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Message))
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["form"] = ["Name, email, and message are required."] });
    await repository.CreateEnquiryAsync(request, ct);
    return Results.Created("/api/contact/enquiries", new { success = true });
});

var orders = app.MapGroup("/api/orders");
orders.MapPost("/", async (CreateOrderRequest request, ClaimsPrincipal user, IStoreRepository repository, CancellationToken ct) =>
{
    var subject = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue("sub");
    if (string.IsNullOrWhiteSpace(subject)) return Results.Unauthorized();
    if (request.Items.Count is < 1 or > 20) return Results.ValidationProblem(new Dictionary<string, string[]> { ["items"] = ["Add between 1 and 20 items."] });
    var order = await repository.CreatePendingOrderAsync(subject, request, ct);
    return Results.Created($"/api/orders/{order.Id}", order);
});

app.Run();

public record CatalogItemDto(string Id, string Kind, string Title, int Price, int CatalogPriority);
public record CartLineRequest(string Id, string Kind, int Quantity);
public record CreateOrderRequest(List<CartLineRequest> Items);
public record CreateEnquiryRequest(string Name, string Email, string Message);
public record OrderDto(string Id, string Status, int Total, DateTimeOffset CreatedAt);

public interface IStoreRepository
{
    Task<IReadOnlyList<CatalogItemDto>> ListCatalogAsync(CancellationToken cancellationToken);
    Task CreateEnquiryAsync(CreateEnquiryRequest request, CancellationToken cancellationToken);
    Task<OrderDto> CreatePendingOrderAsync(string subject, CreateOrderRequest request, CancellationToken cancellationToken);
}

public sealed class InMemoryStoreRepository : IStoreRepository
{
    private static readonly CatalogItemDto[] Catalog =
    [
        new("react-pop", "course", "React Pop Interface", 899, 2),
        new("css-loud", "course", "CSS Loud Layouts", 699, 3),
        new("aspnet-api", "course", "ASP.NET API Foundations", 1099, 4),
        new("database-bites", "course", "Database Bites", 799, 5),
        new("fullstack-shop", "course", "Full Stack Storefront", 1499, 1),
        new("portfolio-punch", "course", "Portfolio Punch", 499, 6),
        new("frontend-pro", "diploma", "Frontend Pro Diploma", 3499, 2),
        new("backend-builder", "diploma", "Backend Builder Diploma", 3799, 3),
        new("fullstack-launch", "diploma", "Full Stack Launch Diploma", 5499, 1),
        new("career-sprint", "diploma", "Career Sprint Diploma", 1999, 4),
    ];

    public Task<IReadOnlyList<CatalogItemDto>> ListCatalogAsync(CancellationToken cancellationToken) => Task.FromResult<IReadOnlyList<CatalogItemDto>>(Catalog);
    public Task CreateEnquiryAsync(CreateEnquiryRequest request, CancellationToken cancellationToken) => Task.CompletedTask;
    public Task<OrderDto> CreatePendingOrderAsync(string subject, CreateOrderRequest request, CancellationToken cancellationToken)
    {
        var lines = request.Items.Select(line => new { Line = line, Catalog = Catalog.SingleOrDefault(item => item.Id == line.Id && item.Kind == line.Kind) }).ToList();
        if (lines.Any(line => line.Catalog is null || line.Line.Quantity is < 1 or > 10)) throw new BadHttpRequestException("Invalid checkout line.");
        var total = lines.Sum(line => line.Catalog!.Price * line.Line.Quantity);
        return Task.FromResult(new OrderDto($"TNT-{Guid.NewGuid():N}".ToUpperInvariant(), "pending_payment", total, DateTimeOffset.UtcNow));
    }
}
