namespace Peovari.Core.Dto
{
    public class AvailabilityDayDto
    {
        public DateOnly Date { get; set; }
        public int AvailableQuantity { get; set; }
        public bool IsAvailable { get; set; }
    }
}