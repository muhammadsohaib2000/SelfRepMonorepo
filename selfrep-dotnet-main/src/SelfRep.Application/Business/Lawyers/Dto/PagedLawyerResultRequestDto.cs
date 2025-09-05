using Abp.Application.Services.Dto;
using SelfRep.Models.Lawyers;

namespace SelfRep.Business.Lawyers.Dto
{
    public class PagedLawyerResultRequestDto : PagedResultRequestDto, ISortedResultRequest
    {
        public string? Profession { get; set; }
        public string? Country { get; set; }
        public string? State { get; set; }
        public string Keyword { get; set; }
        public string Sorting { get; set; }
        public bool Descending { get; set; }
    }
}
