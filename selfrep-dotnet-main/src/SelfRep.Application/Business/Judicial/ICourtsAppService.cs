using Abp.Application.Services;
using SelfRep.Business.Judicial.Dto;

namespace SelfRep.Business.Judicial;

public interface ICourtsAppService : IAsyncCrudAppService<CourtsDto, long, PagedCourtsRequestResultDto>
{
    
}
