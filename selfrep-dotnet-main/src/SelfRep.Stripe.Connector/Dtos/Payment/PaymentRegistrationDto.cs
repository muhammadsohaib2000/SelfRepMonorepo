using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(Registration))]
    [AutoMapTo(typeof(Registration))]
    public class PaymentRegistrationDto : EntityDto<long>
    {
        public long PaymentId { get; set; }
        public DateTime RegistrationDate { get; set; }
        public long UserId { get; set; }
        public int? TenantId { get; set; }
    }
}

