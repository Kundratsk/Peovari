using Microsoft.EntityFrameworkCore;
using Peovari.Core.Domain;
using Peovari.Core.Dto;
using Peovari.Core.Enums;
using Peovari.Core.ServiceInterface;
using Peovari.Data;
using System.Data;

namespace Peovari.ApplicationServices.Services
{
    public class BookingService : IBookingService
    {
        private readonly PeovariDbContext _context;

        public BookingService(PeovariDbContext context)
        {
            _context = context;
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

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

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
                throw new InvalidOperationException("Rental item is not available.");

            int rentalDays =
                dto.EndDate.DayNumber - dto.StartDate.DayNumber + 1;

            var booking = new Booking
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
                TotalPrice = rentalDays * rentalItem.PricePerDay * dto.Quantity,
                EventAddress = dto.EventAddress,
                Notes = dto.Notes,
                Status = BookingStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            await _context.Bookings.AddAsync(booking);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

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