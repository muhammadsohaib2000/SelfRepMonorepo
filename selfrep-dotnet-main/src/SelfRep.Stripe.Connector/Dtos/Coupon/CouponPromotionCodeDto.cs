namespace SelfRep.Stripe.Connector.Dtos.Coupon;

public class CouponPromotionCodeDto
{
    public string? PromotionCodeId { get; set; }
    public string? PromotionCodeName { get; set; }
    public long? MaxRedemptions { get; set; }
    public long? TimesRedeemed { get; set; }
    public bool? Active { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public DateTime? Created { get; set; }
    public decimal? PercentOff  { get; set; }
    public long? AmountOff { get; set; }
    public string? CouponId { get; set; }
}
