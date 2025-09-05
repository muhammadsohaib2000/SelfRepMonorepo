using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class UsersWithAlmostExpiredLicenseDto
    {
        public User? User { get; set; }
        public DateTime ExpireDate { get; set; }
        public string? Type { get; set; }
    }
}
