using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using SelfRep.Authorization.Users;
using System.ComponentModel.DataAnnotations.Schema;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    [Table("Stripe.PaymentMethod")]
    public class PaymentMethod : FullAuditedEntity<long>, IMayHaveTenant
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
