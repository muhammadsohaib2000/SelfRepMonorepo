using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Models.Payment
{
    public class Registration : FullAuditedEntity<long>, IMayHaveTenant
    {
        public long PaymentId { get; set; }
        public Payments? Payment { get; set; }
        public DateTime RegistrationDate { get; set; }
        public long UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
    }
}

