using Abp.Application.Services;
using SelfRep.MultiTenancy.Dto;

namespace SelfRep.MultiTenancy
{
    public interface ITenantAppService : IAsyncCrudAppService<TenantDto, int, PagedTenantResultRequestDto, CreateTenantDto, TenantDto>
    {
    }
}


