using System.ComponentModel.DataAnnotations;

namespace Peovari.Core.Dto
{
    public class RentalItemDto
    {
        public Guid Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "999999.99")]
        public decimal PricePerDay { get; set; }
        [Range(typeof(decimal), "0", "999999.99")]
        public decimal AdditionalDayPrice { get; set; }

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}