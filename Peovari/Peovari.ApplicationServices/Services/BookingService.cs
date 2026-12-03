using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Peovari.Core.Domain;
using Peovari.Core.Dto;
using Peovari.Core.Enums;
using Peovari.Core.ServiceInterface;
using Peovari.Core.Settings;
using Peovari.Data;
using System.Data;
using System.Globalization;
using System.Net;

namespace Peovari.ApplicationServices.Services
{
    public class BookingService : IBookingService
    {
        private readonly PeovariDbContext _context;
        private readonly IEmailService _emailService;
        private readonly EmailSettings _emailSettings;
        private readonly ILogger<BookingService> _logger;

        public BookingService(
            PeovariDbContext context,
            IEmailService emailService,
            IOptions<EmailSettings> emailSettings,
            ILogger<BookingService> logger)
        {
            _context = context;
            _emailService = emailService;
            _emailSettings = emailSettings.Value;
            _logger = logger;
        }

        // Get all bookings
        public async Task<IEnumerable<BookingDto>> GetAllAsync()
        {
            var bookings = await _context.Bookings
                .AsNoTracking()
                .Include(x => x.RentalItem)
                .ToListAsync();

            return bookings.Select(MapToDto);
        }

        // Get booking by ID
        public async Task<BookingDto?> GetByIdAsync(Guid id)
        {
            var booking = await _context.Bookings
                .AsNoTracking()
                .Include(x => x.RentalItem)
                .FirstOrDefaultAsync(x => x.Id == id);

            return booking == null ? null : MapToDto(booking);
        }

        // Create booking
        public async Task<BookingDto> CreateAsync(CreateBookingDto dto)
        {
            var today = DateOnly.FromDateTime(
                TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow, "Europe/Tallinn"));

            if (dto.RentalItemId == Guid.Empty)
                throw new ArgumentException("Rental item ID is required.");

            if (dto.StartDate < today)
                throw new ArgumentException("Start date cannot be in the past.");

            if (dto.EndDate < dto.StartDate)
                throw new ArgumentException("Invalid rental period.");

            if (dto.EndDate.DayNumber - dto.StartDate.DayNumber + 1 > 30)
                throw new ArgumentException("Rental period cannot exceed 30 days.");

            if (dto.Quantity <= 0)
                throw new ArgumentException("Invalid quantity.");

            Booking booking;

            await using (var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable))
            {
                var rentalItem = await _context.RentalItems
                    .FirstOrDefaultAsync(x =>
                        x.Id == dto.RentalItemId && x.IsActive);

                if (rentalItem == null)
                    throw new InvalidOperationException("Rental item not found.");

                var isAvailable = await IsAvailableAsync(
                    dto.RentalItemId,
                    dto.StartDate,
                    dto.EndDate,
                    dto.Quantity);

                if (!isAvailable)
                    throw new InvalidOperationException(
                        "Rental item is not available.");

                int rentalDays =
                    dto.EndDate.DayNumber - dto.StartDate.DayNumber + 1;

                booking = new Booking
                {
                    Id = Guid.NewGuid(),
                    RentalItemId = rentalItem.Id,
                    RentalItem = rentalItem,
                    CustomerName = dto.CustomerName,
                    CustomerEmail = dto.CustomerEmail,
                    CustomerPhone = dto.CustomerPhone,
                    StartDate = dto.StartDate,
                    EndDate = dto.EndDate,
                    Quantity = dto.Quantity,
                    TotalPrice =
                        (rentalItem.PricePerDay +
                        (rentalDays - 1) * rentalItem.AdditionalDayPrice)
                        * dto.Quantity,
                    EventAddress = dto.EventAddress,
                    Notes = dto.Notes,
                    Status = BookingStatus.Pending,
                    CreatedAt = DateTime.UtcNow
                };

                await _context.Bookings.AddAsync(booking);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }

            // Send emails after the database transaction has finished
            await SendBookingCreatedEmailsAsync(booking);

