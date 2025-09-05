using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(PaymentIntent))]
    [AutoMapTo(typeof(PaymentIntent))]
    public class AddPaymentIntentDto : EntityDto<long>
    {
        public string StripePaymentIntentId { get; set; }
        public string StripePaymentMethodId { get; set; }
        public long PaymentMethodId { get; set; }
        public string ClientSecret { get; set; }
        public string LatestCharge { get; set; }
        public string NextAction { get; set; }
        public string ReceiptEmail { get; set; }
        public string Metadata { get; set; }
        public string Status { get; set; }
        public string Amount { get; set; }
        public string Currency { get; set; }
        public string Description { get; set; }
        public long? UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
        public string? PaymentCustomerStripeId { get; set; }
        public long? PaymentCustomerId { get; set; }
    }
}
