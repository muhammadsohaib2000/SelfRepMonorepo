using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class updateChildInfo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "LiveWithParent",
                table: "Question_ChildrenInformation",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LiveWithParent",
                table: "Question_ChildrenInformation");
        }
    }
}
