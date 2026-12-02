using Peovari.Core.Enums;

namespace Peovari.Core.Domain
{
    public class Booking
    {
        public Guid Id { get; set; }
        public Guid RentalItemId { get; set; }
        public RentalItem RentalItem { get; set; } = null!;
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string CustomerPhone { get; set; } = string.Empty;
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
        public int Quantity { get; set; }
        public decimal TotalPrice { get; set; }
        public string EventAddress { get; set; } = string.Empty;
        public string? Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public BookingStatus Status { get; set; } = BookingStatus.Pending;
    }
}
