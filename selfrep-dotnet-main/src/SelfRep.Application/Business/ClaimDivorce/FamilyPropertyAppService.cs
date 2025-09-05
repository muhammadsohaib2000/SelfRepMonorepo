using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.ClaimDivorce.Dto;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce
{
    public class FamilyPropertyAppService : SelfRepAppServiceBase, IFamilyPropertyAppService
    {
        private readonly IRepository<FamilyProperty, long> _familyPropertyRepository;

        public FamilyPropertyAppService(IRepository<FamilyProperty, long> familyPropertyRepository)
        {
            _familyPropertyRepository = familyPropertyRepository;
        }

        public async Task<FamilyPropertyDto> CreateFamilyPropertyAsync(FamilyPropertyAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = new FamilyProperty
            {
                UserId = AbpSession.UserId.Value,
                ClaimsUnjustEnrichment = input.ClaimsUnjustEnrichment,
                CostThisAction = input.CostThisAction,
                ExclusiveUseHousehold = input.ExclusiveUseHousehold,
                FamilyExclusivePossession = input.FamilyExclusivePossession,
                OccupationRent = input.OccupationRent,
                OrderAllocation = input.OrderAllocation,
                OrderDeclaringExempt = input.OrderDeclaringExempt,
                OrderEqualDistribution = input.OrderEqualDistribution,
                OrderUnequalDistribution = input.OrderUnequalDistribution,
                OtherRelief = input.OtherRelief,
                OtherReliefDetails = input.OtherReliefDetails,
                PreservationOrder = input.PreservationOrder
            };

            var result = await _familyPropertyRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<FamilyPropertyDto>(result);
        }

        [UnitOfWork]
        public async Task<bool> DeleteFamilyPropertyByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _familyPropertyRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model != null)
                    {
                        await _familyPropertyRepository.DeleteAsync(model);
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

        public async  Task<FamilyPropertyDto> GetFamilyPropertyAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetFamilyPropertyByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<FamilyPropertyDto> GetFamilyPropertyByUserIdAsync(long userId)
        {
            var result = await _familyPropertyRepository.FirstOrDefaultAsync(o => o.UserId == userId);
            return ObjectMapper.Map<FamilyPropertyDto>(result);
        }

        public async Task<FamilyPropertyDto> UpdateFamilyPropertyAsync(FamilyPropertyAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = await _familyPropertyRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId.Value);

            if (newEntity == null)
            {
                return null;
            }

            newEntity.UserId = AbpSession.UserId.Value;
            newEntity.ClaimsUnjustEnrichment = input.ClaimsUnjustEnrichment;
            newEntity.CostThisAction = input.CostThisAction;
            newEntity.ExclusiveUseHousehold = input.ExclusiveUseHousehold;
            newEntity.FamilyExclusivePossession = input.FamilyExclusivePossession;
            newEntity.OccupationRent = input.OccupationRent;
            newEntity.OrderAllocation = input.OrderAllocation;
            newEntity.OrderDeclaringExempt = input.OrderDeclaringExempt;
            newEntity.OrderEqualDistribution = input.OrderEqualDistribution;
            newEntity.OrderUnequalDistribution = input.OrderUnequalDistribution;
            newEntity.OtherRelief = input.OtherRelief;
            newEntity.OtherReliefDetails = input.OtherReliefDetails;
            newEntity.PreservationOrder = input.PreservationOrder;

            var result = await _familyPropertyRepository.UpdateAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<FamilyPropertyDto>(result);
        }
    }
}
