using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.SupportVideo;

[Table("SupportVideo")]
public class SupportVideo : Entity<long>
{
    public string Name { get; set; }
    public string Description { get; set; }
    public string Url { get; set; }
    public DateTime UploadedDate { get; set; }
    public bool LandingPageVideo { get; set; }
}
