using Abp.AspNetCore;
using Abp.AspNetCore.TestBase;
using Abp.Modules;
using Abp.Reflection.Extensions;
using SelfRep.EntityFrameworkCore;
using SelfRep.Web.Startup;
using Microsoft.AspNetCore.Mvc.ApplicationParts;

namespace SelfRep.Web.Tests
{
    [DependsOn(
        typeof(SelfRepWebMvcModule),
        typeof(AbpAspNetCoreTestBaseModule)
    )]
    public class SelfRepWebTestModule : AbpModule
    {
        public SelfRepWebTestModule(SelfRepEntityFrameworkModule abpProjectNameEntityFrameworkModule)
        {
            abpProjectNameEntityFrameworkModule.SkipDbContextRegistration = true;
        } 
        
        public override void PreInitialize()
        {
            Configuration.UnitOfWork.IsTransactional = false; //EF Core InMemory DB does not support transactions.
        }

        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(SelfRepWebTestModule).GetAssembly());
        }
        
        public override void PostInitialize()
        {
            IocManager.Resolve<ApplicationPartManager>()
                .AddApplicationPartsIfNotAddedBefore(typeof(SelfRepWebMvcModule).Assembly);
        }
    }
}
