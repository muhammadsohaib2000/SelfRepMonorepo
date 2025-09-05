using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;

namespace SelfRep.Business.Profile.Dto
{
    public class PagedProfileResultRequestDto : PagedResultRequestDto, ISortedResultRequest
    {
        public string Keyword { get; set; }        
        public string Sorting { get; set; }
        public bool Descending { get; set; }
    }
}
