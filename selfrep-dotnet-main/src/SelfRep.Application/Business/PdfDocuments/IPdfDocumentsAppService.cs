using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace SelfRep.Business.PdfDocuments
{
    public interface IPdfDocumentsAppService : IApplicationService
    {
        Task<string> GetPdfDocument(string fileName);
    }
}
