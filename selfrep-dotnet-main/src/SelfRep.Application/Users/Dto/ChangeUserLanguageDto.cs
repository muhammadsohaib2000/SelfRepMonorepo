using System.ComponentModel.DataAnnotations;

namespace SelfRep.Users.Dto
{
    public class ChangeUserLanguageDto
    {
        [Required]
        public string LanguageName { get; set; }
    }
}
