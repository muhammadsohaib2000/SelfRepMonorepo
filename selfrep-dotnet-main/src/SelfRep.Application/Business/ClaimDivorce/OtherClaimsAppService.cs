using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.ClaimDivorce.Dto;
using SelfRep.Business.FamilyLaw.Dto;
using SelfRep.Models.ClaimDivorce;
using SelfRep.Models.FamilyLaw;

namespace SelfRep.Business.ClaimDivorce
{
    public class OtherClaimsAppService : SelfRepAppServiceBase, IOtherClaimsAppService
    {
        private readonly IRepository<OtherClaims, long> _otherClaimsRepository;

        public OtherClaimsAppService(IRepository<OtherClaims, long> otherClaimsRepository)
        {
            _otherClaimsRepository = otherClaimsRepository;
        }

        public async Task<OtherClaimsDto> CreateOtherClaimsAsync(OtherClaimsAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = new OtherClaims
            {
                UserId = AbpSession.UserId.Value,
                ChildSupport= input.ChildSupport,
                Cost=input.Cost,
                DivorceJudgment = input.DivorceJudgment,
                OtherRelief = input.OtherRelief,
                OtherReliefDetails = input.OtherReliefDetails,
                ParentingArrangement = input.ParentingArrangement,
                RestrainingOrder= input.RestrainingOrder,
                RetroactiveChildSupport= input.RetroactiveChildSupport,
                RetroactiveSpouseSupport = input.RetroactiveSpouseSupport,
                SupportDefendant = input.SupportDefendant,
                SupportPlaintiff= input.SupportPlaintiff
            };

            var result = await _otherClaimsRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<OtherClaimsDto>(result);
        }

        [UnitOfWork]
        public async Task<bool> DeleteOtherClaimsByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _otherClaimsRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model != null)
                    {
                        await _otherClaimsRepository.DeleteAsync(model);
                        await CurrentUnitOfWork.SaveChangesAsync();
                        return true;
                    }
                    return false;
                }
                catch (System.Exception)
                {
                    throw;
                }
            }
        }

        public async Task<OtherClaimsDto> GetOtherClaimsAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetOtherClaimsByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<OtherClaimsDto> GetOtherClaimsByUserIdAsync(long userId)
        {
            var result = await _otherClaimsRepository.FirstOrDefaultAsync(o => o.UserId == userId);
            return ObjectMapper.Map<OtherClaimsDto>(result);
        }

        public async Task<OtherClaimsDto> UpdateOtherClaimsAsync(OtherClaimsAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = await _otherClaimsRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId.Value);

            if (newEntity == null)
            {
                return null;
            }

            newEntity.UserId = AbpSession.UserId.Value;
            newEntity.ChildSupport = input.ChildSupport;
            newEntity.Cost = input.Cost;
            newEntity.DivorceJudgment = input.DivorceJudgment;
            newEntity.OtherRelief = input.OtherRelief;
            newEntity.OtherReliefDetails = input.OtherReliefDetails;
            newEntity.ParentingArrangement = input.ParentingArrangement;
            newEntity.RestrainingOrder = input.RestrainingOrder;
            newEntity.RetroactiveChildSupport = input.RetroactiveChildSupport;
            newEntity.RetroactiveSpouseSupport = input.RetroactiveSpouseSupport;
            newEntity.SupportDefendant = input.SupportDefendant;
            newEntity.SupportPlaintiff = input.SupportPlaintiff;

            var result = await _otherClaimsRepository.UpdateAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<OtherClaimsDto>(result);
        }
    }
}
