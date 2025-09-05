using Abp.Application.Services.Dto;

namespace SelfRep.Business.Judicial.Dto;

public class PagedCourtsRequestResultDto : PagedResultRequestDto
{
    public string Keyword { get; set; }
    public string Sorting { get; set; }
    public bool Descending { get; set; }
}
