using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.FamilyLaw.Dto;
using SelfRep.Models.FamilyLaw;

namespace SelfRep.Business.FamilyLaw
{
    public class FamilyLawAppService : SelfRepAppServiceBase, IFamilyLawAppService
    {
        private readonly IRepository<FamilyLawAct, long> _familyLawRepository;

        public FamilyLawAppService(IRepository<FamilyLawAct, long> familyLawRepository)
        {
            _familyLawRepository = familyLawRepository;
        }               

        public async Task<FamilyLawDto> GeFamilyLawAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetFamilyLawByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<FamilyLawDto> GetFamilyLawByUserIdAsync(long userId)
        {
            var result = await _familyLawRepository.FirstOrDefaultAsync(o => o.UserId == userId);
            return ObjectMapper.Map<FamilyLawDto>(result);
        }

        public async Task<FamilyLawDto> CreateFamilyLawAsync(FamilyLawAddModel input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = new FamilyLawAct
            {
                UserId = AbpSession.UserId.Value,
                AgreeWithList = input.AgreeWithList,
                AgreeList = input.AgreeList,
                DisagreeWithList = input.DisagreeWithList,
                DisagreeList = input.DisagreeList,
                SummarizeAgreeOrDisagree = input.SummarizeAgreeOrDisagree,
                EvidencesReponse = input.EvidencesReponse,
                SummarizeAsking = input.SummarizeAsking,
                AdditionalEvidences = input.AdditionalEvidences,
            };

            var result = await _familyLawRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<FamilyLawDto>(result);
        }

        public async Task<FamilyLawDto> UpdateFamilyLawAsync(FamilyLawAddModel input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = await _familyLawRepository.FirstOrDefaultAsync(x => x.UserId ==  AbpSession.UserId.Value);

            if (newEntity == null) {
                return null;
            }
    
            newEntity.UserId = AbpSession.UserId.Value;
            newEntity.AgreeWithList = input.AgreeWithList;
            newEntity.AgreeList = input.AgreeList;
            newEntity.DisagreeWithList = input.DisagreeWithList;
            newEntity.DisagreeList = input.DisagreeList;
            newEntity.SummarizeAgreeOrDisagree = input.SummarizeAgreeOrDisagree;
            newEntity.EvidencesReponse = input.EvidencesReponse;
            newEntity.SummarizeAsking = input.SummarizeAsking;
            newEntity.AdditionalEvidences = input.AdditionalEvidences;

            var result = await _familyLawRepository.UpdateAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<FamilyLawDto>(result);
        }

        [UnitOfWork]
        public async Task<bool> DeleteFamilyLawByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _familyLawRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model == null)
                    {
                        return false;
                    }
                    await _familyLawRepository.DeleteAsync(model);
                    await CurrentUnitOfWork.SaveChangesAsync();
                    return true;
                }
                catch (System.Exception)
                {
                    throw;
                }
            }
        }
    }
}
