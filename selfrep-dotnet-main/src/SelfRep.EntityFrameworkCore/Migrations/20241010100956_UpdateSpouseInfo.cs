using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class UpdateSpouseInfo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ProvinceOrStateOfResidence",
                table: "Question_SpouseInformation",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ProvinceOrStateOfResidence",
                table: "Question_SpouseInformation");
        }
    }
}
