using Abp.Authorization;
using Abp.Localization;
using Abp.MultiTenancy;
namespace SelfRep.Authorization
{
    public class SelfRepAuthorizationProvider : AuthorizationProvider
    {
        public override void SetPermissions(IPermissionDefinitionContext context)
        {
            context.CreatePermission(PermissionNames.Api_ClientUser, L("ApiClient"));
            context.CreatePermission(PermissionNames.Pages_Users, L("Users"));
            context.CreatePermission(PermissionNames.Pages_Users_Activation, L("UsersActivation"));
            context.CreatePermission(PermissionNames.Pages_Roles, L("Roles"));
            context.CreatePermission(PermissionNames.Pages_Tenants, L("Tenants"), multiTenancySides: MultiTenancySides.Host);
            context.CreatePermission(PermissionNames.Pages_Tasks, L("ToDoList"));
            context.CreatePermission(PermissionNames.Pages_Profile, L("Profile"));
            context.CreatePermission(PermissionNames.Pages_Settings, L("AccountSettings"));

            //Admin only
            context.CreatePermission(PermissionNames.Pages_GlobalSettings, L("GlobalSettings"));
            context.CreatePermission(PermissionNames.Func_Jobs, L("BackgroundJobs"));
            context.CreatePermission(PermissionNames.Pages_ManagementJudicialCourts, L("ManagementJudicialCourts"));
            context.CreatePermission(PermissionNames.Pages_ManagementLawyers, L("ManagementLawyers"));

            //SuperAdmin only
            context.CreatePermission(PermissionNames.Func_ChangeApplicationSettings, L("ChangeApplicationSettings"));
            context.CreatePermission(PermissionNames.Func_ChangeShowTentant, L("EnableOrDisabledTentant"), multiTenancySides: MultiTenancySides.Host);
            context.CreatePermission(PermissionNames.Func_ChangeLogoImage, L("EnableOrDisabledChangeLogoImage"), multiTenancySides: MultiTenancySides.Host);
        }
        private static ILocalizableString L(string name)
        {
            return new LocalizableString(name, SelfRepConsts.LocalizationSourceName);
        }
    }
}

