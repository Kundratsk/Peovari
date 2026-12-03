namespace Peovari.Core.Dto
{
    public class CreateBookingDto
    {
        public Guid RentalItemId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string CustomerPhone { get; set; } = string.Empty;
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
        public int Quantity { get; set; } = 1;
        public string EventAddress { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }
}