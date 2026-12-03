using Microsoft.EntityFrameworkCore;
using Peovari.Core.Domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace Peovari.Data
{
    public class PeovariDbContext : IdentityDbContext
    {
        public PeovariDbContext(
            DbContextOptions<PeovariDbContext> options)
            : base(options)
        {
        }

        public DbSet<RentalItem> RentalItems { get; set; }
        public DbSet<Booking> Bookings { get; set; }
        public DbSet<RentalItemImage> RentalItemImages { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // RentalItem configuration
            modelBuilder.Entity<RentalItem>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.Property(x => x.Name)
                    .HasMaxLength(100)
                    .IsRequired();

                entity.Property(x => x.Description)
                    .HasMaxLength(2000)
                    .IsRequired();

                entity.Property(x => x.PricePerDay)
                    .HasPrecision(18, 2);

                entity.Property(x => x.AdditionalDayPrice)
                    .HasPrecision(18, 2);
            });

            // Booking configuration
            modelBuilder.Entity<Booking>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.Property(x => x.CustomerName)
                    .HasMaxLength(100)
                    .IsRequired();

                entity.Property(x => x.CustomerEmail)
                    .HasMaxLength(254)
                    .IsRequired();

                entity.Property(x => x.CustomerPhone)
                    .HasMaxLength(30)
                    .IsRequired();

                entity.Property(x => x.EventAddress)
                    .HasMaxLength(300)
                    .IsRequired();

                entity.Property(x => x.Notes)
                    .HasMaxLength(1000)
                    .IsRequired(false);

                entity.Property(x => x.TotalPrice)
                    .HasPrecision(18, 2);

                // One-to-many relationship
                entity.HasOne(x => x.RentalItem)
                    .WithMany(x => x.Bookings)
                    .HasForeignKey(x => x.RentalItemId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Index for availability queries
                entity.HasIndex(x => new
                {
                    x.RentalItemId,
                    x.StartDate,
                    x.EndDate
                });

            });
            modelBuilder.Entity<RentalItemImage>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.Property(x => x.FileName)
                    .HasMaxLength(255)
                    .IsRequired();

                entity.Property(x => x.ImageUrl)
                    .HasMaxLength(500)
                    .IsRequired();

                entity.HasOne(x => x.RentalItem)
                    .WithMany(x => x.Images)
                    .HasForeignKey(x => x.RentalItemId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(x => x.RentalItemId);

                entity.HasIndex(x => x.RentalItemId)
                    .IsUnique()
                    .HasFilter("[IsPrimary] = 1");
            });
        }
    }
}