using System.ComponentModel.DataAnnotations;

namespace SelfRep.Stripe.Connector.Dtos.Checkout;

public class UsersSubscriptionCheckoutDto
{
    [Required]
    public string TypeSubscription { get; set; }
    public string? PromotionCode { get; set; }
}
