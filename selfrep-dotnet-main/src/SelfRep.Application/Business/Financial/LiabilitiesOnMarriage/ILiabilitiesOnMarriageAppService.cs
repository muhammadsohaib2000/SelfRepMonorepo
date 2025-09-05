using System.Threading.Tasks;
using SelfRep.Business.Financial.LiabilitiesOnMarriage.Dto;
using SelfRep.Business.Financial.LiabilitiesOnMarriageDate.Dto;

namespace SelfRep.Business.Financial.LiabilitiesOnMarriage;

public interface ILiabilitiesOnMarriageAppService
{
    public Task<LiabilityOnMarriageDto> GetAsync();
    public Task<LiabilityOnMarriageDto> CreateAsync(LiabilityOnMarriageAddModel input);
    public Task<LiabilityOnMarriageDto> GetByUserIdAsync(long userId);
    public Task<bool> DeleteByUserId(long userId);
}
