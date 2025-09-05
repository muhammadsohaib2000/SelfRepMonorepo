using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Authorization;
using SelfRep.Business.Financial.Assets.Dto;
using SelfRep.Models.Financial.Assets;

namespace SelfRep.Business.Financial.Assets;

public class AssetsAppService : SelfRepAppServiceBase, IAssetsAppService
{
    #region Repository declarations

    private readonly IRepository<AssetsInOutOntario, long> _assetsInOutOntarioRepository;
    private readonly IRepository<BankAccount, long> _bankAccountRepository;
    private readonly IRepository<BankAccountDetails, long> _bankAccountDetailsRepository;
    private readonly IRepository<SelfRep.Models.Financial.Assets.Business, long> _businessRepository;
    private readonly IRepository<BusinessDetails, long> _businessDetailsRepository;
    private readonly IRepository<HouseholdAndVehicles, long> _householdAndVehiclesRepository;
    private readonly IRepository<HouseholdAndVehiclesDetails, long> _householdAndVehiclesDetailsRepository;
    private readonly IRepository<JewelryAndEquipment, long> _jewelryAndEquipmentRepository;
    private readonly IRepository<JewelryAndEquipmentDetails, long> _jewelryAndEquipmentDetailsRepository;
    private readonly IRepository<Land, long> _landRepository;
    private readonly IRepository<LifeAndDisability, long> _lifeAndDisabilityRepository;
    private readonly IRepository<LifeAndDisabilityDetails, long> _lifeAndDisabilityDetailsRepository;
    private readonly IRepository<MoneyOwed, long> _moneyOwedRepository;
    private readonly IRepository<MoneyOwedDetails, long> _moneyOwedDetailsRepository;
    private readonly IRepository<OtherProperty, long> _otherPropertyRepository;
    private readonly IRepository<OtherPropertyDetails, long> _otherPropertyDetailsRepository;
    private readonly IRepository<Property, long> _propertyRepository;
    private readonly IRepository<SpecialItem, long> _specialItemRepository;
    private readonly IRepository<SpecialItemDetails, long> _specialItemDetailsRepository;
    private readonly IRepository<Vehicle, long> _vehiclesRepository;
    private readonly IRepository<VehicleDetails, long> _vehicleDetailsRepository;

    public AssetsAppService(IRepository<AssetsInOutOntario, long> assetsInOutOntarioRepository,
        IRepository<BankAccount, long> bankAccountRepository,
        IRepository<BankAccountDetails, long> bankAccountDetailsRepository,
        IRepository<Models.Financial.Assets.Business, long> businessRepository,
        IRepository<BusinessDetails, long> businessDetailsRepository,
        IRepository<HouseholdAndVehicles, long> householdAndVehiclesRepository,
        IRepository<HouseholdAndVehiclesDetails, long> householdAndVehiclesDetailsRepository,
        IRepository<JewelryAndEquipment, long> jewelryAndEquipmentRepository,
        IRepository<JewelryAndEquipmentDetails, long> jewelryAndEquipmentDetailsRepository,
        IRepository<Land, long> landRepository, IRepository<LifeAndDisability, long> lifeAndDisabilityRepository,
        IRepository<LifeAndDisabilityDetails, long> lifeAndDisabilityDetailsRepository,
        IRepository<MoneyOwed, long> moneyOwedRepository,
        IRepository<MoneyOwedDetails, long> moneyOwedDetailsRepository,
        IRepository<OtherProperty, long> otherPropertyRepository,
        IRepository<OtherPropertyDetails, long> otherPropertyDetailsRepository,
        IRepository<Property, long> propertyRepository, IRepository<SpecialItem, long> specialItemRepository,
        IRepository<SpecialItemDetails, long> specialItemDetailsRepository,
        IRepository<Vehicle, long> vehiclesRepository, IRepository<VehicleDetails, long> vehicleDetailsRepository)
    {
        _assetsInOutOntarioRepository = assetsInOutOntarioRepository;
        _bankAccountRepository = bankAccountRepository;
        _bankAccountDetailsRepository = bankAccountDetailsRepository;
        _businessRepository = businessRepository;
        _businessDetailsRepository = businessDetailsRepository;
        _householdAndVehiclesRepository = householdAndVehiclesRepository;
        _householdAndVehiclesDetailsRepository = householdAndVehiclesDetailsRepository;
        _jewelryAndEquipmentRepository = jewelryAndEquipmentRepository;
        _jewelryAndEquipmentDetailsRepository = jewelryAndEquipmentDetailsRepository;
        _landRepository = landRepository;
        _lifeAndDisabilityRepository = lifeAndDisabilityRepository;
        _lifeAndDisabilityDetailsRepository = lifeAndDisabilityDetailsRepository;
        _moneyOwedRepository = moneyOwedRepository;
        _moneyOwedDetailsRepository = moneyOwedDetailsRepository;
        _otherPropertyRepository = otherPropertyRepository;
        _otherPropertyDetailsRepository = otherPropertyDetailsRepository;
        _propertyRepository = propertyRepository;
        _specialItemRepository = specialItemRepository;
        _specialItemDetailsRepository = specialItemDetailsRepository;
        _vehiclesRepository = vehiclesRepository;
        _vehicleDetailsRepository = vehicleDetailsRepository;
    }

