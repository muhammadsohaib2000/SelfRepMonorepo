using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.ClaimDivorce.Dto;

namespace SelfRep.Business.ClaimDivorce
{
    public interface IFamilyPropertyAppService
    {
        public Task<FamilyPropertyDto> GetFamilyPropertyAsync();
        public Task<FamilyPropertyDto> CreateFamilyPropertyAsync(FamilyPropertyAddModelDto input);
        public Task<FamilyPropertyDto> GetFamilyPropertyByUserIdAsync(long userId);
        public Task<bool> DeleteFamilyPropertyByUserId(long userId);
    }
}
