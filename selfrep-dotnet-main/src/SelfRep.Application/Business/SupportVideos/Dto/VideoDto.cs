using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.SupportVideo;

namespace SelfRep.Business.SupportVideos.Dto;

[AutoMapFrom(typeof(SupportVideo))]
[AutoMapTo(typeof(SupportVideo))]
public class VideoDto : EntityDto<long>
{
    public string Name { get; set; }
    public string Description { get; set; }
    public string Url { get; set; }
    public DateTime UploadedDate { get; set; }
    public bool LandingPageVideo { get; set; }
}
