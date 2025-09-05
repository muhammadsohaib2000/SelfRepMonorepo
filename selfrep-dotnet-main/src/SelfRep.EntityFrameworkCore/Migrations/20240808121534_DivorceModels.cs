using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class DivorceModels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Defence",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    ReliefSoughtClaims = table.Column<string>(type: "text", nullable: true),
                    ContestStatementClaims = table.Column<string>(type: "text", nullable: true),
                    ReasonContestingClaims = table.Column<string>(type: "text", nullable: true),
                    AnyDetails = table.Column<string>(type: "text", nullable: true),
                    ReliefSoughtProperties = table.Column<string>(type: "text", nullable: true),
                    ContestStatementProperties = table.Column<string>(type: "text", nullable: true),
                    ReasonContestingProperties = table.Column<string>(type: "text", nullable: true),
                    ReliefSoughtUnjustEnrichment = table.Column<string>(type: "text", nullable: true),
                    ContestStatementUnjustEnrichment = table.Column<string>(type: "text", nullable: true),
                    ReasonContestingUnjustEnrichment = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Defence", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "FamilyProperty",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    OrderEqualDistribution = table.Column<bool>(type: "boolean", nullable: false),
                    OrderUnequalDistribution = table.Column<bool>(type: "boolean", nullable: false),
                    OrderDeclaringExempt = table.Column<bool>(type: "boolean", nullable: false),
                    OrderAllocation = table.Column<bool>(type: "boolean", nullable: false),
                    FamilyExclusivePossession = table.Column<bool>(type: "boolean", nullable: false),
                    ExclusiveUseHousehold = table.Column<bool>(type: "boolean", nullable: false),
                    OccupationRent = table.Column<bool>(type: "boolean", nullable: false),
                    PreservationOrder = table.Column<bool>(type: "boolean", nullable: false),
                    OtherRelief = table.Column<bool>(type: "boolean", nullable: false),
                    OtherReliefDetails = table.Column<string>(type: "text", nullable: true),
                    CostThisAction = table.Column<bool>(type: "boolean", nullable: false),
                    ClaimsUnjustEnrichment = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FamilyProperty", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "OtherClaims",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    DivorceJudgment = table.Column<bool>(type: "boolean", nullable: false),
                    ParentingArrangement = table.Column<bool>(type: "boolean", nullable: false),
                    ChildSupport = table.Column<bool>(type: "boolean", nullable: false),
                    RetroactiveChildSupport = table.Column<bool>(type: "boolean", nullable: false),
                    SupportDefendant = table.Column<bool>(type: "boolean", nullable: false),
                    SupportPlaintiff = table.Column<bool>(type: "boolean", nullable: false),
                    RetroactiveSpouseSupport = table.Column<bool>(type: "boolean", nullable: false),
                    RestrainingOrder = table.Column<bool>(type: "boolean", nullable: false),
                    OtherRelief = table.Column<bool>(type: "boolean", nullable: false),
                    OtherReliefDetails = table.Column<string>(type: "text", nullable: true),
                    Cost = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OtherClaims", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Defence");

            migrationBuilder.DropTable(
                name: "FamilyProperty");

            migrationBuilder.DropTable(
                name: "OtherClaims");
        }
    }
}
