using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using SelfRep.Authorization.Users;
using System.ComponentModel.DataAnnotations.Schema;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    [Table("Stripe.PaymentIntent")]
    public class PaymentIntent : FullAuditedEntity<long>, IMayHaveTenant
    {
        public string StripePaymentIntentId { get; set; }
        public string StripePaymentMethodId { get; set; }
        public long PaymentMethodId { get; set; }
        public string ClientSecret { get; set; }
        public string LatestCharge {  get; set; }
        public string NextAction { get; set; }
        public string ReceiptEmail { get; set; }
        public string Metadata { get; set; }
        public string Status { get; set; }
        public string Amount {get; set; }
        public string Currency {get; set; }
        public string Description {get; set; }
        public long? UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
        public string? PaymentCustomerStripeId { get; set; }
        public long? PaymentCustomerId { get; set; }
    }
}
