using Abp.AutoMapper;
using Abp.Hangfire;
using Abp.Hangfire.Configuration;
using Abp.Modules;
using Abp.Reflection.Extensions;
using Hangfire;
using Castle.MicroKernel.Registration;
using SelfRep.Authorization;
using SelfRep.Message;
using SelfRep.Business.FileStorage.Service;
using System.Collections.Generic;
using SelfRep.Authorization.Users;
using Hangfire.PostgreSql;

namespace SelfRep
{
    [DependsOn(
        typeof(SelfRepCoreModule),
        typeof(AbpAutoMapperModule),
        typeof(AbpHangfireAspNetCoreModule))]
    public class SelfRepApplicationModule : AbpModule
    {
        public override void PreInitialize()
        {
            Configuration.BackgroundJobs.UseHangfire();
            Configuration.Authorization.Providers.Add<SelfRepAuthorizationProvider>();
        }

        public override void Initialize()
        {
            var thisAssembly = typeof(SelfRepApplicationModule).GetAssembly();

            IocManager.RegisterAssemblyByConvention(thisAssembly);

            Configuration.Modules.AbpAutoMapper().Configurators.Add(
                // Scan the assembly for classes which inherit from AutoMapper.Profile
                cfg => cfg.AddMaps(thisAssembly)
            );

            IocManager.IocContainer.Register(
                Component.For<IStorageService>().ImplementedBy<S3StorageService>().LifestyleTransient()
            );
        }

        public override void PostInitialize()
        {
            #region Keep for legacy
            RecurringJob.RemoveIfExists("notify-upgrade");
            RecurringJob.RemoveIfExists("notify-birthday");
            RecurringJob.RemoveIfExists("notify-subscription-ending");
            #endregion

            #region Subscriptions Emails
            RecurringJob.RemoveIfExists("notify-two-weeks-of-subscription-email");
            RecurringJob.RemoveIfExists("notify-end-of-subscription-email");

            try
            {
                RecurringJob.RemoveIfExists("notify-after-ended-subscription-email");
            }
            catch (PostgreSqlDistributedLockException ex)
            {
                Logger.Warn("Could not remove recurring job 'notify-after-ended-subscription-email': " + ex.Message);
                // Opcional: Podés registrar en algún sistema de monitoreo o enviar notificación
            }

            RecurringJob.AddOrUpdate<AppClient>("notify-two-weeks-of-subscription-email",
                t => t.NotifyTwoWeeksOfSubscriptionEmail(), Cron.Daily(14));

            RecurringJob.AddOrUpdate<AppClient>("notify-after-ended-subscription-email",
                t => t.NotifyAfterEndedSubscriptionEmail(), Cron.Daily(15));

            // Deprecated job comentado
            /*RecurringJob.AddOrUpdate<AppClient>("notify-end-of-subscription-email",
                t => t.NotifyEndOfSubscriptionEmail(), Cron.Daily(15));*/
            #endregion

            #region Subscription Check
            RecurringJob.RemoveIfExists("check-one-time-subscription-end");
            RecurringJob.AddOrUpdate<ResetUserJob>("check-one-time-subscription-end",
                t => t.Execute(), Cron.Daily(0));
            #endregion
        }

    }
}

