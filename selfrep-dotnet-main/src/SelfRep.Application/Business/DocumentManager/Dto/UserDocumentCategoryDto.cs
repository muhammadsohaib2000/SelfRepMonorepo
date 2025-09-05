using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models;

namespace SelfRep.Business.DocumentManager.Dto;

[AutoMap(typeof(UserDocumentCategory))]
public class UserDocumentCategoryDto : EntityDto<long>
{
    public string Name { get; set; }
}
