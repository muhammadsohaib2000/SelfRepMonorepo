using System.ComponentModel.DataAnnotations;

namespace SelfRep.Configuration.Dto
{
    public class ChangeShowTentantInput
    {
        [Required]
        public bool Show { get; set; }
    }
}

