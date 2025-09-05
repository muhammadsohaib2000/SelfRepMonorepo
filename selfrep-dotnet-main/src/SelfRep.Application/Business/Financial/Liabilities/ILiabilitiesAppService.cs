using System.Threading.Tasks;
using SelfRep.Business.Financial.Liabilities.Dto;

namespace SelfRep.Business.Financial.Liabilities;

public interface ILiabilitiesAppService
{
    public Task<LiabilityDto> GetAsync();
    public Task<LiabilityDto> CreateAsync(LiabilityAddModel input);
    public Task<LiabilityDto> GetByUserIdAsync(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
