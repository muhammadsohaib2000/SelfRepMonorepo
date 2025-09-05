using System;
using Abp.AutoMapper;
using SelfRep.Models;

namespace SelfRep.Business.DocumentManager.Dto
{
    [AutoMapFrom(typeof(DocumentTags))]
    [AutoMapTo(typeof(DocumentTags))]
    public class DocumentTagsDto
    {
        public string Value { get; set; }
        public string Description { get; set; }
    }
}
