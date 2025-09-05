using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Services;

public interface IAddressInformationAppService
{
    public Task<AddressInformationDto> GetByUserIdAsync(long userId);
    public Task<AddressInformationDto> GetByIdAsync(long id);
    public Task<AddressInformationDto> CreateAsync(AddressInformationDto addressInformation);
    public Task<AddressInformationDto> UpdateAsync(AddressInformationDto addressInformation);
    public Task<bool> DeleteByUserId(long userId);

    public Task<AddressInformationDto> GetAsync();
}
