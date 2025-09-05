using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.ClaimDivorce;

namespace SelfRep.Business.ClaimDivorce.Dto
{
    [AutoMapTo(typeof(OtherClaims))]
    [AutoMapFrom(typeof(OtherClaims))]
    public class OtherClaimsDto : EntityDto<long>
    {
        public long UserId { get; set; }
        public bool DivorceJudgment { get; set; } = false;
        public bool ParentingArrangement { get; set; } = false;
        public bool ChildSupport { get; set; } = false;
        public bool RetroactiveChildSupport { get; set; } = false;
        public bool SupportDefendant { get; set; } = false;
        public bool SupportPlaintiff { get; set; } = false;
        public bool RetroactiveSpouseSupport { get; set; } = false;
        public bool RestrainingOrder { get; set; } = false;
        public bool OtherRelief { get; set; } = false;
        public string? OtherReliefDetails { get; set; }
        public bool Cost { get; set; } = false;
    }
}
