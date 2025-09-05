using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using SelfRep.Business.Financial.Income.Dto;
using SelfRep.Models.Financial.Income;

namespace SelfRep.Business.Financial.Income;

public class IncomeAppService : SelfRepAppServiceBase, IIncomeAppService
{
    private readonly IRepository<IncomeInformation, long> _incomeInformationRepository;
    private readonly IRepository<IncomeSource, long> _incomeSourceRepository;
    private readonly IRepository<OtherBenefit, long> _otherBenefitRepository;
    private readonly IRepository<Last3Incomes, long> _last3IncomesRepository;

    public IncomeAppService(IRepository<IncomeInformation, long> incomeInformationRepository, IRepository<IncomeSource, long> incomeSourceRepository, 
        IRepository<OtherBenefit, long> otherBenefitRepository, IRepository<Last3Incomes, long> last3IncomesRepository
    )
    {
        _incomeInformationRepository = incomeInformationRepository;
        _incomeSourceRepository = incomeSourceRepository;
        _otherBenefitRepository = otherBenefitRepository;
        _last3IncomesRepository = last3IncomesRepository;
    }

    public async Task<IncomeInformationDto> GetAsync()
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        return await GetByUserIdAsync(AbpSession.UserId.Value);
    }

    public async Task<IncomeInformationDto> CreateAsync(IncomeInformationAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var incomeSourceList = new List<IncomeSource>();
        var otherBenefitList = new List<OtherBenefit>();
        var last3IncomesList = new List<Last3Incomes>();

        foreach (var item in input.IncomeSources)
        {
            incomeSourceList.Add(new IncomeSource { Source = item.Source, Amount = item.Amount });
        }

        foreach (var item in input.OtherBenefits)
        {
            otherBenefitList.Add(new OtherBenefit
            {
                Item = item.Item, Details = item.Details, YearlyMarketValue = item.YearlyMarketValue
            });
        }

        foreach (var item in input.Last3IncomesList)
        {
            last3IncomesList.Add(new Last3Incomes
            {
                Years = item.Years, 
                Amount = item.Amount
            });
        }

        var newEntity = new IncomeInformation
        {
            EmploymentStatus = input.EmploymentStatus,
            EmployerName = input.EmployerName,
            EmployerAddress = input.EmployerAddress,
            CompanyName = input.CompanyName,
            CompanyAddress = input.CompanyAddress,
            NotEmployedSince = input.NotEmployedSince,
            GrossIncome = input.GrossIncome,
            ImIndian = input.ImIndian,
            IncomeSources = incomeSourceList,
            OtherBenefits = otherBenefitList,            
            Last3IncomesList = last3IncomesList,
            // INSERT OTHER FIELDS IF ANY
            UserId = AbpSession.UserId.Value
        };

        var result = await _incomeInformationRepository.InsertAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<IncomeInformationDto>(result);
    }
    
    public async Task<IncomeInformationDto> UpdateAsync(IncomeInformationAddModel input)
    {
        if (!AbpSession.UserId.HasValue)
        {
            return null;
        }

        var newEntity = _incomeInformationRepository.GetAllIncluding(x => x.IncomeSources, y => y.OtherBenefits, z => z.Last3IncomesList).ToList().Where(x => x.UserId == AbpSession.UserId.Value).FirstOrDefault();

        if (newEntity == null)
        {
            return null;
        }

        if (newEntity.IncomeSources.Count > 0)
        {
            var deleteTasks = newEntity.IncomeSources.Select(item => _incomeSourceRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        if (newEntity.OtherBenefits.Count > 0)
        {
            var deleteTasks = newEntity.OtherBenefits.Select(item => _otherBenefitRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        if (newEntity.Last3IncomesList.Count > 0)
        {
            var deleteTasks = newEntity.Last3IncomesList.Select(item => _last3IncomesRepository.DeleteAsync(item.Id));
            await Task.WhenAll(deleteTasks);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        var incomeSourceList = new List<IncomeSource>();
        var otherBenefitList = new List<OtherBenefit>();
        var last3IncomesList = new List<Last3Incomes>();

        foreach (var item in input.IncomeSources)
        {
            var newItem = new IncomeSource { Source = item.Source, Amount = item.Amount };
            newItem = await _incomeSourceRepository.InsertAsync(newItem);
            await CurrentUnitOfWork.SaveChangesAsync();
            incomeSourceList.Add(newItem);

        }

        foreach (var item in input.OtherBenefits)
        {
            var newItem = new OtherBenefit
            {
                Item = item.Item,
                Details = item.Details,
                YearlyMarketValue = item.YearlyMarketValue
            };

            newItem = await _otherBenefitRepository.InsertAsync(newItem);
            await CurrentUnitOfWork.SaveChangesAsync();
            otherBenefitList.Add(newItem);
        }

        foreach (var item in input.Last3IncomesList)
        {
            var newItem = new Last3Incomes
            {
                Years = item.Years,
                Amount = item.Amount
            };
            newItem = await _last3IncomesRepository.InsertAsync(newItem);
            await CurrentUnitOfWork.SaveChangesAsync();
            last3IncomesList.Add(newItem);
        }

        newEntity.EmploymentStatus = input.EmploymentStatus;
        newEntity.EmployerName = input.EmployerName;
        newEntity.EmployerAddress = input.EmployerAddress;
        newEntity.CompanyName = input.CompanyName;
        newEntity.CompanyAddress = input.CompanyAddress;
        newEntity.NotEmployedSince = input.NotEmployedSince;
        newEntity.GrossIncome = input.GrossIncome;
        newEntity.ImIndian = input.ImIndian;
        newEntity.IncomeSources = incomeSourceList;
        newEntity.OtherBenefits = otherBenefitList;           ;
        newEntity.Last3IncomesList = last3IncomesList;
        newEntity.UserId = AbpSession.UserId.Value;

        var result = await _incomeInformationRepository.UpdateAsync(newEntity);
        await CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<IncomeInformationDto>(result);
    }

    public async Task<IncomeInformationDto> GetByUserIdAsync(long userId)
    {
        var result = await _incomeInformationRepository.FirstOrDefaultAsync(e => e.UserId == userId);
        return ObjectMapper.Map<IncomeInformationDto>(await FillData(result));

       /* result = (await FillData(result));

        var dataResult = new IncomeInformationDto() {
            CompanyAddress = result.CompanyAddress,
            CompanyName= result.CompanyName,
            EmployerAddress = result.EmployerAddress,
            EmployerName = result.EmployerName,
            EmploymentStatus = result.EmploymentStatus,
            GrossIncome= result.GrossIncome,
            ImIndian= result.ImIndian,
            IncomeSources = (ICollection<IncomeSourceDto>) result.IncomeSources,
            Last3Incomes = (ICollection<Last3IncomesDto>) result.Last3IncomesList,
            NotEmployedSince= result.NotEmployedSince,
            OtherBenefits = (ICollection<OtherBenefitDto>) result.OtherBenefits,
            UserId= userId,
            Id= result.Id
        };

       //this.ObjectMapper.Map(result, dataResult);*/

       // return dataResult;        
    }

    private async Task<IncomeInformation> FillData(IncomeInformation input)
    {
        if (input == null)
        {
            return null;
        }

        var incomeSourceList = await _incomeSourceRepository.GetAllListAsync(e => e.IncomeInformation.Id == input.Id);
        var otherBenefitList = await _otherBenefitRepository.GetAllListAsync(e => e.IncomeInformation.Id == input.Id);
        var last3IncomesList = await _last3IncomesRepository.GetAllListAsync(e => e.IncomeInformation.Id == input.Id);

        input.IncomeSources = incomeSourceList;
        input.OtherBenefits = otherBenefitList;
        input.Last3IncomesList = last3IncomesList;
        return input;
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _incomeInformationRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null)
                {
                    return false;
                }

                var incomeSources = _incomeSourceRepository.GetAllListAsync(x => x.IncomeInformation.Id == model.Id);
                foreach (var source in incomeSources.Result)
                {
                    await _incomeSourceRepository.DeleteAsync(source);
                }

                var last3Incomes = _last3IncomesRepository.GetAllListAsync(x => x.IncomeInformation.Id == model.Id);
                foreach (var last3 in last3Incomes.Result)
                {
                    await _last3IncomesRepository.DeleteAsync(last3);
                }

                var otherIncomes = _otherBenefitRepository.GetAllListAsync(x => x.IncomeInformation.Id == model.Id);
                foreach (var other in otherIncomes.Result)
                {
                    await _otherBenefitRepository.DeleteAsync(other);
                }

                await _incomeInformationRepository.DeleteAsync(model);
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
