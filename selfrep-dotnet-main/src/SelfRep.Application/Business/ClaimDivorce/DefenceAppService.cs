using System;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.ClaimDivorce.Dto;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce
{
    public class DefenceAppService : SelfRepAppServiceBase, IDefenceAppService
    {
        private readonly IRepository<Defence, long> _defenceRepository;

        public DefenceAppService(IRepository<Defence, long> defenceRepository)
        {
            _defenceRepository = defenceRepository;
        }

        public async Task<DefenceDto> CreateDefenceAsync(DefenceAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = new Defence
            {
                UserId = AbpSession.UserId.Value,
                ContestStatementClaims= input.ContestStatementClaims,
                ReasonContestingClaims= input.ReasonContestingClaims,
                ReliefSoughtClaims = input.ReliefSoughtClaims,
                ContestStatementProperties= input.ContestStatementProperties,
                ReasonContestingProperties = input.ReasonContestingProperties,
                ReliefSoughtProperties= input.ReliefSoughtProperties,
                ContestStatementUnjustEnrichment = input.ContestStatementUnjustEnrichment,
                ReasonContestingUnjustEnrichment = input.ReasonContestingUnjustEnrichment,
                ReliefSoughtUnjustEnrichment = input.ReliefSoughtUnjustEnrichment,
                AnyDetails= input.AnyDetails,
                DefendantLawyer= input.DefendantLawyer
            };

            var result = await _defenceRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<DefenceDto>(result);
        }

        [UnitOfWork]
        public async Task<bool> DeleteDefenceByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _defenceRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model != null)
                    {
                        await _defenceRepository.DeleteAsync(model);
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

        public async Task<DefenceDto> GetDefenceAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetDefenceByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<DefenceDto> GetDefenceByUserIdAsync(long userId)
        {
            var result = await _defenceRepository.FirstOrDefaultAsync(o => o.UserId == userId);
            return ObjectMapper.Map<DefenceDto>(result);
        }

        public async Task<DefenceDto> UpdateDefenceAsync(DefenceAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = await _defenceRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId.Value);

            if (newEntity == null)
            {
                return null;
            }

            newEntity.UserId = AbpSession.UserId.Value;
            newEntity.ContestStatementClaims = input.ContestStatementClaims;
            newEntity.ReasonContestingClaims = input.ReasonContestingClaims;
            newEntity.ReliefSoughtClaims = input.ReliefSoughtClaims;
            newEntity.ContestStatementProperties = input.ContestStatementProperties;
            newEntity.ReasonContestingProperties = input.ReasonContestingProperties;
            newEntity.ReliefSoughtProperties = input.ReliefSoughtProperties;
            newEntity.ContestStatementUnjustEnrichment = input.ContestStatementUnjustEnrichment;
            newEntity.ReasonContestingUnjustEnrichment = input.ReasonContestingUnjustEnrichment;
            newEntity.ReliefSoughtUnjustEnrichment = input.ReliefSoughtUnjustEnrichment;
            newEntity.AnyDetails = input.AnyDetails;
            newEntity.DefendantLawyer = input.DefendantLawyer;
            
            var result = await _defenceRepository.UpdateAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<DefenceDto>(result);
        }
    }
}
