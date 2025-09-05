using Abp.AutoMapper;
using Abp.Modules;
using Abp.Reflection.Extensions;
using Hangfire;

namespace SelfRep.Stripe.Connector
{
    [DependsOn(typeof(AbpAutoMapperModule))]
    public class SelfRepStripeConnectorModule : AbpModule
    {
        public override void Initialize()
        {
            var thisAssembly = typeof(SelfRepStripeConnectorModule).GetAssembly();

            IocManager.RegisterAssemblyByConvention(thisAssembly);

            Configuration.Modules.AbpAutoMapper().Configurators.Add(
                // Scan the assembly for classes which inherit from AutoMapper.Profile
                cfg => cfg.AddMaps(thisAssembly)
            );
        }

        public override void PostInitialize()
        {
            BackgroundJob.Enqueue<StripeImporterJob>(t => t.Import());
            
            var autoImportTime = $"*/5 * * * *";
            RecurringJob.RemoveIfExists("stripe-import");
            RecurringJob.AddOrUpdate<StripeImporterJob>("stripe-import", t => t.Import(), autoImportTime);

            BackgroundJob.Enqueue<StripeImporterJob>(t => t.ImportSubscriptionAutoPayment());
            
            var autoImportSubscriptionAutoPaymentTime = $"*/30 * * * *";
            RecurringJob.RemoveIfExists("stripe-import-subscription-auto-payment");
            RecurringJob.AddOrUpdate<StripeImporterJob>("stripe-import-subscription-auto-payment", t => t.ImportSubscriptionAutoPayment(), autoImportSubscriptionAutoPaymentTime);
        }
    }
}

