using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Models.CouponSubscriptions;
using SelfRep.Stripe.Connector.Contracts;

namespace SelfRep.Stripe.Connector
{
    public class StripeImporterJob
    {
        private readonly IUsersSubscriptionsAppService _usersSubscriptionsAppService;
        private readonly IRepository<SelfRep.Models.CouponSubscriptions.Coupons, long> _couponsRepository;
        private readonly IUnitOfWorkManager _unitOfWorkManager;
        public StripeImporterJob(
            IUsersSubscriptionsAppService usersSubscriptionsAppService, 
            IRepository<SelfRep.Models.CouponSubscriptions.Coupons, long> couponsRepository,
            IUnitOfWorkManager unitOfWorkManager) : base()
        {
            _usersSubscriptionsAppService = usersSubscriptionsAppService;
            _couponsRepository = couponsRepository;
            _unitOfWorkManager = unitOfWorkManager;
        }

        [UnitOfWork]
        public async Task Import()
        {
            using (var unitOfWork = _unitOfWorkManager.Begin())
            {
                var couponsStripe = await _usersSubscriptionsAppService.GetCouponPromotionCode();
                var couponsLocal = await _couponsRepository.GetAllListAsync();

                var couponsToAdd = couponsStripe
                    .Where(cs => cs.Active == true && !couponsLocal.Any(cl => cl.PromotionCodeId == cs.PromotionCodeId))
                    .ToList();

                var couponsToDelete = couponsLocal
                    .Where(cl => couponsStripe.Any(cs => cl.PromotionCodeId == cs.PromotionCodeId && cs.Active == false))
                    .ToList();

                var couponsToUpdate = couponsLocal
                    .Where(cl => couponsStripe.Any(cs => cs.PromotionCodeId == cl.PromotionCodeId))
                    .ToList();

                foreach (var couponToAdd in couponsToAdd)
                {
                    await _couponsRepository.InsertAsync(new Coupons()
                    {
                        Name = couponToAdd.PromotionCodeName,
                        Discount = GetDiscountText(couponToAdd),
                        Created = couponToAdd.Created,
                        Expire = couponToAdd.ExpiresAt,
                        Active = couponToAdd.Active,
                        IsDeleted = false,
                        PromotionCodeId = couponToAdd.PromotionCodeId,
                        PromotionCodeName = couponToAdd.PromotionCodeName,
                        MaxRedemptions = couponToAdd.MaxRedemptions,
                        TimesRedeemed = couponToAdd.TimesRedeemed,
                        PercentOff = couponToAdd.PercentOff,
                        AmountOff = couponToAdd.AmountOff,
                        CouponId = couponToAdd.CouponId,
                        LocalRedeemed = 0
                    });
                }
                
                foreach (var couponToDelete in couponsToDelete)
                {
                    await _couponsRepository.DeleteAsync(couponToDelete);
                }

                foreach (var couponToUpdate in couponsToUpdate)
                {
                    var couponStripe =
                        couponsStripe.FirstOrDefault(x => x.PromotionCodeId == couponToUpdate.PromotionCodeId);
                    if (couponStripe != null)
                    {
                        if (!CuponsAreEquals(couponStripe, couponToUpdate))
                        {
                            couponToUpdate.Name = couponStripe.PromotionCodeName;
                            couponToUpdate.Discount = GetDiscountText(couponStripe);
                            couponToUpdate.Created = couponStripe.Created;
                            couponToUpdate.Expire = couponStripe.ExpiresAt;
                            couponToUpdate.Active = couponStripe.Active;
                            couponToUpdate.IsDeleted = false;
                            couponToUpdate.PromotionCodeId = couponStripe.PromotionCodeId;
                            couponToUpdate.PromotionCodeName = couponStripe.PromotionCodeName;
                            couponToUpdate.MaxRedemptions = couponStripe.MaxRedemptions;
                            couponToUpdate.TimesRedeemed = couponStripe.TimesRedeemed;
                            couponToUpdate.PercentOff = couponStripe.PercentOff;
                            couponToUpdate.AmountOff = couponStripe.AmountOff;
                            couponToUpdate.CouponId = couponStripe.CouponId;

                            await _couponsRepository.UpdateAsync(couponToUpdate);
                        }
                    }
                }
                unitOfWork.Complete();
            }
        }

        private bool CuponsAreEquals(Dtos.Coupon.CouponPromotionCodeDto stripeCoupon, SelfRep.Models.CouponSubscriptions.Coupons localCoupon)
        {
            bool result = false;

            if (stripeCoupon.PromotionCodeName == localCoupon.PromotionCodeName)
            {
                if (GetDiscountText(stripeCoupon) == localCoupon.Discount)
                {
                    if (stripeCoupon.Created == localCoupon.Created)
                    {
                        if (stripeCoupon.ExpiresAt == localCoupon.Expire)
                        {
                            if (stripeCoupon.Active == localCoupon.Active)
                            {
                                if (stripeCoupon.MaxRedemptions == localCoupon.MaxRedemptions)
                                {
                                    if (stripeCoupon.TimesRedeemed == localCoupon.TimesRedeemed)
                                    {
                                        result = true;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            return result;
        }

        private string GetDiscountText(Dtos.Coupon.CouponPromotionCodeDto stripeCoupon)
        {
            string result = string.Empty;

            if (stripeCoupon.AmountOff != null)
            {
                result = $"{stripeCoupon.AmountOff / 100}";
            } else if (stripeCoupon.PercentOff != null)
            {
                result = $"{stripeCoupon.PercentOff}%";
            }

            return result;
        }

        [UnitOfWork]
        public async Task ImportSubscriptionAutoPayment()
        {
            await _usersSubscriptionsAppService.GetSubscriptionAutoPayment();
        }
    }
}
