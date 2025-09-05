using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.Timing;
using Microsoft.EntityFrameworkCore;
using SelfRep.Business.CouponSubscriptions.Dto;
using SelfRep.Models.CouponSubscriptions;
using SelfRep.Stripe.Connector.Contracts;

namespace SelfRep.Business.CouponSubscriptions
{
    public class CouponsAppService : AsyncCrudAppService<Coupons, CouponsDto, long, PagedCouponsResultRequestDto, CreateCouponDto, CouponsDto>, ICouponsAppService
    {
        private readonly IRepository<Coupons, long> _couponRepository;
        private readonly IUsersSubscriptionsAppService _usersSubscriptionsAppService;
        public CouponsAppService(IRepository<Coupons, long> repository, IUsersSubscriptionsAppService usersSubscriptionsAppService) : base(repository)
        {
            _couponRepository = repository;
            _usersSubscriptionsAppService = usersSubscriptionsAppService;
        }            

        public override async Task<PagedResultDto<CouponsDto>> GetAllAsync(PagedCouponsResultRequestDto input)
        {
            // Get queryable from repository
            var query = _couponRepository.GetAll().Where(x => x.IsDeleted == false);
            
            // Apply sorting and paging
            query = ApplySorting(query, input);
            query = ApplyPaging(query, input);

            // Execute query and get total count
            var coupons = await query.ToListAsync();
            var totalCount = await query.CountAsync();

            // Map entities to output and return
            return new PagedResultDto<CouponsDto>(
                totalCount,
                coupons.Select(MapToEntityDto).ToList()
            );
        }

        protected override IQueryable<Coupons> CreateFilteredQuery(PagedCouponsResultRequestDto input)
        {
            var keyword = input?.Keyword?.ToLower();

            return Repository.GetAll().WhereIf(!input.Keyword.IsNullOrWhiteSpace(), x => x.Name.ToLower().Contains(keyword));
        }

        protected override IQueryable<Coupons> ApplySorting(IQueryable<Coupons> query, PagedCouponsResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "Name":
                    return input.Descending ? query.OrderByDescending(x => x.Name.ToLower()) : query.OrderBy(x => x.Name.ToLower());
                case "Created":
                    return input.Descending ? query.OrderByDescending(x => x.Created.ToString().ToLower()) : query.OrderBy(x => x.Created.ToString().ToLower());
                case "TimesRedeemed":
                    return input.Descending ? query.OrderByDescending(x => x.LocalRedeemed) : query.OrderBy(x => x.LocalRedeemed); 
                case "Active":
                    return input.Descending ? query.OrderByDescending(x => x.Active) : query.OrderBy(x => x.Active); 
                default:
                    return query.OrderBy(x => x.Name);
            }
        }

        public async Task<string> GetPromotionCodeNameFromStripe()
        {
            string result = String.Empty;

            var coupons = await _usersSubscriptionsAppService.GetCouponPromotionCode();

            var coupon = new Stripe.Connector.Dtos.Coupon.CouponPromotionCodeDto();

            if (coupons.Count > 0) 
            { 
                coupon = coupons.FirstOrDefault(x => x.Active == true && x.TimesRedeemed < x.MaxRedemptions && (x.ExpiresAt == null || x.ExpiresAt > Clock.Now ));
            } else
            {
                return result;
            }

            if (coupon == null)
            {
                return result;
            }

            var couponLocal = await _couponRepository.FirstOrDefaultAsync(x => x.PromotionCodeId == coupon.PromotionCodeId);

            if (couponLocal == null) 
            {
                return result;
            }

            if (couponLocal.LocalRedeemed < coupon.MaxRedemptions)
            {
                result = coupon.PromotionCodeName;
            }

            return result;
        }

        public async Task IncrementCouponLocalRedeemed(string PromotionCodeName)
        {
            var coupon = await _couponRepository.FirstOrDefaultAsync(x => x.PromotionCodeName == PromotionCodeName);
            coupon.LocalRedeemed += 1;
            await _couponRepository.UpdateAsync(coupon);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        public async Task<CouponsDto?> GetAllDataPromotionCodeNameFromStripe()
        {
            CouponsDto result = null;

            var coupons = await _usersSubscriptionsAppService.GetCouponPromotionCode();

            var coupon = new Stripe.Connector.Dtos.Coupon.CouponPromotionCodeDto();

            if (coupons.Count > 0)
            {
                coupon = coupons.FirstOrDefault(x => x.Active == true && x.TimesRedeemed < x.MaxRedemptions && (x.ExpiresAt == null || x.ExpiresAt > Clock.Now));
            }
            else
            {
                return result;
            }

            if (coupon == null)
            {
                return result;
            }

            var couponLocal = await _couponRepository.FirstOrDefaultAsync(x => x.PromotionCodeId == coupon.PromotionCodeId);

            if (couponLocal == null)
            {
                return result;
            }

            if (couponLocal.LocalRedeemed < coupon.MaxRedemptions)
            {
                result = ObjectMapper.Map<CouponsDto>(couponLocal);
            }

            return result;
        }

        public async Task<List<CouponsDto>> GetAllActiveAsync()
        {
            var coupons = await _couponRepository.GetAllListAsync(x => x.Active == true && (x.TimesRedeemed < x.MaxRedemptions || x.MaxRedemptions == null) && (x.Expire == null || x.Expire > Clock.Now));
            if (coupons.Count > 0)
            {
                return ObjectMapper.Map<List<CouponsDto>>(coupons);
            }
            else
            {
                return new List<CouponsDto> { };
            }
        }
    }
}
