using System.Collections.Generic;
using System.Linq;
using Abp.Authorization;
using Abp.Authorization.Roles;
using Abp.Authorization.Users;
using Abp.MultiTenancy;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using SelfRep.Authorization;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;

namespace SelfRep.EntityFrameworkCore.Seed.Tenants
{
    public class TenantRoleAndUserBuilder
    {
        private readonly SelfRepDbContext _context;
        private readonly int _tenantId;

        public TenantRoleAndUserBuilder(SelfRepDbContext context, int tenantId)
        {
            _context = context;
            _tenantId = tenantId;
        }

        public void Create()
        {
            CreateRolesAndUsers();
        }

        private void CreateRolesAndUsers()
        {
            #region SUPER ADMIN

            //
            // Superadmin roles
            //
            var superadminRole = _context.Roles.IgnoreQueryFilters().FirstOrDefault(r =>
                r.TenantId == _tenantId && r.Name == StaticRoleNames.Tenants.SuperAdmin);
            if (superadminRole == null)
            {
                superadminRole = _context.Roles
                    .Add(new Role(_tenantId, StaticRoleNames.Tenants.SuperAdmin, StaticRoleNames.Tenants.SuperAdmin)
                    {
                        IsStatic = true
                    }).Entity;
                _context.SaveChanges();
            }

            //
            // Grant all permissions to superadmin role
            //
            var superAdminGrantedPermissions = _context.Permissions.IgnoreQueryFilters()
                .OfType<RolePermissionSetting>()
                .Where(p => p.TenantId == _tenantId && p.RoleId == superadminRole.Id)
                .Select(p => p.Name)
                .ToList();

            var superAdminPermissions = PermissionFinder
                .GetAllPermissions(new SelfRepAuthorizationProvider())
                .Where(p => p.MultiTenancySides.HasFlag(MultiTenancySides.Tenant) &&
                            !superAdminGrantedPermissions.Contains(p.Name))
                .ToList();
            if (superAdminPermissions.Any())
            {
                _context.Permissions.AddRange(superAdminPermissions.Select(
                    permission => new RolePermissionSetting
                    {
                        TenantId = _tenantId, Name = permission.Name, IsGranted = true, RoleId = superadminRole.Id
                    })
                );
                _context.SaveChanges();
            }

            #endregion

            #region ADMINS

            //
            // Admin roles
            //
            var adminRole = _context.Roles.IgnoreQueryFilters()
                .FirstOrDefault(r => r.TenantId == _tenantId && r.Name == StaticRoleNames.Tenants.Admin);
            if (adminRole == null)
            {
                adminRole = _context.Roles
                    .Add(new Role(_tenantId, StaticRoleNames.Tenants.Admin, StaticRoleNames.Tenants.Admin)
                    {
                        IsStatic = true, IsDefault = false
                    }).Entity;
                _context.SaveChanges();
            }

            //
            // Grant permissions to admin role
            //
            var adminIgnorePermissions = _context.Permissions.IgnoreQueryFilters()
                .OfType<RolePermissionSetting>()
                .Where(p =>
                    p.TenantId == _tenantId &&
                    (p.RoleId == adminRole.Id) &&
                    (p.Name == PermissionNames.Func_ChangeApplicationSettings ||
                     p.Name == PermissionNames.Pages_GlobalSettings))
                .Select(p => p.Name)
                .ToList();

            var adminAllpermissions = PermissionFinder
                .GetAllPermissions(new SelfRepAuthorizationProvider())
                .Where(p => p.MultiTenancySides.HasFlag(MultiTenancySides.Tenant) &&
                            !adminIgnorePermissions.Contains(p.Name))
                .ToList();

            if (adminAllpermissions.Any())
            {
                _context.Permissions.AddRange(
                    adminAllpermissions.Select(permission => new RolePermissionSetting
                    {
                        TenantId = _tenantId, Name = permission.Name, IsGranted = true, RoleId = adminRole.Id
                    })
                );
                _context.SaveChanges();
            }

            #endregion

            #region SYSTEM ROLES

            //
            // System roles
            //
            var apiClientRole = _context.Roles.IgnoreQueryFilters().FirstOrDefault(r =>
                r.TenantId == _tenantId && r.Name == StaticRoleNames.Tenants.ApiClient);
            if (apiClientRole == null)
            {
                apiClientRole = _context.Roles
                    .Add(new Role(_tenantId, StaticRoleNames.Tenants.ApiClient, StaticRoleNames.Tenants.ApiClient)
                    {
                        IsStatic = true, IsDefault = false
                    }).Entity;
                _context.SaveChanges();
            }

            var jobsRole = _context.Roles.IgnoreQueryFilters()
                .FirstOrDefault(r => r.TenantId == _tenantId && r.Name == StaticRoleNames.Tenants.Jobs);
            if (jobsRole == null)
            {
                jobsRole = _context.Roles
                    .Add(new Role(_tenantId, StaticRoleNames.Tenants.Jobs, StaticRoleNames.Tenants.Jobs)
                    {
                        IsStatic = true, IsDefault = false
                    }).Entity;
                _context.SaveChanges();
            }

            //
            // Grant permissions apiclientRole and JobsRole
            //
            _context.Permissions.Add(new RolePermissionSetting
            {
                TenantId = _tenantId,
                Name = PermissionNames.Api_ClientUser,
                IsGranted = true,
                RoleId = apiClientRole.Id
            });
            _context.Permissions.Add(new RolePermissionSetting
            {
                TenantId = _tenantId, Name = PermissionNames.Func_Jobs, IsGranted = true, RoleId = apiClientRole.Id
            });
            _context.Permissions.Add(new RolePermissionSetting
            {
                TenantId = _tenantId, Name = PermissionNames.Func_Jobs, IsGranted = true, RoleId = jobsRole.Id
            });

            #endregion

            #region USER

            //
            // User roles
            //
            var userRole = _context.Roles.IgnoreQueryFilters()
                .FirstOrDefault(r => r.TenantId == _tenantId && r.Name == StaticRoleNames.Tenants.User);
            if (userRole == null)
            {
                userRole = _context.Roles
                    .Add(new Role(_tenantId, StaticRoleNames.Tenants.User, StaticRoleNames.Tenants.User)
                    {
                        IsStatic = true, IsDefault = true
                    }).Entity;
                _context.SaveChanges();
            }

            //
            // Grant permissions to user role
            //
            var userPermissions = new List<RolePermissionSetting>();
            // userPermissions.Add(new RolePermissionSetting
            // {
            //     TenantId = _tenantId, Name = PermissionNames.Pages_Profile, IsGranted = true, RoleId = userRole.Id
            // });
            userPermissions.Add(new RolePermissionSetting
            {
                TenantId = _tenantId, Name = PermissionNames.Pages_Settings, IsGranted = true, RoleId = userRole.Id
            });

            _context.Permissions.AddRange(userPermissions);
            _context.SaveChanges();

            #endregion

            //
            // Admin user
            //
            var adminUser = _context.Users.IgnoreQueryFilters()
                .FirstOrDefault(u => u.TenantId == _tenantId && u.UserName == AbpUserBase.AdminUserName);
            if (adminUser == null)
            {
                var email = $"{AbpUserBase.AdminUserName}{_tenantId}@{SelfRepConsts.mailService}.com";
                adminUser = User.CreateTenantAdminUser(_tenantId, email);
                adminUser.Password =
                    new PasswordHasher<User>(new OptionsWrapper<PasswordHasherOptions>(new PasswordHasherOptions()))
                        .HashPassword(adminUser, "isucore1!");
                adminUser.IsEmailConfirmed = true;
                adminUser.IsActive = true;

                adminUser = _context.Users.Add(adminUser).Entity;
                _context.SaveChanges();

                // Assign Admin role to admin user
                _context.UserRoles.Add(new UserRole(_tenantId, adminUser.Id, superadminRole.Id));
                _context.SaveChanges();
            }

            //
            // ApiClient user
            //
            var apiClientUser = _context.Users.IgnoreQueryFilters().FirstOrDefault(u =>
                u.TenantId == _tenantId && u.UserName == SelfRepConsts.DefaultApiUserName);
            if (apiClientUser == null)
            {
                var email = $"{SelfRepConsts.DefaultApiUserName}{_tenantId}@{SelfRepConsts.mailService}.com";
                apiClientUser = User.CreateTenantUser(_tenantId, email, SelfRepConsts.DefaultApiUserName);
                apiClientUser.Password =
                    new PasswordHasher<User>(new OptionsWrapper<PasswordHasherOptions>(new PasswordHasherOptions()))
                        .HashPassword(apiClientUser, SelfRepConsts.DefaultApiPassword);
                apiClientUser.IsEmailConfirmed = true;
                apiClientUser.IsActive = true;

                apiClientUser = _context.Users.Add(apiClientUser).Entity;
                _context.SaveChanges();

                // Assign Admin role to admin user
                _context.UserRoles.Add(new UserRole(_tenantId, apiClientUser.Id, apiClientRole.Id));
                _context.UserRoles.Add(new UserRole(_tenantId, apiClientUser.Id, jobsRole.Id));
                _context.SaveChanges();
            }
        }
    }
}
