using System.Threading.Tasks;
using SelfRep.Business.Financial.DisposedOfProperty.Dto;
using SelfRep.Business.Financial.ExcludedProperties.Dto;

namespace SelfRep.Business.Financial.DisposedOfProperty;

public interface IDisposedPropertyAppService
{
    public Task<DisposedPropertyDto> GetAsync();
    public Task<DisposedPropertyDto> CreateAsync(DisposedPropertyAddModel input);
    public Task<DisposedPropertyDto> GetByUserIdAsync(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
