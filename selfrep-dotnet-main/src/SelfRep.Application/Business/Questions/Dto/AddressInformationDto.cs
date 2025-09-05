using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMapTo(typeof(AddressInformation))]
[AutoMapFrom(typeof(AddressInformation))]
public class AddressInformationDto : EntityDto<long>
{
    public string CurrentAddress { get; set; }
    public string CurrentZipCode { get; set; }
    public int TimeLivingInCurrentAddress { get; set; }
    public string PreviousAddress { get; set; }
    public string PreviousZipCode { get; set; }
    public string PhoneNumber { get; set; }
    public string CellPhoneNumber { get; set; }
    public string EmailAddress { get; set; }
    public long UserId { get; set; }
}
