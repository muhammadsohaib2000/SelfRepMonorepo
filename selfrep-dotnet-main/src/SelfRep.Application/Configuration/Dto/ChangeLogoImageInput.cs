using System.ComponentModel.DataAnnotations;

namespace SelfRep.Configuration.Dto
{
    public class ChangeLogoImageInput
    {
        [Required]
        public bool Allowed { get; set; }
    }
}

