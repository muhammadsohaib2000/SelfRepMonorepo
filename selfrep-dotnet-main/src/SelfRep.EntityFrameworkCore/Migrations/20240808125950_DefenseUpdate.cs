using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class DefenseUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes");

            migrationBuilder.AlterColumn<long>(
                name: "IncomeInformationId",
                table: "Financial.Income.Last3Incomes",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DefendantLawyer",
                table: "Defence",
                type: "text",
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes",
                column: "IncomeInformationId",
                principalTable: "Financial.Income.IncomeInformation",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes");

            migrationBuilder.DropColumn(
                name: "DefendantLawyer",
                table: "Defence");

            migrationBuilder.AlterColumn<long>(
                name: "IncomeInformationId",
                table: "Financial.Income.Last3Incomes",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AddForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes",
                column: "IncomeInformationId",
                principalTable: "Financial.Income.IncomeInformation",
                principalColumn: "Id");
        }
    }
}
