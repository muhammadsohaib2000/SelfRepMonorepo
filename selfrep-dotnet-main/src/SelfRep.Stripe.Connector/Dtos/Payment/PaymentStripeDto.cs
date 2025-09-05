using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(Payments))]
    [AutoMapTo(typeof(Payments))]
    public class PaymentStripeDto : EntityDto<long>
    {
        public string? CustomerId { get; set; }
        public string? ReceiptEmail { get; set; }
        public string? Description { get; set; }
        public string? Currency { get; set; }
        public long Amount { get; set; }
        public string? PaymentId { get; set; }
        public DateTime PaymentDate { get; set; }
        public string? PaymentStatus { get; set; }
        public string? PaymentNotes { get; set; }
        public long UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
    }
}
