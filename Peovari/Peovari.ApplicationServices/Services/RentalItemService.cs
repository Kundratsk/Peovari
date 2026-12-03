using Microsoft.EntityFrameworkCore;
using Peovari.Core.Domain;
using Peovari.Core.Dto;
using Peovari.Core.Enums;
using Peovari.Core.ServiceInterface;
using Peovari.Data;
using System.Data;

namespace Peovari.ApplicationServices.Services
{
    public class RentalItemService : IRentalItemService
    {
        private readonly PeovariDbContext _context;

        public RentalItemService(PeovariDbContext context)
        {
            _context = context;
        }

        // Get all rental items
        public async Task<IEnumerable<RentalItemDto>> GetAllAsync()
        {
            return await _context.RentalItems
                .AsNoTracking()
                .Select(x => new RentalItemDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    Description = x.Description,
                    PricePerDay = x.PricePerDay,
                    AdditionalDayPrice = x.AdditionalDayPrice,
                    Quantity = x.Quantity,
                    IsActive = x.IsActive,
                    CreatedAt = x.CreatedAt,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();
        }

        // Get rental item by ID
        public async Task<RentalItemDto?> GetByIdAsync(Guid id)
        {
            var item = await _context.RentalItems.FindAsync(id);

            if (item == null)
                return null;

            return MapToDto(item);
        }

        // Create rental item
        public async Task<RentalItemDto> CreateAsync(RentalItemDto dto)
        {
            if (dto.Quantity < 0)
                throw new ArgumentException("Invalid quantity.");

            var item = new RentalItem
            {
                Id = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                PricePerDay = dto.PricePerDay,
                AdditionalDayPrice = dto.AdditionalDayPrice,
                Quantity = dto.Quantity,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _context.RentalItems.AddAsync(item);
            await _context.SaveChangesAsync();

            return MapToDto(item);
        }

        // Update rental item
        public async Task<RentalItemDto?> UpdateAsync(RentalItemDto dto)
        {
            if (dto.Quantity < 0)
                throw new ArgumentException("Invalid quantity.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var item = await _context.RentalItems
                .FirstOrDefaultAsync(x => x.Id == dto.Id);

            if (item == null)
                return null;

            // Check existing bookings before reducing quantity
            if (dto.Quantity < item.Quantity)
            {
                long minimumQuantity =
                    await GetMinimumRequiredQuantityAsync(item.Id);

                if (dto.Quantity < minimumQuantity)
                {
                    throw new InvalidOperationException(
                        $"Kogust ei saa vähendada. " +
                        $"Olemasolevate broneeringute tõttu peab " +
                        $"kogus olema vähemalt {minimumQuantity}.");
                }
            }

            item.Name = dto.Name;
            item.Description = dto.Description;
            item.PricePerDay = dto.PricePerDay;
            item.AdditionalDayPrice = dto.AdditionalDayPrice;
            item.Quantity = dto.Quantity;
            item.IsActive = dto.IsActive;
            item.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return MapToDto(item);
        }

        // Calculate minimum quantity required by existing bookings
        private async Task<long> GetMinimumRequiredQuantityAsync(
            Guid rentalItemId)
        {
            var today = DateOnly.FromDateTime(
                TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow, "Europe/Tallinn"));

            var bookings = await _context.Bookings
                .AsNoTracking()
                .Where(x =>
                    x.RentalItemId == rentalItemId &&
                    x.EndDate >= today &&
                    (x.Status == BookingStatus.Pending ||
                     x.Status == BookingStatus.Confirmed))
                .Select(x => new
                {
                    x.StartDate,
                    x.EndDate,
                    x.Quantity
                })
                .ToListAsync();

            var quantityChanges = new SortedDictionary<int, long>();

            foreach (var booking in bookings)
            {
                int startDay = Math.Max(
                    booking.StartDate.DayNumber,
                    today.DayNumber);

                int endDay = booking.EndDate.DayNumber + 1;

                quantityChanges[startDay] =
                    quantityChanges.GetValueOrDefault(startDay)
                    + booking.Quantity;

                quantityChanges[endDay] =
                    quantityChanges.GetValueOrDefault(endDay)
                    - booking.Quantity;
            }

            long currentQuantity = 0;
            long minimumQuantity = 0;

            foreach (var change in quantityChanges)
            {
                currentQuantity += change.Value;

                minimumQuantity = Math.Max(
                    minimumQuantity,
                    currentQuantity);
            }

            return minimumQuantity;
        }

        // Soft delete rental item
        public async Task<bool> DeleteAsync(Guid id)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var item = await _context.RentalItems
                .FirstOrDefaultAsync(x => x.Id == id);

            if (item == null)
                return false;

            item.IsActive = false;
            item.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return true;
        }

        // Convert entity to DTO
        private static RentalItemDto MapToDto(RentalItem item)
        {
            return new RentalItemDto
            {
                Id = item.Id,
                Name = item.Name,
                Description = item.Description,
                PricePerDay = item.PricePerDay,
                AdditionalDayPrice = item.AdditionalDayPrice,
                Quantity = item.Quantity,
                IsActive = item.IsActive,
                CreatedAt = item.CreatedAt,
                UpdatedAt = item.UpdatedAt
            };
        }
    }
}