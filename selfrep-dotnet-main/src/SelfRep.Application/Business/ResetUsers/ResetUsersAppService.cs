using System.Threading.Tasks;
using SelfRep.Authorization.Users;
using SelfRep.Business.ChildSupport;
using SelfRep.Business.ClaimDivorce;
using SelfRep.Business.DocumentManager;
using SelfRep.Business.FamilyLaw;
using SelfRep.Business.Financial.Assets;
using SelfRep.Business.Financial.DisposedOfProperty;
using SelfRep.Business.Financial.Earners;
using SelfRep.Business.Financial.ExcludedProperties;
using SelfRep.Business.Financial.Expenses;
using SelfRep.Business.Financial.Income;
using SelfRep.Business.Financial.Liabilities;
using SelfRep.Business.Financial.LiabilitiesOnMarriage;
using SelfRep.Business.Questions.Services;

namespace SelfRep.Business.ResetUsers
{
    public class ResetUsersAppService : SelfRepAppServiceBase, IResetUsersAppService
    {
        private readonly IGeneralInformationAppService _generalInformationRepository;
        private readonly IAddressInformationAppService _addressInformationRepository;
        private readonly IEmploymentInformationAppService _employmentInformationRepository;
        private readonly ISpouseInformationAppService _spouseInformationRepository;
        private readonly IExSpouseInformationAppService _exSpouseInformationRepository;
        private readonly IChildrenInformationAppService _childrenInformationRepository;
        private readonly IPreviousCourtInformationAppService _previousCourtInformationAppService;

        private readonly IFinancialExpensesAppService _financialExpensesAppService;
        private readonly IAssetsAppService _assetsAppService;
        private readonly IOtherIncomeEarnersAppService _otherIncomeEarnersAppService;
        private readonly IExcludedPropertiesAppService _excludePropertiesAppServices;
        private readonly IDisposedPropertyAppService _disposedPropertyAppService;
        private readonly ILiabilitiesAppService _liabilitiesAppService;
        private readonly ILiabilitiesOnMarriageAppService _liabilitiesOnMarriageAppService;
        private readonly IIncomeAppService _incomeAppService;

        private readonly IChildSupportAppService _childSupportAppService;
        private readonly IClaimsAppService _claimsAppService;
        private readonly IOtherClaimsAppService _otherClaimsAppService;
        private readonly IDefenceAppService _defenceAppService;
        private readonly IFamilyLawAppService _familyLawAppService;
        private readonly IFamilyPropertyAppService _familyPropertyAppService;
        private readonly IUserDocumentAppService _userDocumentAppService;

        private readonly UserManager _userManager;

        public ResetUsersAppService(
            IGeneralInformationAppService generalInformationRepository,
            IAddressInformationAppService addressInformationRepository,
            IEmploymentInformationAppService employmentInformationRepository,
            ISpouseInformationAppService spouseInformationRepository,
            IExSpouseInformationAppService exSpouseInformationRepository,
            IChildrenInformationAppService childrenInformationRepository,
            IPreviousCourtInformationAppService previousCourtInformationAppService,

            IFinancialExpensesAppService financialExpensesAppService,
            IAssetsAppService assetsAppService,
            IOtherIncomeEarnersAppService otherIncomeEarnersAppService,
            IExcludedPropertiesAppService excludedPropertiesAppService,
            IDisposedPropertyAppService disposedPropertyAppService,
            ILiabilitiesAppService liabilitiesAppService,
            ILiabilitiesOnMarriageAppService liabilitiesOnMarriageAppService,
            IIncomeAppService incomeAppService,
            IChildSupportAppService childSupportAppService,
            IClaimsAppService claimsAppService,
            IOtherClaimsAppService otherClaimsAppService,
            IFamilyLawAppService familyLawAppService,
            IDefenceAppService defenceAppService,
            IFamilyPropertyAppService familyPropertyAppService,
            IUserDocumentAppService userDocumentAppService,
            UserManager userManager
        )
        {
            _generalInformationRepository = generalInformationRepository;
            _addressInformationRepository = addressInformationRepository;
            _employmentInformationRepository = employmentInformationRepository;
            _spouseInformationRepository = spouseInformationRepository;
            _exSpouseInformationRepository = exSpouseInformationRepository;
            _childrenInformationRepository = childrenInformationRepository;
            _previousCourtInformationAppService = previousCourtInformationAppService;

            _financialExpensesAppService = financialExpensesAppService;
            _assetsAppService = assetsAppService;
            _otherIncomeEarnersAppService = otherIncomeEarnersAppService;
            _excludePropertiesAppServices = excludedPropertiesAppService;
            _disposedPropertyAppService = disposedPropertyAppService;
            _liabilitiesAppService = liabilitiesAppService;
            _liabilitiesOnMarriageAppService = liabilitiesOnMarriageAppService;
            _incomeAppService = incomeAppService;

            _childSupportAppService = childSupportAppService;
            _claimsAppService = claimsAppService;
            _otherClaimsAppService = otherClaimsAppService;
            _defenceAppService = defenceAppService;
            _familyLawAppService = familyLawAppService;
            _familyPropertyAppService = familyPropertyAppService;
            _userDocumentAppService = userDocumentAppService;

            _userManager = userManager;
        }

