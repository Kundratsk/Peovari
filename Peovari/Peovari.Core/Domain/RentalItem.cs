using System;
using System.Collections.Generic;
using System.Text;

namespace Peovari.Core.Domain
{
    public class RentalItem
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal PricePerDay { get; set; }
        public decimal AdditionalDayPrice { get; set; }
        public ICollection<RentalItemImage> Images { get; set; }
            = new List<RentalItemImage>();
        public int Quantity { get; set; }
        public bool IsActive { get; set; } = true;
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
