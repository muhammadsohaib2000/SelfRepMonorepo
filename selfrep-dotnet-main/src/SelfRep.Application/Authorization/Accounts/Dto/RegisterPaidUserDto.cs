using SelfRep.Stripe.Connector.Application;
using SelfRep.Stripe.Connector.Dtos.Payment;

namespace SelfRep.Authorization.Accounts.Dto
{
    public class RegisterPaidUserDto
    {
        public RegisterInput RegisterInputToAdd { get; set; } 
        public AddPaymentMethodDto PaymentMethodToAddPackageUser { get; set; }
        public AddPaymentMethodDto PaymentMethodToAddSubscriptionUser { get; set; }
        public PaymentSubscriptionType PaymentSubscriptionTypeSelected { get; set; }
        public string? PromotionCode { get; set; }
    }
}