    #endregion

    #region Part 4 :: Assets in-out of Ontario

    public async Task<AssetsInOutOntarioDto> GetAssetsInOutOntarioAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetAssetsInOutOntarioByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<AssetsInOutOntarioDto> CreateAssetsInOutOntarioAsync(AssetsInOutOntarioAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = new AssetsInOutOntario
        {
            MarriageDate = input.MarriageDate,
            CohabitationDate = input.CohabitationDate,
            SeparationDate = input.SeparationDate,
            Userid = (long)AbpSession.UserId
        };

        var result = await _assetsInOutOntarioRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<AssetsInOutOntarioDto>(result);
    }

    public async Task<AssetsInOutOntarioDto> UpdateAssetsInOutOntarioAsync(AssetsInOutOntarioAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = await _assetsInOutOntarioRepository.FirstOrDefaultAsync(x => x.Userid == AbpSession.UserId.Value);

        if (newEntity == null)
        {
            return null;
        }
        
        newEntity.MarriageDate = input.MarriageDate;
        newEntity.CohabitationDate = input.CohabitationDate;
        newEntity.SeparationDate = input.SeparationDate;
        newEntity.Userid = (long)AbpSession.UserId;

        var result = await _assetsInOutOntarioRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<AssetsInOutOntarioDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<AssetsInOutOntarioDto> GetAssetsInOutOntarioByUserIdAsync(long userId)
    {
        var result = await _assetsInOutOntarioRepository.FirstOrDefaultAsync(e => e.Userid == userId);
        return ObjectMapper.Map<AssetsInOutOntarioDto>(result);
    }

    #endregion

    #region Part 4 (a) :: Lands

    public async Task<LandDto> GetLandsAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetLandsByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<LandDto> CreateLandsAsync(LandAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var propertyList = new List<Property>();
        foreach (var property in input.Properties)
        {
            propertyList.Add(new Property
            {
                Address = property.Address,
                EstimatedValueToday = property.EstimatedValueToday,
                EstimatedValueOnMarriageDate = property.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = property.EstimatedValueOnValuationDate
            });
        }

        var newEntity = new Land { UserId = AbpSession.UserId.Value, Properties = propertyList };

        var result = await _landRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<LandDto>(result);
    }
    
    public async Task<LandDto> UpdateLandsAsync(LandAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _landRepository.GetAllIncluding(x => x.Properties).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.Properties.Count > 0)
        {
            var deleteTasks = newEntity.Properties.Select(item => _propertyRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var propertyList = new List<Property>();
        foreach (var property in input.Properties)
        {
            var newProperty = new Property
            {
                Address = property.Address,
                EstimatedValueToday = property.EstimatedValueToday,
                EstimatedValueOnMarriageDate = property.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = property.EstimatedValueOnValuationDate
            };

            await _propertyRepository.InsertAsync(newProperty);
            await CurrentUnitOfWork.SaveChangesAsync();
            propertyList.Add(newProperty);
        }

        newEntity.Properties = propertyList;

        var result = await _landRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<LandDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<LandDto> GetLandsByUserIdAsync(long userId)
    {
        var result = await _landRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<LandDto>(await FillLandData(result));
    }

    private async Task<Land> FillLandData(Land input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _propertyRepository.GetAllListAsync(e => e.Land.Id == input.Id);
        input.Properties = collection;
        return input;
    }

    #endregion

    #region Part 4 (b) :: General household items and vehicles

    public async Task<HouseholdAndVehiclesDto> GetHouseholdsAndVehiclesAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetHouseholdsAndVehiclesByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<HouseholdAndVehiclesDto> CreateHouseholdsAndVehiclesAsync(
        HouseholdAndVehiclesAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<HouseholdAndVehiclesDetails>();
        foreach (var item in input.HouseholdAndVehiclesList)
        {
            collection.Add(new HouseholdAndVehiclesDetails
            {
                Name = item.Name,
                Description = item.Description,
                IsInYourPossession = item.IsInYourPossession,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            });
        }

        var newEntity =
            new HouseholdAndVehicles { UserId = AbpSession.UserId.Value, HouseholdAndVehiclesList = collection };

        var result = await _householdAndVehiclesRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<HouseholdAndVehiclesDto>(result);
    }
    
    public async Task<HouseholdAndVehiclesDto> UpdateHouseholdsAndVehiclesAsync(
        HouseholdAndVehiclesAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _householdAndVehiclesRepository.GetAllIncluding(x => x.HouseholdAndVehiclesList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.HouseholdAndVehiclesList.Count > 0)
        {
            var deleteTasks = newEntity.HouseholdAndVehiclesList.Select(item => _householdAndVehiclesDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<HouseholdAndVehiclesDetails>();
        foreach (var item in input.HouseholdAndVehiclesList)
        {
            var newcollection = new HouseholdAndVehiclesDetails
            {
                Name = item.Name,
                Description = item.Description,
                IsInYourPossession = item.IsInYourPossession,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            };
            newcollection = await _householdAndVehiclesDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.HouseholdAndVehiclesList = collection;

        var result = await _householdAndVehiclesRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<HouseholdAndVehiclesDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<HouseholdAndVehiclesDto> GetHouseholdsAndVehiclesByUserIdAsync(long userId)
    {
        var result = await _householdAndVehiclesRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<HouseholdAndVehiclesDto>(await FillHouseholdAndVehiclesData(result));
    }

    public async Task<JewelryAndEquipmentDto> GetJewelryAndEquipmentAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetJewelryAndEquipmentByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<JewelryAndEquipmentDto> CreateJewelryAndEquipmentAsync(JewelryAndEquipmentAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<JewelryAndEquipmentDetails>();
        foreach (var item in input.JewelryAndEquipmentList)
        {
            collection.Add(new JewelryAndEquipmentDetails
            {
                Description = item.Description,
                Name = item.Name,
                IsInYourPossession = item.IsInYourPossession,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            });
        }

        var newEntity =
            new JewelryAndEquipment { UserId = AbpSession.UserId.Value, JewelryAndEquipmentList = collection };
        var result = await _jewelryAndEquipmentRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<JewelryAndEquipmentDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<JewelryAndEquipmentDto> GetJewelryAndEquipmentByUserIdAsync(long userId)
    {
        var result = await _jewelryAndEquipmentRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<JewelryAndEquipmentDto>(await FillJewelryAndEquipmentInformation(result));
    }

    public async Task<SpecialItemDto> GetSpecialItemAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetSpecialItemByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<SpecialItemDto> CreateSpecialItemAsync(SpecialItemAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<SpecialItemDetails>();
        foreach (var item in input.SpecialItems)
        {
            collection.Add(new SpecialItemDetails
            {
                Name = item.Name,
                Description = item.Description,
                IsInYourPossession = item.IsInYourPossession,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            });
        }

        var newEntity = new SpecialItem { UserId = AbpSession.UserId.Value, SpecialItems = collection };
        var result = await _specialItemRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<SpecialItemDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<SpecialItemDto> GetSpecialItemByUserIdAsync(long userId)
    {
        var result = await _specialItemRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<SpecialItemDto>(await FillSpecialItemInformation(result));
    }

    public async Task<VehicleDto> GetVehicleAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetVehicleByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<VehicleDto> CreateVehicleAsync(VehicleAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<VehicleDetails>();
        foreach (var item in input.VehicleList)
        {
            collection.Add(new VehicleDetails
            {
                Name = item.Name,
                Description = item.Description,
                IsInYourPossession = item.IsInYourPossession,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            });
        }

        var newEntity = new Vehicle { UserId = AbpSession.UserId.Value, VehicleList = collection };
        var result = await _vehiclesRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<VehicleDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<VehicleDto> GetVehicleByUserIdAsync(long userId)
    {
        var result = await _vehiclesRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<VehicleDto>(await FillVehicleInformation(result));
    }

    private async Task<HouseholdAndVehicles> FillHouseholdAndVehiclesData(HouseholdAndVehicles input)
    {
        if (input == null)
        {
            return null;
        }
        var collection =
            await _householdAndVehiclesDetailsRepository.GetAllListAsync(e => e.HouseholdAndVehicles.Id == input.Id);
        input.HouseholdAndVehiclesList = collection;
        return input;
    }

    private async Task<JewelryAndEquipment> FillJewelryAndEquipmentInformation(JewelryAndEquipment input)
    {
        if (input == null)
        {
            return null;
        }
        var collection =
            await _jewelryAndEquipmentDetailsRepository.GetAllListAsync(e => e.JewelryAndEquipment.Id == input.Id);
        input.JewelryAndEquipmentList = collection;
        return input;
    }

    private async Task<SpecialItem> FillSpecialItemInformation(SpecialItem input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _specialItemDetailsRepository.GetAllListAsync(e => e.SpecialItem.Id == input.Id);
        input.SpecialItems = collection;
        return input;
    }

    private async Task<Vehicle> FillVehicleInformation(Vehicle input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _vehicleDetailsRepository.GetAllListAsync(e => e.Vehicle.Id == input.Id);
        input.VehicleList = collection;
        return input;
    }

    #endregion

    #region Part 4 (c) :: Bank accounts, savings, securities and pensions

    public async Task<BankAccountDto> GetBankAccountAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetBankAccountByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<BankAccountDto> CreateBankAccountAsync(BankAccountAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<BankAccountDetails>();
        foreach (var bankAccount in input.BankAccounts)
        {
            collection.Add(new BankAccountDetails
            {
                Category = bankAccount.Category,
                Description = bankAccount.Description,
                Institution = bankAccount.Institution,
                AccountNumber = bankAccount.AccountNumber,
                EstimatedValueOnMarriageDate = bankAccount.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = bankAccount.EstimatedValueOnValuationDate,
                EstimatedValueToday = bankAccount.EstimatedValueToday
            });
        }

        var newEntity = new BankAccount { UserId = AbpSession.UserId.Value, BankAccounts = collection };
        var result = await _bankAccountRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<BankAccountDto>(result);
    }
    
    public async Task<BankAccountDto> UpdateBankAccountAsync(BankAccountAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _bankAccountRepository.GetAllIncluding(x => x.BankAccounts).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.BankAccounts.Count > 0)
        {
            var deleteTasks = newEntity.BankAccounts.Select(item => _bankAccountDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<BankAccountDetails>();
        foreach (var bankAccount in input.BankAccounts)
        {
            var newcollection = new BankAccountDetails
            {
                Category = bankAccount.Category,
                Description = bankAccount.Description,
                Institution = bankAccount.Institution,
                AccountNumber = bankAccount.AccountNumber,
                EstimatedValueOnMarriageDate = bankAccount.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = bankAccount.EstimatedValueOnValuationDate,
                EstimatedValueToday = bankAccount.EstimatedValueToday
            };

            newcollection = await _bankAccountDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.BankAccounts = collection;
        var result = await _bankAccountRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<BankAccountDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<BankAccountDto> GetBankAccountByUserIdAsync(long userId)
    {
        var result = await _bankAccountRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<BankAccountDto>(await FillBankAccountInformation(result));
    }

    private async Task<BankAccount> FillBankAccountInformation(BankAccount input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _bankAccountDetailsRepository.GetAllListAsync(e => e.BankAccount.Id == input.Id);
        input.BankAccounts = collection;
        return input;
    }

    #endregion

    #region Part 4 (d) :: Life and disability insurance

    public async Task<LifeAndDisabilityDto> GetLifeAndDisabilityAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetLifeAndDisabilityByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<LifeAndDisabilityDto> CreateLifeAndDisabilityAsync(LifeAndDisabilityAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<LifeAndDisabilityDetails>();
        foreach (var item in input.LifeAndDisabilitiesList)
        {
            collection.Add(new LifeAndDisabilityDetails
            {
                Beneficiary = item.Beneficiary,
                Company = item.Company,
                Owner = item.Owner,
                Type = item.Type,
                FaceAmount = item.FaceAmount,
                PolicyNumber = item.PolicyNumber,
                CashSurrenderValueOnMarriageDate = item.CashSurrenderValueOnMarriageDate,
                CashSurrenderValueOnValuationDate = item.CashSurrenderValueOnValuationDate,
                CashSurrenderValueToday = item.CashSurrenderValueToday
            });
        }

        var newEntity =
            new LifeAndDisability { UserId = AbpSession.UserId.Value, LifeAndDisabilitiesList = collection };
        var result = await _lifeAndDisabilityRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LifeAndDisabilityDto>(result);
    }
    
    public async Task<LifeAndDisabilityDto> UpdateLifeAndDisabilityAsync(LifeAndDisabilityAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _lifeAndDisabilityRepository.GetAllIncluding(x => x.LifeAndDisabilitiesList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.LifeAndDisabilitiesList.Count > 0)
        {
            var deleteTasks = newEntity.LifeAndDisabilitiesList.Select(item => _lifeAndDisabilityDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<LifeAndDisabilityDetails>();
        foreach (var item in input.LifeAndDisabilitiesList)
        {
            var newcollection = new LifeAndDisabilityDetails
            {
                Beneficiary = item.Beneficiary,
                Company = item.Company,
                Owner = item.Owner,
                Type = item.Type,
                FaceAmount = item.FaceAmount,
                PolicyNumber = item.PolicyNumber,
                CashSurrenderValueOnMarriageDate = item.CashSurrenderValueOnMarriageDate,
                CashSurrenderValueOnValuationDate = item.CashSurrenderValueOnValuationDate,
                CashSurrenderValueToday = item.CashSurrenderValueToday
            };
            newcollection = await _lifeAndDisabilityDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.LifeAndDisabilitiesList = collection;
        var result = await _lifeAndDisabilityRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<LifeAndDisabilityDto>(result);
    }

    public async Task<LifeAndDisabilityDto> GetLifeAndDisabilityByUserIdAsync(long userId)
    {
        var result = await _lifeAndDisabilityRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<LifeAndDisabilityDto>(await FillLifeAndDisabilityInformation(result));
    }

    private async Task<LifeAndDisability> FillLifeAndDisabilityInformation(LifeAndDisability input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _lifeAndDisabilityDetailsRepository.GetAllListAsync(
            e => e.LifeAndDisability.Id == input.Id
        );
        input.LifeAndDisabilitiesList = collection;
        return input;
    }

    #endregion

    #region Part 4 (e) :: Business interests

    public async Task<BusinessDto> GetBusinessAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetBusinessByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<BusinessDto> CreateBusinessAsync(BusinessAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<BusinessDetails>();
        foreach (var item in input.BusinessList)
        {
            collection.Add(new BusinessDetails
            {
                Interest = item.Interest,
                CompanyName = item.CompanyName,
                EstimatedMarketValueOnMarriageDate = item.EstimatedMarketValueOnMarriageDate,
                EstimatedMarketValueOnValuationDate = item.EstimatedMarketValueOnValuationDate,
                EstimatedMarketValueToday = item.EstimatedMarketValueToday
            });
        }

        var newEntity =
            new Models.Financial.Assets.Business { UserId = AbpSession.UserId.Value, BusinessList = collection };
        var result = await _businessRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<BusinessDto>(result);
    }
    
    public async Task<BusinessDto> UpdateBusinessAsync(BusinessAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _businessRepository.GetAllIncluding(x => x.BusinessList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.BusinessList.Count > 0)
        {
            var deleteTasks = newEntity.BusinessList.Select(item => _businessDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<BusinessDetails>();
        foreach (var item in input.BusinessList)
        {
            var newcollection = new BusinessDetails
            {
                Interest = item.Interest,
                CompanyName = item.CompanyName,
                EstimatedMarketValueOnMarriageDate = item.EstimatedMarketValueOnMarriageDate,
                EstimatedMarketValueOnValuationDate = item.EstimatedMarketValueOnValuationDate,
                EstimatedMarketValueToday = item.EstimatedMarketValueToday
            };

            newcollection = await _businessDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.BusinessList = collection;
        var result = await _businessRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<BusinessDto>(result);
    }

    public async Task<BusinessDto> GetBusinessByUserIdAsync(long userId)
    {
        var result = await _businessRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<BusinessDto>(await FillBusinessInformation(result));
    }

    private async Task<Models.Financial.Assets.Business> FillBusinessInformation(Models.Financial.Assets.Business input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _businessDetailsRepository.GetAllListAsync(e => e.Business.Id == input.Id);
        input.BusinessList = collection;
        return input;
    }

    #endregion

    #region Part 4 (f) :: Money owed to you

    public async Task<MoneyOwedDto> GetMoneyOwedAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetMoneyOwedByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<MoneyOwedDto> CreateMoneyOwedAsync(MoneyOwedAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<MoneyOwedDetails>();
        foreach (var item in input.MoneyOwedList)
        {
            collection.Add(new MoneyOwedDetails
            {
                Details = item.Details,
                AmountOwedOnMarriageDate = item.AmountOwedOnMarriageDate,
                AmountOwedOnValuationDate = item.AmountOwedOnValuationDate,
                AmountOwedToday = item.AmountOwedToday
            });
        }

        var newEntity = new MoneyOwed { UserId = AbpSession.UserId.Value, MoneyOwedList = collection };
        var result = await _moneyOwedRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<MoneyOwedDto>(result);
    }public async Task<MoneyOwedDto> UpdateMoneyOwedAsync(MoneyOwedAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _moneyOwedRepository.GetAllIncluding(x => x.MoneyOwedList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.MoneyOwedList.Count > 0)
        {
            var deleteTasks = newEntity.MoneyOwedList.Select(item => _moneyOwedDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<MoneyOwedDetails>();
        foreach (var item in input.MoneyOwedList)
        {
            var newcollection = new MoneyOwedDetails
            {
                Details = item.Details,
                AmountOwedOnMarriageDate = item.AmountOwedOnMarriageDate,
                AmountOwedOnValuationDate = item.AmountOwedOnValuationDate,
                AmountOwedToday = item.AmountOwedToday
            };
            newcollection = await _moneyOwedDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.MoneyOwedList = collection;
        var result = await _moneyOwedRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<MoneyOwedDto>(result);
    }

    public async Task<MoneyOwedDto> GetMoneyOwedByUserIdAsync(long userId)
    {
        var result = await _moneyOwedRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<MoneyOwedDto>(await FillMoneyOwedInformation(result));
    }

    private async Task<MoneyOwed> FillMoneyOwedInformation(MoneyOwed input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _moneyOwedDetailsRepository.GetAllListAsync(e => e.MoneyOwed.Id == input.Id);
        input.MoneyOwedList = collection;
        return input;
    }

    #endregion

    #region Part 4 (g) :: Other properties

    public async Task<OtherPropertyDto> GetOtherPropertyAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetOtherPropertyByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<OtherPropertyDto> CreateOtherPropertyAsync(OtherPropertyAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var collection = new List<OtherPropertyDetails>();
        foreach (var item in input.OtherPropertiesList)
        {
            collection.Add(new OtherPropertyDetails
            {
                Category = item.Category,
                Details = item.Details,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            });
        }

        var newEntity = new OtherProperty { UserId = AbpSession.UserId.Value, OtherPropertiesList = collection };
        var result = await _otherPropertyRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<OtherPropertyDto>(result);
    }
    
    public async Task<OtherPropertyDto> UpdateOtherPropertyAsync(OtherPropertyAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _otherPropertyRepository.GetAllIncluding(x => x.OtherPropertiesList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.OtherPropertiesList.Count > 0)
        {
            var deleteTasks = newEntity.OtherPropertiesList.Select(item => _otherPropertyDetailsRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var collection = new List<OtherPropertyDetails>();
        foreach (var item in input.OtherPropertiesList)
        {
            var newcollection = new OtherPropertyDetails
            {
                Category = item.Category,
                Details = item.Details,
                EstimatedValueOnMarriageDate = item.EstimatedValueOnMarriageDate,
                EstimatedValueOnValuationDate = item.EstimatedValueOnValuationDate,
                EstimatedValueToday = item.EstimatedValueToday
            };
            newcollection = await _otherPropertyDetailsRepository.InsertAsync(newcollection);
            await CurrentUnitOfWork.SaveChangesAsync();
            collection.Add(newcollection);
        }

        newEntity.OtherPropertiesList = collection;
        var result = await _otherPropertyRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();
        return ObjectMapper.Map<OtherPropertyDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<OtherPropertyDto> GetOtherPropertyByUserIdAsync(long userId)
    {
        var result = await _otherPropertyRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<OtherPropertyDto>(await FillOtherPropertyInformation(result));
    }

    private async Task<OtherProperty> FillOtherPropertyInformation(OtherProperty input)
    {
        if (input == null)
        {
            return null;
        }
        var collection = await _otherPropertyDetailsRepository.GetAllListAsync(e => e.OtherProperty.Id == input.Id);
        input.OtherPropertiesList = collection;
        return input;
    }
      
    #endregion

    #region Delete Endpoints

    [UnitOfWork]
    public async Task<bool> DeleteAssetsInOutOntarioByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _assetsInOutOntarioRepository.FirstOrDefaultAsync(x => x.Userid == userId);
                if (model == null)
                {
                    return false;
                }
                await _assetsInOutOntarioRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteLandsByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _landRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _landRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteHouseholdsAndVehiclesByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _householdAndVehiclesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _householdAndVehiclesRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteJewelryAndEquiptmentByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _jewelryAndEquipmentRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _jewelryAndEquipmentRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteSpecialItemByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _specialItemRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _specialItemRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteVehicleByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _vehiclesRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _vehiclesRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteBankAccountByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _bankAccountRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _bankAccountRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteLifeAndDisabilityByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _lifeAndDisabilityRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _lifeAndDisabilityRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteBusinessByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _businessRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _businessRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteMoneyOwedByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _moneyOwedRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _moneyOwedRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteOtherPropertyByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _otherPropertyRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }
                await _otherPropertyRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }
    #endregion
}
