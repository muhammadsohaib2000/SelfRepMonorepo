using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using DocumentFormat.OpenXml.Office2013.Drawing.Chart;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public class AddressInformationAppService : SelfRepAppServiceBase, IAddressInformationAppService
{
    private readonly IRepository<AddressInformation, long> _repository;

    public AddressInformationAppService(IRepository<AddressInformation, long> repository)
    {
        _repository = repository;
    }

    public async Task<AddressInformationDto> GetAsync()
    {
        if (!this.AbpSession.UserId.HasValue)
        {
            return null;
        }

        return ObjectMapper.Map<AddressInformationDto>(await GetByUserIdAsync(this.AbpSession.UserId.Value));
    }

    [UnitOfWork]
    public async Task<AddressInformationDto> GetByUserIdAsync(long userId)
    {
        var result = await _repository.FirstOrDefaultAsync(ai => ai.UserId == userId);
        return result != null ? ObjectMapper.Map<AddressInformationDto>(result) : null;
    }

    [UnitOfWork]
    public async Task<AddressInformationDto> GetByIdAsync(long id)
    {
        var result = await _repository.GetAsync(id);
        return result != null ? ObjectMapper.Map<AddressInformationDto>(result) : null;
    }

    [UnitOfWork]
    public async Task<AddressInformationDto> CreateAsync(AddressInformationDto addressInformation)
    {
        // Transform input into Entity type
        var input = new AddressInformation
        {
            CurrentAddress = addressInformation.CurrentAddress,
            CurrentZipCode = addressInformation.CurrentZipCode,
            TimeLivingInCurrentAddress = addressInformation.TimeLivingInCurrentAddress,
            PreviousAddress = addressInformation.PreviousAddress,
            PreviousZipCode = addressInformation.PreviousZipCode,
            PhoneNumber = addressInformation.PhoneNumber,
            CellPhoneNumber = addressInformation.CellPhoneNumber,
            EmailAddress = addressInformation.EmailAddress,
            UserId = addressInformation.UserId,
        };

        // Insert information into db and save changes
        var result = await _repository.InsertAsync(input);
        await CurrentUnitOfWork.SaveChangesAsync();
        
        // Return the new Entity Dto
        return ObjectMapper.Map<AddressInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<AddressInformationDto> UpdateAsync(AddressInformationDto addressInformation)
    {
        // Check if previous address already exists
        var checkForPrevious = await _repository.FirstOrDefaultAsync(addressInformation.Id);
        if (checkForPrevious == null)
        {
            return null;
        }

        // Transform input into Entity type
        checkForPrevious.CurrentAddress = addressInformation.CurrentAddress;
        checkForPrevious.CurrentZipCode = addressInformation.CurrentZipCode;
        checkForPrevious.TimeLivingInCurrentAddress = addressInformation.TimeLivingInCurrentAddress;
        checkForPrevious.PreviousAddress = addressInformation.PreviousAddress;
        checkForPrevious.PreviousZipCode = addressInformation.PreviousZipCode;
        checkForPrevious.PhoneNumber = addressInformation.PhoneNumber;
        checkForPrevious.CellPhoneNumber = addressInformation.CellPhoneNumber;
        checkForPrevious.EmailAddress = addressInformation.EmailAddress;
        checkForPrevious.UserId = addressInformation.UserId;

        // Insert information into db and save changes
        var result = await _repository.UpdateAsync(checkForPrevious);
        await CurrentUnitOfWork.SaveChangesAsync();

        // Return the new Entity Dto
        return ObjectMapper.Map<AddressInformationDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> DeleteByUserId(long userId)
    {
        // TODO: Implement this!
        try
        {
            var model = await _repository.FirstOrDefaultAsync(x => x.UserId == userId);
            if (model != null)
            {
                await _repository.DeleteAsync(model);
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
