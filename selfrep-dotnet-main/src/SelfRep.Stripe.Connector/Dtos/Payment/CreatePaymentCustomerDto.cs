using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(PaymentCustomer))]
    [AutoMapTo(typeof(PaymentCustomer))]
    public class CreatePaymentCustomerDto : EntityDto<long>
    {
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? CustomerId { get; set; }
        public string? CardBrand { get; set; }
        public string? CardLast4 { get; set; }
        public string? CardCountry { get; set; }
        public long UserId { get; set; }
        public int? TenantId { get; set; }
    }
}
