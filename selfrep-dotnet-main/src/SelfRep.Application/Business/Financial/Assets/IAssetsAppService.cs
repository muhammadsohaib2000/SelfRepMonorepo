using System.Threading.Tasks;
using SelfRep.Business.Financial.Assets.Dto;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets;

public interface IAssetsAppService
{
    #region Part 4 :: Assets in-out of Ontario

    public Task<AssetsInOutOntarioDto> GetAssetsInOutOntarioAsync();
    public Task<AssetsInOutOntarioDto> CreateAssetsInOutOntarioAsync(AssetsInOutOntarioAddModel input);
    public Task<AssetsInOutOntarioDto> GetAssetsInOutOntarioByUserIdAsync(long userId);
    public Task<bool> DeleteAssetsInOutOntarioByUserId(long userId);

    #endregion

    #region Part 4 (a) :: Land

    public Task<LandDto> GetLandsAsync();
    public Task<LandDto> CreateLandsAsync(LandAddModel input);
    public Task<LandDto> GetLandsByUserIdAsync(long userId);
    public Task<bool> DeleteLandsByUserId(long userId);

    #endregion

    #region Part 4 (b) :: General household items and vehicles

    public Task<HouseholdAndVehiclesDto> GetHouseholdsAndVehiclesAsync();
    public Task<HouseholdAndVehiclesDto> CreateHouseholdsAndVehiclesAsync(HouseholdAndVehiclesAddModel input);
    public Task<HouseholdAndVehiclesDto> GetHouseholdsAndVehiclesByUserIdAsync(long userId);
    public Task<bool> DeleteHouseholdsAndVehiclesByUserId(long userId);
    
    public Task<JewelryAndEquipmentDto> GetJewelryAndEquipmentAsync();
    public Task<JewelryAndEquipmentDto> CreateJewelryAndEquipmentAsync(JewelryAndEquipmentAddModel input);
    public Task<JewelryAndEquipmentDto> GetJewelryAndEquipmentByUserIdAsync(long userId);
    public Task<bool> DeleteJewelryAndEquiptmentByUserId(long userId);
    
    public Task<SpecialItemDto> GetSpecialItemAsync();
    public Task<SpecialItemDto> CreateSpecialItemAsync(SpecialItemAddModel input);
    public Task<SpecialItemDto> GetSpecialItemByUserIdAsync(long userId);
    public Task<bool> DeleteSpecialItemByUserId(long userId);
    
    public Task<VehicleDto> GetVehicleAsync();
    public Task<VehicleDto> CreateVehicleAsync(VehicleAddModel input);
    public Task<VehicleDto> GetVehicleByUserIdAsync(long userId);
    public Task<bool> DeleteVehicleByUserId(long userId);

    #endregion

    #region Part 4 (c) :: Bank accounts, savings, securities and pensions

    public Task<BankAccountDto> GetBankAccountAsync();
    public Task<BankAccountDto> CreateBankAccountAsync(BankAccountAddModel input);
    public Task<BankAccountDto> GetBankAccountByUserIdAsync(long userId);
    public Task<bool> DeleteBankAccountByUserId(long userId);

    #endregion

    #region Part 4 (d) :: Life and disability insurance

    public Task<LifeAndDisabilityDto> GetLifeAndDisabilityAsync();
    public Task<LifeAndDisabilityDto> CreateLifeAndDisabilityAsync(LifeAndDisabilityAddModel input);
    public Task<LifeAndDisabilityDto> GetLifeAndDisabilityByUserIdAsync(long userId);
    public Task<bool> DeleteLifeAndDisabilityByUserId(long userId);

    #endregion
    
    #region Part 4 (e) :: Business interests
    
    public Task<BusinessDto> GetBusinessAsync();
    public Task<BusinessDto> CreateBusinessAsync(BusinessAddModel input);
    public Task<BusinessDto> GetBusinessByUserIdAsync(long userId);
    public Task<bool> DeleteBusinessByUserId(long userId);
    
    #endregion
    
    #region Part 4 (f) :: Money owed to you
    
    public Task<MoneyOwedDto> GetMoneyOwedAsync();
    public Task<MoneyOwedDto> CreateMoneyOwedAsync(MoneyOwedAddModel input);
    public Task<MoneyOwedDto> GetMoneyOwedByUserIdAsync(long userId);
    public Task<bool> DeleteMoneyOwedByUserId(long userId);
    
    #endregion

    #region Part 4 (g) :: Other properties

    public Task<OtherPropertyDto> GetOtherPropertyAsync();
    public Task<OtherPropertyDto> CreateOtherPropertyAsync(OtherPropertyAddModel input);
    public Task<OtherPropertyDto> GetOtherPropertyByUserIdAsync(long userId);
    public Task<bool> DeleteOtherPropertyByUserId(long userId);

    #endregion

}
