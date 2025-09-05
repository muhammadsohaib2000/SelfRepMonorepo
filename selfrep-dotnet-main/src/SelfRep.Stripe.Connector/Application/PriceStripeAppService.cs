using System;
using Abp.Application.Services;
using Microsoft.Extensions.Configuration;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Products;
using Stripe;
using StripeSdk = Stripe;

namespace SelfRep.Stripe.Connector.Application
{
    public class PriceStripeAppService : ApplicationService, IPriceStripeAppService
    {
        private readonly IConfiguration _configuration;
        public PriceStripeAppService(IConfiguration configuration) { 
            _configuration = configuration;
        }

        public async Task<List<StripePriceDto>> GetAllActivePrices()
        {
            var prices = new List<StripePriceDto>();
            StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];

            string packageUserPriceStripeId = _configuration["StripeSettings:OneTimePrice"] ?? string.Empty;
            string subscriptionUserPriceStripeId = _configuration["StripeSettings:MonthlyPrice"] ?? string.Empty;

            var priceService = new StripeSdk.PriceService();

            if (!string.IsNullOrEmpty(packageUserPriceStripeId)) {
                try
                {
                    StripeSdk.Price price = await priceService.GetAsync(packageUserPriceStripeId);
                    if (price.Active == true)
                    {
                        prices.Add(new StripePriceDto()
                        {
                            Id = price.Id,
                            UnitAmount = price.UnitAmount,
                            Currency = price.Currency,
                            Active = price.Active,
                            Type = price.Type,
                        });
                    }
                }
                catch (StripeException ex)
                {}
            }
            if (!string.IsNullOrEmpty(subscriptionUserPriceStripeId))
            {
                try
                {
                    StripeSdk.Price price = await priceService.GetAsync(subscriptionUserPriceStripeId);
                    if (price.Active == true)
                    {
                        prices.Add(new StripePriceDto()
                        {
                            Id = price.Id,
                            UnitAmount = price.UnitAmount,
                            Currency = price.Currency,
                            Active = price.Active,
                            Type = price.Type,
                        });
                    }
                }
                catch (StripeException ex)
                { }
            }
            return prices;
        }
    }
}
