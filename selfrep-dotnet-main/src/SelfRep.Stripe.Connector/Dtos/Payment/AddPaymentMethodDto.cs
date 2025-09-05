using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(PaymentMethod))]
    [AutoMapTo(typeof(PaymentMethod))]
    public class AddPaymentMethodDto : EntityDto<long>
    {
        public string Brand { get; set; }
        public string Country { get; set; }
        public string Last4 { get; set; }
        public string StripePaymentMethodId { get; set; }
        public string Type { get; set; }
        public long? UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
    }
}
