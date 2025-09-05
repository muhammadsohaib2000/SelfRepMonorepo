using System.ComponentModel.DataAnnotations;

namespace SelfRep.Configuration.Dto
{
    public class TwoFactorStatusInput
    {
        [Required]
        public bool Active { get; set; }
    }
}

