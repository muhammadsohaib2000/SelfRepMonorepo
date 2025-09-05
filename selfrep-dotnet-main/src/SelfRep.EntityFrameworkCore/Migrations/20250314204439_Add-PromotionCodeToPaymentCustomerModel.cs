using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfRep.Migrations
{
    /// <inheritdoc />
    public partial class AddPromotionCodeToPaymentCustomerModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PaymentCustomer_AbpUsers_UserId",
                table: "PaymentCustomer");

            migrationBuilder.DropPrimaryKey(
                name: "PK_PaymentCustomer",
                table: "PaymentCustomer");

            migrationBuilder.RenameTable(
                name: "PaymentCustomer",
                newName: "Stripe.PaymentCustomer");

            migrationBuilder.RenameIndex(
                name: "IX_PaymentCustomer_UserId",
                table: "Stripe.PaymentCustomer",
                newName: "IX_Stripe.PaymentCustomer_UserId");

            migrationBuilder.AddColumn<long>(
                name: "PaymentCustomerId",
                table: "Stripe.PaymentIntent",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PaymentCustomerStripeId",
                table: "Stripe.PaymentIntent",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PaymentMethodId",
                table: "Stripe.PaymentCustomer",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PromotionCode",
                table: "Stripe.PaymentCustomer",
                type: "text",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_Stripe.PaymentCustomer",
                table: "Stripe.PaymentCustomer",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Stripe.PaymentCustomer_AbpUsers_UserId",
                table: "Stripe.PaymentCustomer",
                column: "UserId",
                principalTable: "AbpUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Stripe.PaymentCustomer_AbpUsers_UserId",
                table: "Stripe.PaymentCustomer");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Stripe.PaymentCustomer",
                table: "Stripe.PaymentCustomer");

            migrationBuilder.DropColumn(
                name: "PaymentCustomerId",
                table: "Stripe.PaymentIntent");

            migrationBuilder.DropColumn(
                name: "PaymentCustomerStripeId",
                table: "Stripe.PaymentIntent");

            migrationBuilder.DropColumn(
                name: "PaymentMethodId",
                table: "Stripe.PaymentCustomer");

            migrationBuilder.DropColumn(
                name: "PromotionCode",
                table: "Stripe.PaymentCustomer");

            migrationBuilder.RenameTable(
                name: "Stripe.PaymentCustomer",
                newName: "PaymentCustomer");

            migrationBuilder.RenameIndex(
                name: "IX_Stripe.PaymentCustomer_UserId",
                table: "PaymentCustomer",
                newName: "IX_PaymentCustomer_UserId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_PaymentCustomer",
                table: "PaymentCustomer",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PaymentCustomer_AbpUsers_UserId",
                table: "PaymentCustomer",
                column: "UserId",
                principalTable: "AbpUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
