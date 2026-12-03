using Microsoft.AspNetCore.Mvc;
using Peovari.Core.Dto;
using Peovari.Core.ServiceInterface;
using Microsoft.AspNetCore.Authorization;

namespace Peovari.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RentalItemController : ControllerBase
    {
        private readonly IRentalItemService _rentalItemService;

        public RentalItemController(IRentalItemService rentalItemService)
        {
            _rentalItemService = rentalItemService;
        }

        // Get all rental items
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var items = await _rentalItemService.GetAllAsync();

            if (!User.IsInRole("Admin"))
            {
                items = items.Where(x => x.IsActive);
            }

            return Ok(items);
        }

        // Get rental item by ID
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var item = await _rentalItemService.GetByIdAsync(id);

            if (item == null)
                return NotFound();

            if (!item.IsActive && !User.IsInRole("Admin"))
                return NotFound();

            return Ok(item);
        }

        // Create rental item
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create(RentalItemDto dto)
        {
            try
            {
                var item = await _rentalItemService.CreateAsync(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = item.Id },
                    item);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // Update rental item
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(
            Guid id, RentalItemDto dto)
        {
            dto.Id = id;

            try
            {
                var item = await _rentalItemService.UpdateAsync(dto);

                if (item == null)
                    return NotFound();

                return Ok(item);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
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

        // Deactivate rental item
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var result = await _rentalItemService.DeleteAsync(id);

            if (!result)
                return NotFound();

            return NoContent();
        }
    }
}