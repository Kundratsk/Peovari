using Peovari.Core.Dto;
using Peovari.Core.Enums;

namespace Peovari.Core.ServiceInterface
{
    public interface IBookingService
    {
        Task<IEnumerable<BookingDto>> GetAllAsync();
        Task<IEnumerable<AvailabilityDayDto>> GetCalendarAvailabilityAsync(
            Guid rentalItemId,
            DateOnly startDate,
            DateOnly endDate);

        Task<BookingDto?> GetByIdAsync(Guid id);

        Task<BookingDto> CreateAsync(CreateBookingDto dto);

        Task<BookingDto?> UpdateStatusAsync(
            Guid id, BookingStatus status);

        Task<bool> IsAvailableAsync(
            Guid rentalItemId,
            DateOnly startDate,
            DateOnly endDate,
            int quantity);
    }
}