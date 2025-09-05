using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models;

namespace SelfRep.Business.DocumentManager.Dto;

[AutoMap(typeof(UserDocument))]
public class UserDocumentDto : EntityDto<long>
{
    public long UserId { get; set; }
    public byte[] Document { get; set; }
    public string Description { get; set; }
    public string Filename { get; set; }
}
