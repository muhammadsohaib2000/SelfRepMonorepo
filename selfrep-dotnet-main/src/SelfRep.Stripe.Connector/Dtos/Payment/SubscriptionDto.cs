using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    [AutoMapFrom(typeof(Subscription))]
    [AutoMapTo(typeof(Subscription))]
    public class SubscriptionDto : EntityDto<long>
    {
        public DateTime BeginDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Type { get; set; }
        public long UserId { get; set; }
        public int? TenantId { get; set; }
        public DateTime CreationTime { get; set; }
        public string? EventId { get; set; }
        public string? ChechoutId { get; set; }
        public string? PriceId { get; set; }
        public string? CustomerId { get; set; }
        public string? SubscriptionId { get; set; }
        public float? AmountTotal { get; set; }
        public float? AmountSubtotal { get; set; }
        public float? AmountDiscount { get; set; }
        public string? ReceiptEmail { get; set; }
        public float? Amount { get; set; }
    }
}
