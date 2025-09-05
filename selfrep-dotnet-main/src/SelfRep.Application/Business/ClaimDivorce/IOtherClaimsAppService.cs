using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.ClaimDivorce.Dto;

namespace SelfRep.Business.ClaimDivorce
{
    public interface IOtherClaimsAppService
    {
        public Task<OtherClaimsDto> GetOtherClaimsAsync();
        public Task<OtherClaimsDto> CreateOtherClaimsAsync(OtherClaimsAddModelDto input);
        public Task<OtherClaimsDto> GetOtherClaimsByUserIdAsync(long userId);
        public Task<bool> DeleteOtherClaimsByUserId(long userId);
    }
}
