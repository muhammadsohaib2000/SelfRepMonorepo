using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;

namespace SelfRep.Business.Questions.Dto;

[AutoMapFrom(typeof(Models.Questions.GeneralInformation))]
[AutoMapTo(typeof(Models.Questions.GeneralInformation))]
public class GeneralInformationDto : EntityDto<long>
{
    public string FirstName { get; set; }
    public string MiddleName { get; set; }
    public string LastName { get; set; }
    public string CountryOfResidence { get; set; }
    public string ProvinceOrStateOfResidence { get; set; }
    public string PlaceOfBirth { get; set; }
    public string CourtAddress { get; set; }
    public string CourtName { get; set; }
    public long LegalProcess { get; set; }
    public DateTime DateOfBirth { get; set; }
    public long UserId { get; set; }
    public long? CourtId { get; set; }
    public string? CourtProblem { get; set; }
    public bool? IsMarried { get; set; }
    public string? Gender { get; set; }
    public string? AppearAs { get; set; }
}
