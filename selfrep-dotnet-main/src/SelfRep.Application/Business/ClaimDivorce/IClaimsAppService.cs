using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.ChildSupport.Dto;
using SelfRep.Business.ClaimDivorce.Dto;

namespace SelfRep.Business.ClaimDivorce
{
    public interface IClaimsAppService
    {
        public Task<ClaimsDto> GetClaimsDivorceAsync();
        public Task<ClaimsDto> CreateClaimsDivorceAsync(ClaimsAddModelDto input);
        public Task<ClaimsDto> GetClaimsDivorceByUserIdAsync(long userId);
        public Task<bool> DeleteClaimsDivorceByUserId(long userId);
    }
}
