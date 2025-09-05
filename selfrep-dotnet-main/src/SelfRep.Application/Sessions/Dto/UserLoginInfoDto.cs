using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Authorization.Users;

namespace SelfRep.Sessions.Dto
{
    [AutoMapFrom(typeof(User))]
    public class UserLoginInfoDto : EntityDto<long>
    {
        public string Name { get; set; }

        public string Surname { get; set; }

        public string UserName { get; set; }

        public string EmailAddress { get; set; }

        public string UserImage { get; set; }

        public string UserImageFileName { get; set; }
        public long? EmployeeId { get; set; }
        public bool AllowFormEditAfterCompletion { get; set; }
    }
}