        public async Task<bool> ResetUsersAsync(string email, ResetOptions options)
        {           
            var args = _userManager.FindByEmailAsync(email).Result;

            if (options.GeneralReset) 
                await _generalInformationRepository.DeleteByUserId(args.Id);

            if (options.AddressReset)
                await _addressInformationRepository.DeleteByUserId(args.Id);
            if (options.ChildrenReset)
                await _childrenInformationRepository.DeleteByUserId(args.Id);

            if (options.ExSpouseReset)
                await _exSpouseInformationRepository.DeleteByUserId(args.Id);

            if (options.SpouseReset)
                await _spouseInformationRepository.DeleteByUserId(args.Id);

            if (options.EmploymentReset)
                await _employmentInformationRepository.DeleteByUserId(args.Id);
            
            if (options.PreviousCourtReset)
                await _previousCourtInformationAppService.DeleteByUserId(args.Id);             

            if (options.FinancialExpensesReset)
            {
                await _financialExpensesAppService.DeleteChildCareByUserId(args.Id);
                await _financialExpensesAppService.DeleteHealthByUserId(args.Id);
                await _financialExpensesAppService.DeleteHouseholdByUserId(args.Id);
                await _financialExpensesAppService.DeleteHousingByUserId(args.Id);
                await _financialExpensesAppService.DeleteMonthlyByUserId(args.Id);
                await _financialExpensesAppService.DeleteOtherExpensesByUserId(args.Id);
                await _financialExpensesAppService.DeletePersonalExpensesByUserId(args.Id);
                await _financialExpensesAppService.DeleteTransportationByUserId(args.Id);
                await _financialExpensesAppService.DeleteUtilitiesByUserId(args.Id);
            }

            if (options.AssetsReset) 
            {
                await _assetsAppService.DeleteAssetsInOutOntarioByUserId(args.Id);
                await _assetsAppService.DeleteBankAccountByUserId(args.Id);
                await _assetsAppService.DeleteBusinessByUserId(args.Id);
                await _assetsAppService.DeleteHouseholdsAndVehiclesByUserId(args.Id);
                await _assetsAppService.DeleteJewelryAndEquiptmentByUserId(args.Id);
                await _assetsAppService.DeleteLandsByUserId(args.Id);
                await _assetsAppService.DeleteLifeAndDisabilityByUserId(args.Id);
                await _assetsAppService.DeleteMoneyOwedByUserId(args.Id);
                await _assetsAppService.DeleteOtherPropertyByUserId(args.Id);
                await _assetsAppService.DeleteSpecialItemByUserId(args.Id);
                await _assetsAppService.DeleteVehicleByUserId(args.Id);
            }
            
            if (options.OtherIncomeEarnersReset)
                await _otherIncomeEarnersAppService.DeleteByUserId(args.Id);

            if (options.ExcludePropertiesReset)
                await _excludePropertiesAppServices.DeleteByUserId(args.Id);

            if (options.DisposedPropertyReset)
                await _disposedPropertyAppService.DeleteByUserId(args.Id);
            
            if (options.LiabilitiesReset)
                await _liabilitiesAppService.DeleteByUserId(args.Id);

            if (options.LiabilitiesOnMarriageReset)
                await _liabilitiesOnMarriageAppService.DeleteByUserId(args.Id);
            
            if  (options.IncomeReset)
                await _incomeAppService.DeleteByUserId(args.Id);
            
            if (options.ChildSupportReset)
                await _childSupportAppService.DeleteChildExpenseByUserId(args.Id);

            if (options.ClaimsReset)
                await _claimsAppService.DeleteClaimsDivorceByUserId(args.Id);
            
            if (options.OtherClaimsReset)
                await _otherClaimsAppService.DeleteOtherClaimsByUserId(args.Id);

            if (options.FamilyLawReset)
                await _familyLawAppService.DeleteFamilyLawByUserId(args.Id);

            if (options.FamilyPropertyReset)
                await _familyPropertyAppService.DeleteFamilyPropertyByUserId(args.Id);

            if (options.DefenceReset)
                await _defenceAppService.DeleteDefenceByUserId(args.Id);

            if (options.UserDocumentReset)
                await _userDocumentAppService.DeleteProofOfIncomeByUserId(args.Id);

            return true;
        }
    }
}
