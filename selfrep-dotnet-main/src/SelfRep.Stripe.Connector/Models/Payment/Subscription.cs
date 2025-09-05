using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    public class Subscription : FullAuditedEntity<long>, IMayHaveTenant
    {
        public DateTime BeginDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Type { get; set; }
        public long UserId { get; set; }
        public User? User { get; set; }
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
    }
}
