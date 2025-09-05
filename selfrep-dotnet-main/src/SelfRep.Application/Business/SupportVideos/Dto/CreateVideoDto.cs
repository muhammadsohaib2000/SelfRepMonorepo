using System;
using Abp.AutoMapper;
using Microsoft.AspNetCore.Http;
using SelfRep.Models.SupportVideo;

namespace SelfRep.Business.SupportVideos.Dto;

[AutoMapFrom(typeof(SupportVideo))]
[AutoMapTo(typeof(SupportVideo))]
public class CreateVideoDto
{
    public string Name { get; set; }
    public string Description { get; set; }
    public string Url { get; set; }
    public bool LandingPageVideo { get; set; }
}
