using Abp.Authorization;
using Abp.Domain.Uow;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;
using SelfRep.MultiTenancy;

namespace SelfRep.Identity
{
    public class SecurityStampValidator : AbpSecurityStampValidator<Tenant, Role, User>
    {
        public SecurityStampValidator(
            IOptions<SecurityStampValidatorOptions> options,
            SignInManager signInManager,
            ISystemClock systemClock,
            ILoggerFactory loggerFactory,
            IUnitOfWorkManager unitOfWorkManager)
            : base(
                  options,
                  signInManager,
                  systemClock,
                  loggerFactory,
                  unitOfWorkManager)
        {
        }
    }
}

