using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Peovari.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddAdditionalDayPriceToRentalItem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "AdditionalDayPrice",
                table: "RentalItems",
                type: "decimal(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AdditionalDayPrice",
                table: "RentalItems");
        }
    }
}
