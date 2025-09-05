using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.LegalProcess;

namespace SelfRep.Business.LegalProcess.Dto
{
    [AutoMapFrom(typeof(Process))]
    [AutoMapTo(typeof(Process))]
    public class LegalProcessDto : EntityDto<long>
    {
        public string Name { get; set; }
    }
}
