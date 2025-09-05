using Abp.Authorization;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;

namespace SelfRep.Authorization
{
    public class PermissionChecker : PermissionChecker<Role, User>
    {
        public PermissionChecker(UserManager userManager)
            : base(userManager)
        {
        }
    }
}

