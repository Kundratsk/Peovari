using Peovari.Core.Dto;

namespace Peovari.Core.ServiceInterface
{
    public interface IRentalItemService
    {
        Task<IEnumerable<RentalItemDto>> GetAllAsync();
        Task<RentalItemDto?> GetByIdAsync(Guid id);
        Task<RentalItemDto> CreateAsync(RentalItemDto dto);
        Task<RentalItemDto?> UpdateAsync(RentalItemDto dto);
        Task<bool> DeleteAsync(Guid id);
    }
}