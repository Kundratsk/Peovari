using Microsoft.AspNetCore.Mvc;
using Peovari.Core.Dto;
using Peovari.Core.Enums;
using Peovari.Core.ServiceInterface;
using Microsoft.AspNetCore.Authorization;

namespace Peovari.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingController : ControllerBase
    {
        private readonly IBookingService _bookingService;

        public BookingController(IBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var bookings = await _bookingService.GetAllAsync();

            return Ok(bookings);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var booking = await _bookingService.GetByIdAsync(id);

            if (booking == null)
                return NotFound();

            return Ok(booking);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateBookingDto dto)
        {
            try
            {
                var booking = await _bookingService.CreateAsync(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = booking.Id },
                    booking);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("{id:guid}/status")]
        public async Task<IActionResult> UpdateStatus(
            Guid id, BookingStatus status)
        {
            try
            {
                var booking = await _bookingService
                    .UpdateStatusAsync(id, status);

                if (booking == null)
                    return NotFound();

                return Ok(booking);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
        }

        [HttpGet("availability")]
        public async Task<IActionResult> CheckAvailability(
            Guid rentalItemId,
            DateOnly startDate,
            DateOnly endDate,
            int quantity = 1)
        {
            var isAvailable = await _bookingService.IsAvailableAsync(
                rentalItemId,
                startDate,
                endDate,
                quantity);

            return Ok(new { isAvailable });
        }

        // Get calendar availability
        [HttpGet("calendar")]
        [AllowAnonymous]
        public async Task<IActionResult> GetCalendarAvailability(
            [FromQuery] Guid rentalItemId,
            [FromQuery] DateOnly startDate,
            [FromQuery] DateOnly endDate)
        {
            try
            {
                var result = await _bookingService
                    .GetCalendarAvailabilityAsync(
                        rentalItemId,
                        startDate,
                        endDate);

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException)
            {
                return NotFound(new
                {
                    message = "Rental item not found."
                });
            }
        }
    }
}