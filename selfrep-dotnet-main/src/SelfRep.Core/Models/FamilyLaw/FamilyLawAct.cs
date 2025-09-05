using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.FamilyLaw
{
    public class FamilyLawAct : Entity<long>
    {
        public long UserId { get; set; }
        public bool AgreeWithList { get; set; } = false;
        public string? AgreeList { get; set; }
        public bool DisagreeWithList { get; set; } = false;
        public string? DisagreeList { get; set; }
        public string? SummarizeAgreeOrDisagree { get; set; }
        public string? EvidencesReponse { get; set; }
        public string? SummarizeAsking { get; set; }
        public string? AdditionalEvidences { get; set; }
    }
}
