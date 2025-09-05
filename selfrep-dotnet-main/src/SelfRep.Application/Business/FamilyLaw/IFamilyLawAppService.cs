using System.Threading.Tasks;
using SelfRep.Business.FamilyLaw.Dto;

namespace SelfRep.Business.FamilyLaw
{
    public interface IFamilyLawAppService
    {
        public Task<FamilyLawDto> GeFamilyLawAsync();
        public Task<FamilyLawDto> CreateFamilyLawAsync(FamilyLawAddModel input);
        public Task<FamilyLawDto> GetFamilyLawByUserIdAsync(long userId);
        public Task<bool> DeleteFamilyLawByUserId(long userId);
    }
}
