using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class UpdateChildSupport : Migration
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
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AlterColumn<long>(
                name: "ChildResponsibleId",
                table: "ChildSupport.ResponsibleDetails",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AddColumn<double>(
                name: "ArrearsAmount",
                table: "ChildSupport.Responsible",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ArrearsDetails",
                table: "ChildSupport.Responsible",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "AskCourtReduceArrears",
                table: "ChildSupport.Responsible",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "DoNotAskCourtReduceArrears",
                table: "ChildSupport.Responsible",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<double>(
                name: "ProposePayingArrearsRate",
                table: "ChildSupport.Responsible",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes",
                column: "IncomeInformationId",
                principalTable: "Financial.Income.IncomeInformation",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes");

            migrationBuilder.DropColumn(
                name: "ArrearsAmount",
                table: "ChildSupport.Responsible");

            migrationBuilder.DropColumn(
                name: "ArrearsDetails",
                table: "ChildSupport.Responsible");

            migrationBuilder.DropColumn(
                name: "AskCourtReduceArrears",
                table: "ChildSupport.Responsible");

            migrationBuilder.DropColumn(
                name: "DoNotAskCourtReduceArrears",
                table: "ChildSupport.Responsible");

            migrationBuilder.DropColumn(
                name: "ProposePayingArrearsRate",
                table: "ChildSupport.Responsible");

            migrationBuilder.AlterColumn<long>(
                name: "IncomeInformationId",
                table: "Financial.Income.Last3Incomes",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AlterColumn<long>(
                name: "ChildResponsibleId",
                table: "ChildSupport.ResponsibleDetails",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AddForeignKey(
                name: "FK_Financial.Income.Last3Incomes_Financial.Income.IncomeInform~",
                table: "Financial.Income.Last3Incomes",
                column: "IncomeInformationId",
                principalTable: "Financial.Income.IncomeInformation",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
