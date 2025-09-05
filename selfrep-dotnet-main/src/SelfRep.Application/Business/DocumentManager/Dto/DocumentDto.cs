using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models;

namespace SelfRep.Business.DocumentManager.Dto
{
    [AutoMapFrom(typeof(Documents))]
    [AutoMapTo(typeof(Documents))]
    public class DocumentDto : EntityDto<long>
    {
        public string Name { get; set; }

        public DateTime Released { get; set; }

        public string DocumentCode { get; set; }

        public string Country { get; set; }

        public string Region { get; set; }

        public string FileName { get; set; }

        public byte[] FileContent { get; set; }

        public bool Active { get; set; } = true;

        public string Tags { get; set; }
    }
}
