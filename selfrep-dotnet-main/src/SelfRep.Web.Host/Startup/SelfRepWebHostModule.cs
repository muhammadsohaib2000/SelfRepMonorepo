using Abp.Hangfire;
using Abp.Hangfire.Configuration;
using Abp.Modules;
using Abp.Reflection.Extensions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using SelfRep.Configuration;

namespace SelfRep.Web.Host.Startup
{
    [DependsOn(
       typeof(SelfRepWebCoreModule),
        typeof(AbpHangfireAspNetCoreModule))]
    public class SelfRepWebHostModule : AbpModule
    {
        private readonly IWebHostEnvironment _env;
        private readonly IConfigurationRoot _appConfiguration;
        public SelfRepWebHostModule(IWebHostEnvironment env)
        {
            _env = env;
            _appConfiguration = env.GetAppConfiguration();
        }
        public override void PreInitialize()
        {
            Configuration.BackgroundJobs.UseHangfire();
        }
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(SelfRepWebHostModule).GetAssembly());
        }
    }
}

