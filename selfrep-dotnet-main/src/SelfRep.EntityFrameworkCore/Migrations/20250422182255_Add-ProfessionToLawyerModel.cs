using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class AddProfessionToLawyerModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Profession",
                table: "Lawyers",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Profession",
                table: "Lawyers");
        }
    }
}
