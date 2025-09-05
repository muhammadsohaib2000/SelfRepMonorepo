using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using JetBrains.Annotations;
using SelfRep.Models.Judicial;

namespace SelfRep.Business.Judicial.Dto;

[AutoMapFrom(typeof(Courts))]
[AutoMapTo(typeof(Courts))]
public class CourtsDto : EntityDto<long>
{
    public string Name { get; set; }
    public string State { get; set; }
    public string? Address { get; set; }
    public long UserId { get; set; }
    public string? Phone { get; set; }
    public string? Fax { get; set; }   
    public string? Email { get; set; }
    public string? Country { get; set; }
}
