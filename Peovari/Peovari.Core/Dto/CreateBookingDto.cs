using System.ComponentModel.DataAnnotations;

namespace Peovari.Core.Dto
{
    public class CreateBookingDto
    {
        public Guid RentalItemId { get; set; }

        [Required]
        [StringLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(254)]
        public string CustomerEmail { get; set; } = string.Empty;

        [Required]
        [Phone]
        [StringLength(30)]
        public string CustomerPhone { get; set; } = string.Empty;

        public DateOnly StartDate { get; set; }

        public DateOnly EndDate { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; } = 1;

        [Required]
        [StringLength(300)]
        public string EventAddress { get; set; } = string.Empty;

        [StringLength(1000)]
        public string? Notes { get; set; }
    }
}