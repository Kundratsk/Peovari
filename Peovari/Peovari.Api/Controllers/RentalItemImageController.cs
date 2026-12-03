using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Peovari.Core.ServiceInterface;

namespace Peovari.Api.Controllers
{
    [ApiController]
    [Route("api/RentalItem/{rentalItemId:guid}/images")]
    public class RentalItemImageController : ControllerBase
    {
        private readonly IRentalItemImageService _imageService;
        private readonly IRentalItemService _rentalItemService;

        public RentalItemImageController(
            IRentalItemImageService imageService,
            IRentalItemService rentalItemService)
        {
            _imageService = imageService;
            _rentalItemService = rentalItemService;
        }

        // Get all rental item images
        [HttpGet]
        [AllowAnonymous]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetAll(Guid rentalItemId)
        {
            var item = await _rentalItemService
                .GetByIdAsync(rentalItemId);

            if (item == null)
                return NotFound();

            if (!item.IsActive && !User.IsInRole("Admin"))
                return NotFound();

            var images = await _imageService
                .GetAllAsync(rentalItemId);

            return Ok(images);
        }

        // Upload image
        [Authorize(Roles = "Admin")]
        [HttpPost]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(11 * 1024 * 1024)]
        public async Task<IActionResult> Upload(
            Guid rentalItemId,
            [FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "Palun vali pildifail."
                });
            }

            if (file.Length > 10 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    message = "Pildi maksimaalne suurus on 10 MB."
                });
            }

            try
            {
                await using var stream = file.OpenReadStream();

                var image = await _imageService.UploadAsync(
                    rentalItemId,
                    stream,
                    file.FileName);

                return CreatedAtAction(
                    nameof(GetAll),
                    new { rentalItemId },
                    image);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new
                {
                    message = ex.Message
                });
            }
        }

        // Set primary image
        [Authorize(Roles = "Admin")]
        [HttpPut("{imageId:guid}/primary")]
        public async Task<IActionResult> SetPrimary(
            Guid rentalItemId,
            Guid imageId)
        {
            var result = await _imageService.SetPrimaryAsync(
                rentalItemId,
                imageId);

            if (!result)
                return NotFound();

            return NoContent();
        }

        // Delete image
        [Authorize(Roles = "Admin")]
        [HttpDelete("{imageId:guid}")]
        public async Task<IActionResult> Delete(
            Guid rentalItemId,
            Guid imageId)
        {
            var result = await _imageService.DeleteAsync(
                rentalItemId,
                imageId);

            if (!result)
                return NotFound();

            return NoContent();
        }
    }
}