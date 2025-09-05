using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMap(typeof(SpouseInformation))]
public class SpouseInformationDto: EntityDto<long>
{
    public bool IsCurrentSpouse { get; set; }
    public string SpouseName { get; set; }
    public DateTime BirthDate { get; set; }
    public string PlaceOfBirth { get; set; }
    public string CurrentAddress { get; set; }
    public string CountryOfResidence { get; set; }
    public string ProvinceOrStateOfResidence { get; set; }
    public int TimeLivingInAddress { get; set; }
    public string PhoneNumber { get; set; }
    public string CellPhoneNumber { get; set; }
    public string EmailAddress { get; set; }
    public bool WerePreviouslyMarried { get; set; }
    public bool WerePreviouslyDivorced { get; set; }
    public string PreviousDivorceOrderCity { get; set; }
    public bool WereYouPreviouslyMarried { get; set; }
    public bool WereYouPreviouslyDivorced { get; set; }
    public string YourPreviousDivorceOrderCity { get; set; }
    public DateTime YourDateOfDivorce { get; set; }
    public long UserId { get; set; }
    public string? Gender { get; set; }
}
