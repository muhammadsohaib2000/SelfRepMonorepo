using Abp.Application.Services.Dto;

namespace SelfRep.Business.DocumentManager.Dto
{
    public class PagedDocumentResultRequestDto : PagedResultRequestDto, ISortedResultRequest
    {
        public string Keyword { get; set; }
        public string Sorting { get; set; }
        public bool Descending { get; set; }
        
        public string? Country { get; set; }

        public string? DocumentCode { get; set; }

        public string? Region { get; set; }

        public string? CourtProblem { get; set; }

        public bool? IsMarried { get; set; }
        
        public string? LegalProcess { get; set; }
    }
}
