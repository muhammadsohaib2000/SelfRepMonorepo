using System.Threading.Tasks;
using SelfRep.Business.ClaimDivorce.Dto;

namespace SelfRep.Business.ClaimDivorce
{
    public interface IDefenceAppService
    {
        public Task<DefenceDto> GetDefenceAsync();
        public Task<DefenceDto> CreateDefenceAsync(DefenceAddModelDto input);
        public Task<DefenceDto> GetDefenceByUserIdAsync(long userId);
        public Task<bool> DeleteDefenceByUserId(long userId);
    }
}
