using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using SelfRep.Roles.Dto;
using SelfRep.Users.Dto;

namespace SelfRep.Users
{
    public interface
        IUserAppService : IAsyncCrudAppService<UserDto, long, PagedUserResultRequestDto, CreateUserDto, UserDto>
    {
        Task DeActivate(EntityDto<long> user);
        Task Activate(EntityDto<long> user);
        Task<ListResultDto<RoleDto>> GetRoles();
        Task ChangeLanguage(ChangeUserLanguageDto input);

        //Task<bool> ChangePassword(ChangePasswordDto input);

        Task<bool> ChangeUserImage(ChangeUserImageDto input);

        Task<bool> ChangeUserAccountActivation(long id);

        Task<ICollection<UserDto>> GetEveryNonAdminUser();

        Task<ICollection<UserDto>> GetFreeUsers();

        Task<ICollection<UserDto>> GetEndingSubscriptionUsers();

        bool IsConnectionAlive();

        Task<List<string>> GetRolesNameByUserIdAsync(long userId);
    }
}
