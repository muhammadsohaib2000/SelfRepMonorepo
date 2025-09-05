using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using SelfRep.Authorization.Users;
using System.ComponentModel.DataAnnotations.Schema;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    [Table("Stripe.PaymentCustomer")]
    public class PaymentCustomer : FullAuditedEntity<long>, IMayHaveTenant
    {
        public string? Name { get; set; }
        public string? Email { get; set; }
        public string? CustomerId { get; set; }
        public string? CardBrand { get; set; }
        public string? CardLast4 { get; set; }
        public string? CardCountry { get; set; }
        public long UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
        public string? PaymentMethodId { get; set; }
        public string? PromotionCode { get; set; }
    }
}
