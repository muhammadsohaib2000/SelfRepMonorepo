using Abp.Application.Services;
using SelfRep.Stripe.Connector.Dtos.Coupon;

namespace SelfRep.Stripe.Connector.Contracts;

public interface IUsersSubscriptionsAppService : IApplicationService
{
    Task<List<CouponPromotionCodeDto>> GetCouponPromotionCode();
    Task GetSubscriptionAutoPayment();
}
