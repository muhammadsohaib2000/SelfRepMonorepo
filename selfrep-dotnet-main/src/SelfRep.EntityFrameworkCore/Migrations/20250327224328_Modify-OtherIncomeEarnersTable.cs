using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class ModifyOtherIncomeEarnersTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<double>(
                name: "ContributionAmount",
                table: "Financial.Earners.OtherIncomeEarners",
                type: "double precision",
                nullable: true,
                oldClrType: typeof(double),
                oldType: "double precision");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<double>(
                name: "ContributionAmount",
                table: "Financial.Earners.OtherIncomeEarners",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0,
                oldClrType: typeof(double),
                oldType: "double precision",
                oldNullable: true);
        }
    }
}
