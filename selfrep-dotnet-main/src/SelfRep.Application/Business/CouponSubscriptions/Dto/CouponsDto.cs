using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.CouponSubscriptions;

namespace SelfRep.Business.CouponSubscriptions.Dto
{
    [AutoMapFrom(typeof(Coupons))]
    [AutoMapTo(typeof(Coupons))]
    public class CouponsDto: EntityDto<long>
    {
        public string? Name { get; set; }
        public string? Discount { get; set; }
        public DateTime? Created { get; set; }
        public DateTime? Expire { get; set; }
        public bool? Active { get; set; }
        public bool? IsDeleted { get; set; }
        public string? PromotionCodeId { get; set; }
        public string? PromotionCodeName { get; set; }
        public long? MaxRedemptions { get; set; }
        public long? TimesRedeemed { get; set; }
        public decimal? PercentOff { get; set; }
        public long? AmountOff { get; set; }
        public string? CouponId { get; set; }
        public long? LocalRedeemed { get; set; }
    }
}
