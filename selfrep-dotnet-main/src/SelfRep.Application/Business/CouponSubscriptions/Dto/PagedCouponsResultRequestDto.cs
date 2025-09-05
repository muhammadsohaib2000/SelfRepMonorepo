using Abp.Application.Services.Dto;
namespace SelfRep.Business.CouponSubscriptions.Dto
{
    public class PagedCouponsResultRequestDto : PagedResultRequestDto, ISortedResultRequest
    {
        public string Keyword { get; set; }
        public string Sorting { get; set; }
        public bool Descending { get; set; }
    }
}
