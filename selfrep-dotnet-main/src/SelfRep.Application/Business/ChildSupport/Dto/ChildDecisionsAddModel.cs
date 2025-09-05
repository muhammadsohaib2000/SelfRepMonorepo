using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Models.ChildSupport;

namespace SelfRep.Business.ChildSupport.Dto
{
    public class ChildDecisionsAddModel
    {
        public DecisionType PlaceOfResidence { get; set; }
        public DecisionType Education { get; set; }
        public DecisionType Extracurricular { get; set; }
        public DecisionType Cultural { get; set; }
        public DecisionType Spiritual { get; set; }
        public DecisionType Associated { get; set; }
        public DecisionType ShouldWork { get; set; }
        public DecisionType HealthRelated { get; set; }
        public DecisionType Consent { get; set; }
        public DecisionType AnswerToNotice { get; set; }
        public DecisionType LegalProceeding { get; set; }
        public DecisionType TemporaryPerson { get; set; }
        public DecisionType ReceiveAnyService { get; set; }
        public DecisionType Other { get; set; }
        public string? OtherDetails { get; set; }
    }
}
