using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Peovari.Core.Domain;
using Peovari.Core.Dto;
using Peovari.Core.ServiceInterface;
using Peovari.Data;
using SkiaSharp;
using System.Data;

namespace Peovari.ApplicationServices.Services
{
    public class RentalItemImageService : IRentalItemImageService
    {
        private readonly PeovariDbContext _context;
        private readonly ILogger<RentalItemImageService> _logger;
        private readonly string _uploadPath;

        private const int MaxFileSize = 10 * 1024 * 1024;
        private const int MaxImages = 10;
        private const long MaxPixels = 60_000_000;

        public RentalItemImageService(
            PeovariDbContext context,
            IHostEnvironment environment,
            ILogger<RentalItemImageService> logger)
        {
            _context = context;
            _logger = logger;

            _uploadPath = Path.Combine(
                environment.ContentRootPath,
                "wwwroot",
                "uploads",
                "rental-items");
        }

        // Get all rental item images
        public async Task<IEnumerable<RentalItemImageDto>> GetAllAsync(
            Guid rentalItemId)
        {
            var images = await _context.RentalItemImages
                .AsNoTracking()
                .Where(x => x.RentalItemId == rentalItemId)
                .OrderByDescending(x => x.IsPrimary)
                .ThenBy(x => x.CreatedAt)
                .ToListAsync();

            return images.Select(MapToDto);
        }

        // Upload image
        public async Task<RentalItemImageDto> UploadAsync(
            Guid rentalItemId,
            Stream fileStream,
            string fileName)
        {
            // Validate and convert image
            byte[] imageBytes = await ProcessImageAsync(fileStream);

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var itemExists = await _context.RentalItems
                .AnyAsync(x => x.Id == rentalItemId);

            if (!itemExists)
                throw new KeyNotFoundException(
                    "Renditoodet ei leitud.");

            int imageCount = await _context.RentalItemImages
                .CountAsync(x => x.RentalItemId == rentalItemId);

            if (imageCount >= MaxImages)
                throw new InvalidOperationException(
                    $"Renditootele saab lisada kuni {MaxImages} pilti.");

            Directory.CreateDirectory(_uploadPath);

            var imageId = Guid.NewGuid();

            string uniqueFileName = $"{imageId:N}.webp";

            string filePath = Path.Combine(
                _uploadPath,
                uniqueFileName);

            var image = new RentalItemImage
            {
                Id = imageId,
                RentalItemId = rentalItemId,
                FileName = uniqueFileName,
                ImageUrl = $"/uploads/rental-items/{uniqueFileName}",
                IsPrimary = imageCount == 0,
                CreatedAt = DateTime.UtcNow
            };

            try
            {
                await File.WriteAllBytesAsync(
                    filePath,
                    imageBytes);

                await _context.RentalItemImages.AddAsync(image);

                await _context.SaveChangesAsync();
            }
            catch
            {
                TryDeleteFile(uniqueFileName);
                throw;
            }

            await transaction.CommitAsync();

            return MapToDto(image);
        }

        // Validate and convert uploaded image
        private static async Task<byte[]> ProcessImageAsync(
            Stream fileStream)
        {
            using var buffer = new MemoryStream();

            var chunk = new byte[81920];

            int bytesRead;

            while ((bytesRead = await fileStream.ReadAsync(
                chunk.AsMemory())) > 0)
            {
                if (buffer.Length + bytesRead > MaxFileSize)
                    throw new ArgumentException(
                        "Pildi maksimaalne suurus on 10 MB.");

                await buffer.WriteAsync(
                    chunk.AsMemory(0, bytesRead));
            }

            if (buffer.Length == 0)
                throw new ArgumentException("Pildifail on tühi.");

            buffer.Position = 0;

            using var codec = SKCodec.Create(buffer);

            if (codec == null)
                throw new ArgumentException(
                    "Fail ei ole korrektne pilt.");

            var format = codec.EncodedFormat;

            if (format != SKEncodedImageFormat.Jpeg &&
                format != SKEncodedImageFormat.Png &&
                format != SKEncodedImageFormat.Webp)
            {
                throw new ArgumentException(
                    "Lubatud formaadid on JPG, PNG ja WebP.");
            }

            if (codec.Info.Width <= 0 ||
                codec.Info.Height <= 0 ||
                (long)codec.Info.Width *
                codec.Info.Height > MaxPixels)
            {
                throw new ArgumentException(
                    "Pildi resolutsioon on liiga suur.");
            }

            if (codec.FrameCount > 1)
                throw new ArgumentException(
                    "Animeeritud pildid ei ole lubatud.");

            var info = new SKImageInfo(
                codec.Info.Width,
                codec.Info.Height,
                SKColorType.Rgba8888,
                SKAlphaType.Premul);

            using var bitmap = new SKBitmap(info);

            var result = codec.GetPixels(
                info,
                bitmap.GetPixels());

            if (result != SKCodecResult.Success)
                throw new ArgumentException(
                    "Pildifail on vigane.");

            using var image = SKImage.FromBitmap(bitmap);

            using var encoded = image.Encode(
                SKEncodedImageFormat.Webp,
                100);

            if (encoded == null)
                throw new ArgumentException(
                    "Pildi töötlemine ebaõnnestus.");

            return encoded.ToArray();
        }

        // Set primary image
        public async Task<bool> SetPrimaryAsync(
            Guid rentalItemId,
            Guid imageId)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var images = await _context.RentalItemImages
                .Where(x => x.RentalItemId == rentalItemId)
                .ToListAsync();

            var selectedImage = images
                .FirstOrDefault(x => x.Id == imageId);

            if (selectedImage == null)
                return false;

            if (selectedImage.IsPrimary)
                return true;

            foreach (var image in images)
            {
                image.IsPrimary = false;
            }

            await _context.SaveChangesAsync();

            selectedImage.IsPrimary = true;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return true;
        }

        // Delete rental item image
        public async Task<bool> DeleteAsync(
            Guid rentalItemId,
            Guid imageId)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var image = await _context.RentalItemImages
                .FirstOrDefaultAsync(x =>
                    x.Id == imageId &&
                    x.RentalItemId == rentalItemId);

            if (image == null)
                return false;

            bool wasPrimary = image.IsPrimary;
            string fileName = image.FileName;

            _context.RentalItemImages.Remove(image);

            await _context.SaveChangesAsync();

            // Select a new primary image if necessary
            if (wasPrimary)
            {
                var nextImage = await _context.RentalItemImages
                    .Where(x => x.RentalItemId == rentalItemId)
                    .OrderBy(x => x.CreatedAt)
                    .FirstOrDefaultAsync();

                if (nextImage != null)
                {
                    nextImage.IsPrimary = true;

                    await _context.SaveChangesAsync();
                }
            }

            await transaction.CommitAsync();

            // Delete physical file after database changes
            TryDeleteFile(fileName);

            return true;
        }

        // Safely delete physical image file
        private void TryDeleteFile(string fileName)
        {
            try
            {
                string filePath = Path.Combine(
                    _uploadPath,
                    Path.GetFileName(fileName));

                if (File.Exists(filePath))
                {
                    File.Delete(filePath);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Image file deletion failed: {FileName}",
                    fileName);
            }
        }

        // Convert entity to DTO
        private static RentalItemImageDto MapToDto(
            RentalItemImage image)
        {
            return new RentalItemImageDto
            {
                Id = image.Id,
                RentalItemId = image.RentalItemId,
                FileName = image.FileName,
                ImageUrl = image.ImageUrl,
                IsPrimary = image.IsPrimary,
                CreatedAt = image.CreatedAt
            };
        }
    }
}