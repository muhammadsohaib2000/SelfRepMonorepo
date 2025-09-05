using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.ClaimDivorce.Dto;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce
{
    public class ClaimsAppService : SelfRepAppServiceBase, IClaimsAppService
    {
        private readonly IRepository<Claims, long> _claimsDivorceRepository;

        public ClaimsAppService(IRepository<Claims, long> claimsDivorceRepository)
        {
            _claimsDivorceRepository = claimsDivorceRepository;
        }               

        public async Task<ClaimsDto> CreateClaimsDivorceAsync(ClaimsAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = new Claims
            {
                UserId = AbpSession.UserId.Value,
                NowSeparated = input.NowSeparated,
                Adultery = input.Adultery,
                Cruelty = input.Cruelty,
                ParentingArrangement = input.ParentingArrangement,
                PlaintiffNoticeWay = input.PlaintiffNoticeWay,
                DefendantNoticeWay = input.DefendantNoticeWay,
                FinancialArrangement = input.FinancialArrangement,
                Agreements = input.Agreements,
                CourtProceeding = input.CourtProceeding,
                CourtProceedingDetails = input.CourtProceedingDetails,
                ClaimingSupport = input.ClaimingSupport,
                ClaimingDetails = input.ClaimingDetails,
                NotClaimingSupport = input.NotClaimingSupport,
                ProposesSupport = input.ProposesSupport,
                ProposesDetails = input.ProposesDetails,
                PartiesResidentSamePlace = input.PartiesResidentSamePlace,
                JointResidentSamePlace = input.JointResidentSamePlace,
                HabitualResidentSamePlace = input.HabitualResidentSamePlace,
                ClaimDivorceIssuedSamePlace = input.ClaimDivorceIssuedSamePlace,
                SpouseDeceased = input.SpouseDeceased,
                AdquiredPropertiesSeparated = input.AdquiredPropertiesSeparated,
                AdquiredPropertiesTogether = input.AdquiredPropertiesTogether,
                SeparationAgreementDate = input.SeparationAgreementDate,
                Exemptions = input.Exemptions,
                EqualDivision = input.EqualDivision,
                UnequalDivision = input.UnequalDivision,
                DivisionDetails = input.DivisionDetails,
                NotUnjustEnrichment = input.NotUnjustEnrichment,
                UnjustEnrichment = input.UnjustEnrichment,
                UnjustEnrichmentDetails = input.UnjustEnrichmentDetails
            };

            var result = await _claimsDivorceRepository.InsertAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<ClaimsDto>(result);
        }

        [UnitOfWork]
        public async Task<bool> DeleteClaimsDivorceByUserId(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    var model = await _claimsDivorceRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                    if (model == null)
                    {
                        return false;
                    }

                    await _claimsDivorceRepository.DeleteAsync(model);
                    await CurrentUnitOfWork.SaveChangesAsync();
                    return true;
                }
                catch (System.Exception)
                {
                    throw;
                }
            }
        }

        public async Task<ClaimsDto> GetClaimsDivorceAsync()
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            return await GetClaimsDivorceByUserIdAsync(AbpSession.UserId.Value);
        }

        public async Task<ClaimsDto> GetClaimsDivorceByUserIdAsync(long userId)
        {
            var result = await _claimsDivorceRepository.FirstOrDefaultAsync(x => x.UserId == userId);
            return ObjectMapper.Map<ClaimsDto>(result);
        }

        public async Task<ClaimsDto> UpdateClaimsDivorceAsync(ClaimsAddModelDto input)
        {
            if (!AbpSession.UserId.HasValue)
            {
                return null;
            }

            var newEntity = await _claimsDivorceRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId.Value);

            if (newEntity == null) {
                return null;
            }

            newEntity.UserId = AbpSession.UserId.Value;
            newEntity.NowSeparated = input.NowSeparated;
            newEntity.Adultery = input.Adultery;
            newEntity.Cruelty = input.Cruelty;
            newEntity.ParentingArrangement = input.ParentingArrangement;
            newEntity.PlaintiffNoticeWay = input.PlaintiffNoticeWay;
            newEntity.DefendantNoticeWay = input.DefendantNoticeWay;
            newEntity.FinancialArrangement = input.FinancialArrangement;
            newEntity.Agreements = input.Agreements;
            newEntity.CourtProceeding = input.CourtProceeding;
            newEntity.CourtProceedingDetails = input.CourtProceedingDetails;
            newEntity.ClaimingSupport = input.ClaimingSupport;
            newEntity.ClaimingDetails = input.ClaimingDetails;
            newEntity.NotClaimingSupport = input.NotClaimingSupport;
            newEntity.ProposesSupport = input.ProposesSupport;
            newEntity.ProposesDetails = input.ProposesDetails;
            newEntity.PartiesResidentSamePlace = input.PartiesResidentSamePlace;
            newEntity.JointResidentSamePlace = input.JointResidentSamePlace;
            newEntity.HabitualResidentSamePlace = input.HabitualResidentSamePlace;
            newEntity.ClaimDivorceIssuedSamePlace = input.ClaimDivorceIssuedSamePlace;
            newEntity.SpouseDeceased = input.SpouseDeceased;
            newEntity.AdquiredPropertiesSeparated = input.AdquiredPropertiesSeparated;
            newEntity.AdquiredPropertiesTogether = input.AdquiredPropertiesTogether;
            newEntity.SeparationAgreementDate = input.SeparationAgreementDate;
            newEntity.Exemptions = input.Exemptions;
            newEntity.EqualDivision = input.EqualDivision;
            newEntity.UnequalDivision = input.UnequalDivision;
            newEntity.DivisionDetails = input.DivisionDetails;
            newEntity.NotUnjustEnrichment = input.NotUnjustEnrichment;
            newEntity.UnjustEnrichment = input.UnjustEnrichment;
            newEntity.UnjustEnrichmentDetails = input.UnjustEnrichmentDetails;

            var result = await _claimsDivorceRepository.UpdateAsync(newEntity);
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<ClaimsDto>(result);
        }
    }
}
