using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class UpdateClaims : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ClaimDivorce",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    NowSeparated = table.Column<bool>(type: "boolean", nullable: false),
                    Adultery = table.Column<bool>(type: "boolean", nullable: false),
                    Cruelty = table.Column<bool>(type: "boolean", nullable: false),
                    ParentingArrangement = table.Column<string>(type: "text", nullable: true),
                    PlaintiffNoticeWay = table.Column<string>(type: "text", nullable: true),
                    DefendantNoticeWay = table.Column<string>(type: "text", nullable: true),
                    FinancialArrangement = table.Column<string>(type: "text", nullable: true),
                    Agreements = table.Column<string>(type: "text", nullable: true),
                    CourtProceeding = table.Column<string>(type: "text", nullable: true),
                    CourtProceedingDetails = table.Column<string>(type: "text", nullable: true),
                    ClaimingSupport = table.Column<bool>(type: "boolean", nullable: false),
                    ClaimingDetails = table.Column<string>(type: "text", nullable: true),
                    NotClaimingSupport = table.Column<bool>(type: "boolean", nullable: false),
                    ProposesSupport = table.Column<bool>(type: "boolean", nullable: false),
                    ProposesDetails = table.Column<string>(type: "text", nullable: true),
                    PartiesResidentSamePlace = table.Column<bool>(type: "boolean", nullable: false),
                    JointResidentSamePlace = table.Column<bool>(type: "boolean", nullable: false),
                    HabitualResidentSamePlace = table.Column<bool>(type: "boolean", nullable: false),
                    ClaimDivorceIssuedSamePlace = table.Column<bool>(type: "boolean", nullable: false),
                    SpouseDeceased = table.Column<bool>(type: "boolean", nullable: false),
                    AdquiredPropertiesSeparated = table.Column<bool>(type: "boolean", nullable: false),
                    AdquiredPropertiesTogether = table.Column<bool>(type: "boolean", nullable: false),
                    SeparationAgreementDate = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
                    Exemptions = table.Column<string>(type: "text", nullable: true),
                    EqualDivision = table.Column<bool>(type: "boolean", nullable: false),
                    UnequalDivision = table.Column<bool>(type: "boolean", nullable: false),
                    DivisionDetails = table.Column<string>(type: "text", nullable: true),
                    NotUnjustEnrichment = table.Column<bool>(type: "boolean", nullable: false),
                    UnjustEnrichment = table.Column<bool>(type: "boolean", nullable: false),
                    UnjustEnrichmentDetails = table.Column<string>(type: "text", nullable: true),
                    UserId = table.Column<long>(type: "bigint", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClaimDivorce", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClaimDivorce");
        }
    }
}
