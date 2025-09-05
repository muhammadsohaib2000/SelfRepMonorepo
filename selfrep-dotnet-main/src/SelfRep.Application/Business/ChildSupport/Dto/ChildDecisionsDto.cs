using Abp.AutoMapper;
using Abp.Domain.Entities;
using SelfRep.Models.ChildSupport;

namespace SelfRep.Business.ChildSupport.Dto
{
    [AutoMapTo(typeof(ChildDecisions))]
    [AutoMapFrom(typeof(ChildDecisions))]
    public class ChildDecisionsDto : Entity<long>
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