            return MapToDto(booking);
        }

        // Update booking status
        public async Task<BookingDto?> UpdateStatusAsync(
            Guid id, BookingStatus status)
        {
            var booking = await _context.Bookings
                .Include(x => x.RentalItem)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (booking == null)
                return null;

            bool validTransition = booking.Status switch
            {
                BookingStatus.Pending =>
                    status == BookingStatus.Confirmed ||
                    status == BookingStatus.Rejected ||
                    status == BookingStatus.Cancelled,

                BookingStatus.Confirmed =>
                    status == BookingStatus.Completed ||
                    status == BookingStatus.Cancelled,

                _ => false
            };

            if (!validTransition)
                throw new InvalidOperationException(
                    "Invalid booking status transition.");

            booking.Status = status;
            booking.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Send booking status notification
            await SendBookingStatusEmailAsync(booking);

            return MapToDto(booking);
        }

        // Check rental item availability
        public async Task<bool> IsAvailableAsync(
            Guid rentalItemId,
            DateOnly startDate,
            DateOnly endDate,
            int quantity)
        {
            var today = DateOnly.FromDateTime(
                TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow, "Europe/Tallinn"));

            if (rentalItemId == Guid.Empty)
                return false;

            if (startDate < today)
                return false;

            if (endDate < startDate)
                return false;

            if (endDate.DayNumber - startDate.DayNumber + 1 > 30)
                return false;

            if (quantity <= 0)
                return false;

            var rentalItem = await _context.RentalItems
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.Id == rentalItemId && x.IsActive);

            if (rentalItem == null || quantity > rentalItem.Quantity)
                return false;

            var overlappingBookings = await _context.Bookings
                .AsNoTracking()
                .Where(x =>
                    x.RentalItemId == rentalItemId &&
                    x.StartDate <= endDate &&
                    x.EndDate >= startDate &&
                    (x.Status == BookingStatus.Pending ||
                     x.Status == BookingStatus.Confirmed))
                .ToListAsync();

            for (int day = startDate.DayNumber;
                 day <= endDate.DayNumber;
                 day++)
            {
                var date = DateOnly.FromDayNumber(day);

                int bookedQuantity = overlappingBookings
                    .Where(x =>
                        x.StartDate <= date &&
                        x.EndDate >= date)
                    .Sum(x => x.Quantity);

                if (quantity > rentalItem.Quantity - bookedQuantity)
                    return false;
            }

            return true;
        }

        // Get daily availability for the public calendar
        public async Task<IEnumerable<AvailabilityDayDto>> GetCalendarAvailabilityAsync(
            Guid rentalItemId,
            DateOnly startDate,
            DateOnly endDate)
        {
            var today = DateOnly.FromDateTime(
                TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow, "Europe/Tallinn"));

            // Validate request
            if (rentalItemId == Guid.Empty)
                throw new ArgumentException("Rental item ID is required.");

            if (endDate < startDate)
                throw new ArgumentException("Invalid date range.");

            if (endDate.DayNumber - startDate.DayNumber + 1 > 93)
                throw new ArgumentException("Date range cannot exceed 93 days.");

            // Find rental item
            var rentalItem = await _context.RentalItems
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.Id == rentalItemId && x.IsActive);

            if (rentalItem == null)
                throw new InvalidOperationException("Rental item not found.");

            // Get overlapping bookings
            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(x =>
                    x.RentalItemId == rentalItemId &&
                    x.StartDate <= endDate &&
                    x.EndDate >= startDate &&
                    (x.Status == BookingStatus.Pending ||
                     x.Status == BookingStatus.Confirmed))
                .Select(x => new
                {
                    x.StartDate,
                    x.EndDate,
                    x.Quantity
                })
                .ToListAsync();

            var result = new List<AvailabilityDayDto>();

            // Calculate availability for each day
            for (int day = startDate.DayNumber;
                 day <= endDate.DayNumber;
                 day++)
            {
                var date = DateOnly.FromDayNumber(day);

                int bookedQuantity = bookings
                    .Where(x =>
                        x.StartDate <= date &&
                        x.EndDate >= date)
                    .Sum(x => x.Quantity);

                int availableQuantity = date < today
                    ? 0
                    : Math.Max(0, rentalItem.Quantity - bookedQuantity);

                result.Add(new AvailabilityDayDto
                {
                    Date = date,
                    AvailableQuantity = availableQuantity,
                    IsAvailable = availableQuantity > 0
                });
            }

            return result;
        }

        // Send emails when a new booking is created
        private async Task SendBookingCreatedEmailsAsync(Booking booking)
        {
            string customerName = Encode(booking.CustomerName);
            string customerEmail = Encode(booking.CustomerEmail);
            string customerPhone = Encode(booking.CustomerPhone);
            string eventAddress = Encode(booking.EventAddress);
            string notes = Encode(booking.Notes ?? "Lisainfo puudub.");

            string bookingSummary = BuildBookingSummary(booking);

            // Customer email
            string customerBody = $"""
                <h2>Täname broneerimistaotluse eest!</h2>

                <p>Tere, {customerName}!</p>

                <p>Oleme sinu broneerimistaotluse edukalt kätte saanud.</p>

                {bookingSummary}

                <p>
                    <strong>Staatus:</strong>
                    <span style="color:#a16207;">Ootel</span>
                </p>

                <p>
                    Sinu broneering ei ole veel kinnitatud.
                    Vaatame taotluse üle ja anname sulle teada,
                    kui broneering on kinnitatud.
                </p>
                """;

            await TrySendEmailAsync(
                booking.Id,
                booking.CustomerEmail,
                "Peovari – broneerimistaotlus vastu võetud",
                BuildEmailTemplate(customerBody),
                "Customer");

            // Administrator email
            string adminBody = $"""
                <h2>Uus broneerimistaotlus!</h2>

                <p>Peovari veebilehele saabus uus broneering.</p>

                <h3>Kliendi andmed</h3>

                <p><strong>Nimi:</strong> {customerName}</p>
                <p><strong>E-post:</strong> {customerEmail}</p>
                <p><strong>Telefon:</strong> {customerPhone}</p>
                <p><strong>Aadress:</strong> {eventAddress}</p>
                <p><strong>Lisainfo:</strong> {notes}</p>

                {bookingSummary}

                <p><strong>Broneeringu ID:</strong> {booking.Id}</p>

                <p>Broneeringu kinnitamiseks ava Peovari adminipaneel.</p>
                """;

            await TrySendEmailAsync(
                booking.Id,
                _emailSettings.AdminEmail,
                "Peovari – uus broneering",
                BuildEmailTemplate(adminBody),
                "Admin");
        }

        // Send email when booking status changes
        private async Task SendBookingStatusEmailAsync(Booking booking)
        {
            var (subject, title, description, color) = booking.Status switch
            {
                BookingStatus.Confirmed => (
                    "Peovari – broneering kinnitatud",
                    "Sinu broneering on kinnitatud!",
                    "Ootame põnevusega sinu üritust. Sinu rendivarustus on broneeritud.",
                    "#15803d"
                ),

                BookingStatus.Rejected => (
                    "Peovari – broneering tagasi lükatud",
                    "Broneeringut ei olnud võimalik kinnitada",
                    "Kahjuks ei saanud me sinu broneerimistaotlust kinnitada.",
                    "#b91c1c"
                ),

                BookingStatus.Cancelled => (
                    "Peovari – broneering tühistatud",
                    "Sinu broneering on tühistatud",
                    "Sinu broneering on tühistatud. Küsimuste korral võta meiega ühendust.",
                    "#b91c1c"
                ),

                BookingStatus.Completed => (
                    "Peovari – täname sind!",
                    "Täname, et valisid Peovari!",
                    "Loodame, et sinu üritus õnnestus. Ootame sind tagasi!",
                    "#234d3c"
                ),

                _ => ("", "", "", "")
            };

            if (string.IsNullOrEmpty(subject))
                return;

            string customerName = Encode(booking.CustomerName);

            string body = $"""
                <h2 style="color:{color};">{title}</h2>

                <p>Tere, {customerName}!</p>

                <p>{description}</p>

                {BuildBookingSummary(booking)}

                <p><strong>Broneeringu ID:</strong> {booking.Id}</p>
                """;

                    await TrySendEmailAsync(
                        booking.Id,
                        booking.CustomerEmail,
                        subject,
                        BuildEmailTemplate(body),
                        "Customer");
        }

        // Build booking details for emails
        private static string BuildBookingSummary(Booking booking)
        {
            string rentalItemName = Encode(booking.RentalItem.Name);

            string totalPrice = booking.TotalPrice.ToString(
                "C",
                CultureInfo.GetCultureInfo("et-EE"));

            return $"""
                <div style="
                    background-color:#f5f7f5;
                    border:1px solid #dce8df;
                    border-radius:12px;
                    padding:20px;
                    margin:20px 0;">

                    <h3>Broneeringu andmed</h3>

                    <p>
                        <strong>Renditoode:</strong>
                        {rentalItemName}
                    </p>

                    <p>
                        <strong>Alguskuupäev:</strong>
                        {booking.StartDate:dd.MM.yyyy}
                    </p>

                    <p>
                        <strong>Lõppkuupäev:</strong>
                        {booking.EndDate:dd.MM.yyyy}
                    </p>

                    <p>
                        <strong>Kogus:</strong>
                        {booking.Quantity} tk
                    </p>

                    <p style="font-size:20px;color:#234d3c;">
                        <strong>Koguhind: {totalPrice}</strong>
                    </p>
                </div>
                """;
        }

        // Build common email design
        private static string BuildEmailTemplate(string content)
        {
            return $"""
                <!DOCTYPE html>
                <html lang="et">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport"
                          content="width=device-width, initial-scale=1.0">
                </head>

                <body style="
                    margin:0;
                    padding:20px;
                    background-color:#fafaf7;
                    font-family:Arial,sans-serif;
                    color:#17221c;
                    line-height:1.6;">

                    <div style="
                        max-width:600px;
                        margin:auto;
                        background-color:#ffffff;
                        border:1px solid #e5e7eb;
                        border-radius:12px;
                        overflow:hidden;">

                        <div style="
                            background-color:#234d3c;
                            color:#ffffff;
                            padding:30px;">

                            <h1 style="margin:0;">Peovari.</h1>

                            <p style="margin-bottom:0;">
                                Sinu üritus, meie varjualune.
                            </p>
                        </div>

                        <div style="padding:30px;">

                            {content}

                            <p>
                                Parimate soovidega,<br>
                                <strong>Peovari</strong>
                            </p>
                        </div>

                        <div style="
                            background-color:#f5f7f5;
                            padding:20px;
                            text-align:center;
                            color:#6b7280;
                            font-size:12px;">

                            See on automaatselt saadetud e-kiri.

                        </div>
                    </div>
                </body>
                </html>
                """;
        }

        // Send email without interrupting the booking process
        private async Task TrySendEmailAsync(
            Guid bookingId,
            string toEmail,
            string subject,
            string htmlBody,
            string recipientType)
        {
            try
            {
                await _emailService.SendEmailAsync(
                    toEmail,
                    subject,
                    htmlBody);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    "Email sending failed for booking {BookingId}. " +
                    "Recipient: {RecipientType}. Error: {ErrorType}",
                    bookingId,
                    recipientType,
                    ex.GetType().Name);
            }
        }

        // Protect HTML from user-provided content
        private static string Encode(string value)
        {
            return WebUtility.HtmlEncode(value);
        }

        // Convert entity to DTO
        private static BookingDto MapToDto(Booking booking)
        {
            return new BookingDto
            {
                Id = booking.Id,
                RentalItemId = booking.RentalItemId,
                RentalItemName = booking.RentalItem.Name,
                CustomerName = booking.CustomerName,
                CustomerEmail = booking.CustomerEmail,
                CustomerPhone = booking.CustomerPhone,
                StartDate = booking.StartDate,
                EndDate = booking.EndDate,
                Quantity = booking.Quantity,
                TotalPrice = booking.TotalPrice,
                EventAddress = booking.EventAddress,
                Notes = booking.Notes,
                Status = booking.Status,
                CreatedAt = booking.CreatedAt,
                UpdatedAt = booking.UpdatedAt
            };
        }
    }
}