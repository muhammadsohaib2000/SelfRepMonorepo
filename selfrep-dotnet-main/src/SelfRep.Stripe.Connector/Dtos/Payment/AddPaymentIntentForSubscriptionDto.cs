using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class AddPaymentIntentForSubscriptionDto
    {
        public long PaymentMethodId { get; set; }
        public PaymentMethodDto PaymentMethod { get; set; }
        public int Amount { get; set; }
        public string Currency { get; set; }
        public long? UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
        public string? PaymentCustomerStripeId { get; set; }
        public long? PaymentCustomerId { get; set; }
        public int AmountTotal { get; set; }
    }
}
