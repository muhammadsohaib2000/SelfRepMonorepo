using Hangfire;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SelfRep.Stripe.Connector.Application;
using SelfRep.Stripe.Connector.Contracts;
using Stripe;

namespace SelfRep.Stripe.Connector
{
    public static class StripeInfrastructure
    {
        public static IServiceCollection AddStripeInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            StripeConfiguration.ApiKey = configuration.GetValue<string>("StripeSettings:SecretKey");

            return services
                .AddScoped<CustomerService>()
                .AddScoped<ChargeService>()
                .AddScoped<TokenService>()
                .AddScoped<IStripeAppService, StripeAppService>()
                .AddScoped<IPaymentIntentAppService, PaymentIntentAppService>();
        }
    }
}
