using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Questions;

namespace SelfRep.Business.Questions.Dto;

[AutoMapTo(typeof(ChildrenInformation))]
[AutoMapFrom(typeof(ChildrenInformation))]
public class ChildrenInformationDto : EntityDto<long>
{
    public string FullName { get; set; }
    public string FirstName { get; set; }
    public string MiddleName { get; set; }
    public string LastName { get; set; }
    public DateTime DateOfBirth { get; set; }
    public string Age { get; set; }
    public string Grade { get; set; }
    public string School { get; set; }
    public string? LiveWithParent { get; set; }
    public string Residence { get; set; }
    public long UserId { get; set; }
    public bool IsEmployed { get; set; }
    public double Income { get; set; }
}
