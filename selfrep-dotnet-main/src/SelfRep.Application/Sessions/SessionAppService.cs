using System.Collections.Generic;
using System.Configuration;
using System.Threading.Tasks;
using Abp.Auditing;
using Abp.Runtime.Session;
using Abp.Timing;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;
using SelfRep.Sessions.Dto;
using SelfRep.Stripe.Connector.Application;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;

namespace SelfRep.Sessions
{
    public class SessionAppService : SelfRepAppServiceBase, ISessionAppService
    {
        private readonly UserManager _userManager;
        private readonly IAbpSession _session;
        private readonly ISubscriptionAppService _subscriptionAppService;

        public SessionAppService(
            UserManager userManager,
            IAbpSession session, ISubscriptionAppService subscriptionAppService)
        {
            _userManager = userManager;
            _session = session;
            _subscriptionAppService = subscriptionAppService;
        }
        [DisableAuditing]
        public async Task<GetCurrentLoginInformationsOutput> GetCurrentLoginInformations()
        {
            var versionHelper = new AppVersionHelper();
            var output = new GetCurrentLoginInformationsOutput
            {
                Application = new ApplicationInfoDto
                {
                    Version = versionHelper.Version,
                    ReleaseDate = versionHelper.ReleaseDate,
                    Features = new Dictionary<string, bool>()
                }
            };

            if (AbpSession.TenantId.HasValue)
            {
                output.Tenant = ObjectMapper.Map<TenantLoginInfoDto>(await GetCurrentTenantAsync());
            }

            if (AbpSession.UserId.HasValue)
            {
                var currentUser = UserManager.GetUserById(AbpSession.UserId.Value);
                if (this.IsConfirmedUser(currentUser))
                {
                    output.User = ObjectMapper.Map<UserLoginInfoDto>(await GetCurrentUserAsync());
                }
            }

            output.ImpersonatorUserId = AbpSession.ImpersonatorUserId.HasValue ? AbpSession.ImpersonatorUserId.Value : default(long?);

            output.ImpersonatorTenantId = AbpSession.ImpersonatorTenantId.HasValue ? AbpSession.ImpersonatorTenantId.Value : default(int?);


            if (output.User != null)
            {
                var currentSubscription = _subscriptionAppService.GetByUserIdAsync(output.User.Id).Result;

                if (currentSubscription == null)
                {
                    var subscription = new AddSubscriptionDto()
                    {
                        BeginDate = Clock.Now.ToUniversalTime(),
                        Type = "Unsubscribed"
                    };

                    await _subscriptionAppService.AddSubscription(subscription);
                }
            }            

            return output;
        }
        public async Task<bool> IsAdmin(long userId)
        {
            return await Task.Run(() =>
            {
                var user = _userManager.GetUserById(_session.UserId.Value);
                return this._userManager.IsInRoleAsync(user, StaticRoleNames.Host.Admin).Result &&
                    this._userManager.IsInRoleAsync(user, StaticRoleNames.Tenants.Admin).Result;

            });
        }
        private bool IsConfirmedUser(User user)
        {
            return user.IsEmailConfirmed && string.IsNullOrEmpty(user.EmailConfirmationCode);
        }

        public async Task<bool> IsAdminOrSuperAdmin()
        {
            var user = _userManager.GetUserById(_session.UserId.Value);
            return  await this._userManager.IsInRoleAsync(user, StaticRoleNames.Host.Admin) ||
                    await this._userManager.IsInRoleAsync(user, StaticRoleNames.Tenants.Admin)||
                    await this._userManager.IsInRoleAsync(user, StaticRoleNames.Tenants.SuperAdmin);
        }
    }
}

