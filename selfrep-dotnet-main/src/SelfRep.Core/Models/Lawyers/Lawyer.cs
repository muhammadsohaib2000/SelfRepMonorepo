using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;
using SelfRep.Authorization.Users;

namespace SelfRep.Models.Lawyers
{
    public class Lawyer : FullAuditedEntity<long>, IMayHaveTenant
    {
        public string Name { get; set; }
        public string FirmName { get; set; }
        public string Address { get; set; }
        public string PhoneNumber { get; set; }
        public string EmailAddress { get; set; }
        public string Website { get; set; }
        public long UserId { get; set; }
        public User? User { get; set; }
        public int? TenantId { get; set; }
        public string? State { get; set; }
        public string? Country { get; set; }
        public string? Profession {  get; set; }
    }
}
