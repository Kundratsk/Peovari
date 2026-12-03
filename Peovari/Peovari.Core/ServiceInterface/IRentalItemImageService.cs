using Peovari.Core.Dto;

namespace Peovari.Core.ServiceInterface
{
    public interface IRentalItemImageService
    {
        Task<IEnumerable<RentalItemImageDto>> GetAllAsync(
            Guid rentalItemId);

        Task<RentalItemImageDto> UploadAsync(
            Guid rentalItemId,
            Stream fileStream,
            string fileName);

        Task<bool> SetPrimaryAsync(
            Guid rentalItemId,
            Guid imageId);

        Task<bool> DeleteAsync(
            Guid rentalItemId,
            Guid imageId);
    }
}