namespace Peovari.Core.Domain
{
    public class RentalItemImage
    {
        public Guid Id { get; set; }

        public Guid RentalItemId { get; set; }

        public RentalItem RentalItem { get; set; } = null!;

        public string FileName { get; set; } = string.Empty;

        public string ImageUrl { get; set; } = string.Empty;

        public bool IsPrimary { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}