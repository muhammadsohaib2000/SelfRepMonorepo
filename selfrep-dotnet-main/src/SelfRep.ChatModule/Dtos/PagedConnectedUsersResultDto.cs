using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;

namespace SelfRep.ChatModule.Dtos
{
    public class PagedConnectedUsersResultDto : PagedResultRequestDto, ISortedResultRequest
    {
       // public string? Keyword { get; set; }
        public string Sorting { get; set; }
        public bool Descending { get; set; }
    }
}
