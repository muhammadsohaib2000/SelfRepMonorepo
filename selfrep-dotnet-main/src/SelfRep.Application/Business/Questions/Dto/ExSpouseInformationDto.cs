using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using JetBrains.Annotations;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMapTo(typeof(ExSpouseInformation))]
[AutoMapFrom(typeof(ExSpouseInformation))]
public class ExSpouseInformationDto: EntityDto<long>
{
    public bool Married { get; set; }
    public DateTime StartedLivingTogether { get; set; }
    public DateTime DateOfMarriage { get; set; }
    public string MarriageCityOrTown { get; set; }
    public DateTime SeparationDate { get; set; }
    public string BirthName { get; set; }
    public string PriorName { get; set; }
    public bool HaveChild { get; set; }
    public long UserId { get; set; }
    public string Address { get; set; }
    public bool NeverLivedTogether { get; set; } = false;
    public bool StillLivingTogether { get; set; } = false;
}
