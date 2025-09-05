using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Authorization.Users;
using SelfRep.Models.Lawyers;

namespace SelfRep.Business.Lawyers.Dto
{
    [AutoMapFrom(typeof(SelfRep.Models.Lawyers.Lawyer))]
    [AutoMapTo(typeof(SelfRep.Models.Lawyers.Lawyer))]
    public class LawyerDto : EntityDto<long>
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
        public string? Profession { get; set; }
    }
}
