using System.Threading.Tasks;
using SelfRep.Business.Financial.ExcludedProperties.Dto;

namespace SelfRep.Business.Financial.ExcludedProperties;

public interface IExcludedPropertiesAppService
{
    public Task<ExcludedPropertyDto> GetAsync();
    public Task<ExcludedPropertyDto> CreateAsync(ExcludedPropertyAddModel input);
    public Task<ExcludedPropertyDto> GetByUserIdAsync(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
