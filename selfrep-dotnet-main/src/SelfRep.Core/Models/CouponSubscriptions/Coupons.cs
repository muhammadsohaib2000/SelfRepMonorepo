using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.CouponSubscriptions
{
    [Table("Coupons")]
    public class Coupons : Entity<long>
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
