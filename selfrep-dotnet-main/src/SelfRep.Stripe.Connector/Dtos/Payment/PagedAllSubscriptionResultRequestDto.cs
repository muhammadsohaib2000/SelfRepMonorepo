using Abp.Application.Services.Dto;

namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class PagedAllSubscriptionResultRequestDto : PagedResultRequestDto
    {
        public string? Keyword { get; set; }
        public string? Sorting { get; set; }
        public bool Descending { get; set; }
    }
}
