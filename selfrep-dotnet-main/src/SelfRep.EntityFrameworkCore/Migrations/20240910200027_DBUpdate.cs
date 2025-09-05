using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class DBUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "value",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.RenameColumn(
                name: "Expense",
                table: "ChildSupport.ResponsibleDetails",
                newName: "ChildrenName");

            migrationBuilder.AddColumn<string>(
                name: "Gender",
                table: "Question_SpouseInformation",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Gender",
                table: "Question_GeneralInformation",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "NeverLivedTogether",
                table: "Question_ExSpouseInformation",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "StillLivingTogether",
                table: "Question_ExSpouseInformation",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<double>(
                name: "Caregiver",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Extracurricular",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Health",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "MedicalInsurance",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "ParentCare",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "PostSecondarySchool",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "PrimarySchool",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ChildExpenses",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ColumnName = table.Column<string>(type: "text", nullable: true),
                    Expense = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChildExpenses", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ChildExpenses");

            migrationBuilder.DropColumn(
                name: "Gender",
                table: "Question_SpouseInformation");

            migrationBuilder.DropColumn(
                name: "Gender",
                table: "Question_GeneralInformation");

            migrationBuilder.DropColumn(
                name: "NeverLivedTogether",
                table: "Question_ExSpouseInformation");

            migrationBuilder.DropColumn(
                name: "StillLivingTogether",
                table: "Question_ExSpouseInformation");

            migrationBuilder.DropColumn(
                name: "Caregiver",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "Extracurricular",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "Health",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "MedicalInsurance",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "ParentCare",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "PostSecondarySchool",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.DropColumn(
                name: "PrimarySchool",
                table: "ChildSupport.ResponsibleDetails");

            migrationBuilder.RenameColumn(
                name: "ChildrenName",
                table: "ChildSupport.ResponsibleDetails",
                newName: "Expense");

           /* migrationBuilder.AddColumn<double>(
                name: "value",
                table: "ChildSupport.ResponsibleDetails",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);*/
        }
    }
}
