using Abp.Application.Services;
using SelfRep.Business.Lawyers.Dto;

namespace SelfRep.Business.Lawyers
{
    public interface ILawyerAppService : IAsyncCrudAppService<LawyerDto, long, PagedLawyerResultRequestDto, LawyerDto, LawyerDto>
    {
    }
}
