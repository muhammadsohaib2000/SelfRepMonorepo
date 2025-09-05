using System.Linq;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using Abp.Authorization;
using Abp.Collections.Extensions;
using Abp.Extensions;
using Abp.Linq.Extensions;
using SelfRep.Authorization;
using SelfRep.Business.Judicial.Dto;
using SelfRep.Models.Judicial;

namespace SelfRep.Business.Judicial;

[AbpAuthorize(PermissionNames.Pages_ManagementJudicialCourts)]
public class CourtsAppService : AsyncCrudAppService<Courts, CourtsDto, long, PagedCourtsRequestResultDto>, ICourtsAppService
{
    public CourtsAppService(IRepository<Courts, long> repository): base(repository){}

    protected override IQueryable<Courts> CreateFilteredQuery(PagedCourtsRequestResultDto input)
    {
        string keyword = input?.Keyword?.ToLower();

        var result = Repository.GetAll().WhereIf(!keyword.IsNullOrEmpty(), x =>
            x.Name.ToLower().Contains(keyword) || x.Country.ToLower().Contains(keyword) ||  x.State.ToLower().Contains(keyword) || x.Email.ToLower().Contains(keyword)
        );

        return result;
    }

    protected override IQueryable<Courts> ApplySorting(IQueryable<Courts> query, PagedCourtsRequestResultDto input)
    {
        return input.Sorting switch
        {
            "Name" => input.Descending ? query.OrderByDescending(x => x.Name.ToLower()) : query.OrderBy(x => x.Name.ToLower()),
            "State" => input.Descending ? query.OrderByDescending(x => x.State.ToLower()) : query.OrderBy(x => x.State.ToLower()),
            "Address" => input.Descending ? query.OrderByDescending(x => x.Address.ToLower()) : query.OrderBy(x => x.Address.ToLower()),            
            "Phone" => input.Descending ? query.OrderByDescending(x => x.Phone.ToLower()) : query.OrderBy(x => x.Phone.ToLower()),            
            "Fax" => input.Descending ? query.OrderByDescending(x => x.Fax.ToLower()) : query.OrderBy(x => x.Fax.ToLower()),
            "Country" => input.Descending ? query.OrderByDescending(x => x.Country.ToLower()) : query.OrderBy(x => x.Country.ToLower()),            
            "Email" => input.Descending ? query.OrderByDescending(x => x.Email.ToLower()) : query.OrderBy(x => x.Email.ToLower()),
            _ => query.OrderByDescending(x => x.Id),
        };
    }

    [AbpAllowAnonymous]
    public override Task<PagedResultDto<CourtsDto>> GetAllAsync(PagedCourtsRequestResultDto input)
    {
        return base.GetAllAsync(input);
    }
}
