using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    public class Payments : FullAuditedEntity<long>, IMayHaveTenant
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
