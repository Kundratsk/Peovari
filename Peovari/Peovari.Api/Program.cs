using Microsoft.EntityFrameworkCore;
using Peovari.Data;
using Peovari.ApplicationServices.Services;
using Peovari.Core.ServiceInterface;

var builder = WebApplication.CreateBuilder(args);

// Register services
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Register database context
builder.Services.AddDbContext<PeovariDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IRentalItemService, RentalItemService>();
builder.Services.AddScoped<IBookingService, BookingService>();

var app = builder.Build();

// Configure HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();