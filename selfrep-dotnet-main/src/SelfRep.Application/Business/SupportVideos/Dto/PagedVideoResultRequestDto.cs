using Abp.Application.Services.Dto;

namespace SelfRep.Business.SupportVideos.Dto;

public class PagedVideoResultRequestDto : PagedResultRequestDto, ISortedResultRequest
{
    public bool? IsLandingPageVideo { get; set; }
    public string Keyword { get; set; }
    public string Sorting { get; set; }
    public bool Descending { get; set; }
}

