using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class AddCustomerDto
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public string PaymentMethodId { get; set; }
        public string PromotionCode { get; set; }
        public string CardBrand { get; set; }
        public string CardCountry { get; set; }
        public string CardLast4 { get; set; }
        public long? UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
    }
}
