using System.IO;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using iText.Kernel.Pdf;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using SelfRep.Business.PdfDocuments.Dto;
using System.Linq;
using System.Xml.Linq;
using DocumentFormat.OpenXml.Packaging;
using OpenXmlPowerTools;
using SkiaSharp;
using iText.Html2pdf;
using Castle.Core.Configuration;

namespace SelfRep.Business.PdfDocuments
{
    public class PdfDocumentsAppService : ApplicationService, IPdfDocumentsAppService
    {
        private readonly IWebHostEnvironment _environment;       

        public PdfDocumentsAppService(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        private async Task<byte[]> GetPdfDocumentFromHtml(PdfDocumentsFromHtmlDto input)
        {
            var path = _environment.WebRootPath;
            var FilesFolder = "Files";
            
            string FilePath = Path.Combine(path, FilesFolder);
            string DocumentFilePath = FilePath + Path.DirectorySeparatorChar + Path.GetFileName(input.FileName);
            
            //Find relative Path
            string ToFind = Path.GetFileName(input.FileName).Replace(".docx.pdf", "") + "_files";
            //Replace for remote Path
            string ToReplace = input.FileName.Replace(".docx.pdf", "") + "_files";
            //Replace the occurrence for each image
            input.HtmlContent = input.HtmlContent.Replace(ToFind, ToReplace);

            if (!Directory.Exists(FilePath))
                Directory.CreateDirectory(FilePath);

            if (File.Exists(DocumentFilePath)) 
                File.Delete(DocumentFilePath);

            FileInfo document = new FileInfo(DocumentFilePath);
            PdfWriter pdfWriter = new PdfWriter(DocumentFilePath);
            
            ConverterProperties converterProperties = new ConverterProperties();
            PdfDocument pdfDocument = new PdfDocument(pdfWriter);

            iText.Html2pdf.HtmlConverter.ConvertToPdf(input.HtmlContent, pdfDocument, converterProperties);
            byte[] documentContent = await ReadDocumentAsync(DocumentFilePath);
            //File.Delete(DocumentFilePath);
            return documentContent;
        }

        private async Task<byte[]> ReadDocumentAsync(string documentPath)
        {
            const int BUFFER_SIZE = 0x4096;
            using (var fs = new FileStream(
                documentPath, FileMode.Open, FileAccess.Read,
                FileShare.Read, BUFFER_SIZE, true))
            {
                var buff = new byte[fs.Length];
                await fs.ReadAsync(buff, 0, (int)fs.Length);
                return buff;
            }
        }

        private string GetHtmlDocumentFromDocx(string file)
        {
            var path = _environment.WebRootPath;
            var FilesFolder = "Files";
            string outputDirectory = Path.Combine(path, FilesFolder);

            file = Path.GetFileName(file);

            var fi = new FileInfo(outputDirectory + Path.DirectorySeparatorChar + file);
            byte[] byteArray = File.ReadAllBytes(fi.FullName);
            using (MemoryStream memoryStream = new MemoryStream())
            {
                memoryStream.Write(byteArray, 0, byteArray.Length);
                using (WordprocessingDocument wDoc = WordprocessingDocument.Open(memoryStream, true))
                {
                    var destFileName = new FileInfo(fi.Name.Replace(".docx", ".html"));
                    if (outputDirectory != null && outputDirectory != string.Empty)
                    {
                        DirectoryInfo di = new DirectoryInfo(outputDirectory);
                        if (!di.Exists)
                        {
                            throw new OpenXmlPowerToolsException("Output directory does not exist");
                        }
                        destFileName = new FileInfo(Path.Combine(di.FullName, destFileName.Name));
                    }
                    var imageDirectoryName = destFileName.FullName.Substring(0, destFileName.FullName.Length - 5) + "_files";
                    int imageCounter = 0;

                    var pageTitle = fi.FullName;
                    var part = wDoc.CoreFilePropertiesPart;
                    if (part != null)
                    {
                        pageTitle = (string)part.GetXDocument().Descendants(DC.title).FirstOrDefault() ?? fi.FullName;
                    }

                    // TODO: Determine max-width from size of content area.
                    WmlToHtmlConverterSettings settings = new WmlToHtmlConverterSettings()
                    {
                        AdditionalCss = "body { margin: 1cm auto; max-width: 20cm; padding: 0; }",
                        PageTitle = pageTitle,
                        FabricateCssClasses = true,
                        CssClassPrefix = "pt-",
                        RestrictToSupportedLanguages = false,
                        RestrictToSupportedNumberingFormats = false,
                        ImageHandler = imageInfo =>
                        {
                            DirectoryInfo localDirInfo = new DirectoryInfo(imageDirectoryName);
                            if (!localDirInfo.Exists)
                                localDirInfo.Create();
                            ++imageCounter;
                            string extension = imageInfo.ContentType.Split('/')[1].ToLower();

                            if (extension == "tiff")
                            {
                                extension = "gif";
                            }

                            try
                            {
                                SKBitmap bitmap = imageInfo.SKBitmap;
                                SKImage image = SKImage.FromPixels(bitmap.PeekPixels());
                                SKEncodedImageFormat sKEncodedImageFormat = GetImageFormat(extension);
                                if (sKEncodedImageFormat == SKEncodedImageFormat.Heif)
                                    return null;
                                SKData encoded = image.Encode(sKEncodedImageFormat, 100);

                                string imagePath = imageDirectoryName + "/image" +
                                                    imageCounter.ToString() + "." + extension;
                                Stream bitmapImageStream = File.Open(imagePath,
                                                              FileMode.Create,
                                                              FileAccess.Write,
                                                              FileShare.None);
                                encoded.SaveTo(bitmapImageStream);
                                bitmapImageStream.Flush();
                                bitmapImageStream.Dispose();
                            }
                            catch (System.Runtime.InteropServices.ExternalException)
                            {
                                return null;
                            }
                            string imageSource = localDirInfo.Name + "/image" +
                                imageCounter.ToString() + "." + extension;

                            XElement img = new XElement(Xhtml.img,
                                new XAttribute(NoNamespace.src, imageSource),
                                imageInfo.ImgStyleAttribute,
                                imageInfo.AltText != null ?
                                    new XAttribute(NoNamespace.alt, imageInfo.AltText) : null);
                            return img;
                        }
                    };
                    XElement htmlElement = WmlToHtmlConverter.ConvertToHtml(wDoc, settings);

                    // Produce HTML document with <!DOCTYPE html > declaration to tell the browser
                    // we are using HTML5.
                    var html = new XDocument(
                        new XDocumentType("html", null, null, null),
                        htmlElement);

                    // Note: the xhtml returned by ConvertToHtmlTransform contains objects of type
                    // XEntity.  PtOpenXmlUtil.cs define the XEntity class.  See
                    // http://blogs.msdn.com/ericwhite/archive/2010/01/21/writing-entity-references-using-linq-to-xml.aspx
                    // for detailed explanation.
                    //
                    // If you further transform the XML tree returned by ConvertToHtmlTransform, you
                    // must do it correctly, or entities will not be serialized properly.

                    var htmlString = html.ToString(SaveOptions.DisableFormatting);
                    File.WriteAllText(destFileName.FullName, htmlString, Encoding.UTF8);
                    return destFileName.FullName;
                }
            }
        }
        private SKEncodedImageFormat GetImageFormat(string extension)
        {
            if (extension == "png")
                return SKEncodedImageFormat.Png;
            else if (extension == "gif")
                return SKEncodedImageFormat.Gif;
            else if (extension == "bmp")
                return SKEncodedImageFormat.Bmp;
            else if (extension == "jpeg")
                return SKEncodedImageFormat.Jpeg;
            else
                return SKEncodedImageFormat.Heif;
        }

        public async Task<string> GetPdfDocument(string fileName)
        {
            var path = _environment.WebRootPath;
            var FilesFolder = "Files";
            string FilePath = Path.Combine(path, FilesFolder);

            string htmlFile = GetHtmlDocumentFromDocx(fileName);

            byte[] documentContent = await GetPdfDocumentFromHtml(new PdfDocumentsFromHtmlDto()
            {
                FileName = fileName + ".pdf",
                HtmlContent = File.ReadAllText(htmlFile)
            });
            File.Delete(htmlFile);
            if (Directory.Exists(FilePath + Path.DirectorySeparatorChar + fileName + "_files"))
            {
               Directory.Delete(FilePath + Path.DirectorySeparatorChar + fileName + "_files", true);
            }
            var fileToDownload = new FileContentResult(documentContent, "application/pdf");

            fileToDownload.FileDownloadName = fileName + ".pdf";

            return fileName + ".pdf";
           // return fileToDownload;
        }
    }
}
