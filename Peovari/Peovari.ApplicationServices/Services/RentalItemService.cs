using Microsoft.EntityFrameworkCore;
using Peovari.Core.Domain;
using Peovari.Core.Dto;
using Peovari.Core.ServiceInterface;
using Peovari.Data;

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
            var item = await _context.RentalItems.FindAsync(dto.Id);

            if (item == null)
                return null;

            item.Name = dto.Name;
            item.Description = dto.Description;
            item.PricePerDay = dto.PricePerDay;
            item.AdditionalDayPrice = dto.AdditionalDayPrice;
            item.Quantity = dto.Quantity;
            item.IsActive = dto.IsActive;
            item.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return MapToDto(item);
        }

        // Soft delete rental item
        public async Task<bool> DeleteAsync(Guid id)
        {
            var item = await _context.RentalItems.FindAsync(id);

            if (item == null)
                return false;

            item.IsActive = false;
            item.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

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