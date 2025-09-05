using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SelfRep.Business.PdfDocuments.Dto
{
    public class HtmlFromDocumentDto
    {
        public string FileName { get; set; }
        public byte[] DocumentContent { get; set; }
    }
}
