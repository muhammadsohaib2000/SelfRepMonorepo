using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Net.Mime;
using System.Text;
using System.Threading.Tasks;
using Abp.BackgroundJobs;
using Abp.Dependency;
using DocumentFormat.OpenXml.Wordprocessing;
using Microsoft.Extensions.Options;
using SelfRep.Configuration;
using SelfRep.Models.Message;
namespace SelfRep.Helpers
{
    public class SendAppMailMessageJob : AsyncBackgroundJob<EmailModel>, ITransientDependency
    {
        private readonly SmtpClient _smtpClient;
        private readonly MailConfiguration _mailConfiguration;
        public SendAppMailMessageJob(IOptions<MailConfiguration> mailConfiguration)
        {
            _mailConfiguration = mailConfiguration.Value;
            _smtpClient = new SmtpClient(_mailConfiguration.Host, _mailConfiguration.Port)
            {
                EnableSsl = _mailConfiguration.SSL,
                Credentials = new NetworkCredential(_mailConfiguration.Username, _mailConfiguration.Password)
            };
        }
        public override async Task ExecuteAsync(EmailModel emailModel)
        {
            var memoryStreams = new List<MemoryStream>();
            var mailMessage = new MailMessage
            {
                Subject = string.Format(!string.IsNullOrEmpty(emailModel.Subject) ? emailModel.Subject : emailModel.EmailTitle, _mailConfiguration.SenderName),
                IsBodyHtml = true
            };
            //
            // from
            //
            mailMessage.From = new MailAddress(_mailConfiguration.EmailFrom, _mailConfiguration.SenderName);
            //
            // to
            //
            mailMessage.To.Add(new MailAddress(emailModel.ToAddress, emailModel.ToDisplayName));
            //
            // attachments
            //
            if (emailModel.Attachments != null) {
                foreach (var attachment in emailModel.Attachments)
                {
                    if (!string.IsNullOrEmpty(attachment.Path))
                    {
                        mailMessage.Attachments.Add(new Attachment(attachment.Path));
                    }
                    else
                    {
                        byte[] fileBytes = Convert.FromBase64String(attachment.Base64Content);
                        var memoryStream = new MemoryStream(fileBytes);
                        memoryStreams.Add(memoryStream);
                        mailMessage.Attachments.Add(new Attachment(memoryStream, attachment.FileName, attachment.MediaType));
                    }
                }
            }            
            //
            // embedded image
            //
            var img = await GetLinkedResource_ImagePngBase64(emailModel.AppLogo, "EmbeddedImageContent_1");
            //
            // alternate view (actual content)
            //
            var alternateView = AlternateView.CreateAlternateViewFromString(emailModel.Html, Encoding.UTF8, MediaTypeNames.Text.Html);
            alternateView.LinkedResources.Add(img);
            mailMessage.AlternateViews.Add(alternateView);
            //
            // Smtp client
            //
            await _smtpClient.SendMailAsync(mailMessage);
            mailMessage.Dispose();
            if (memoryStreams.Count > 0)
            {
                foreach (var memoryStream in memoryStreams)
                {
                    memoryStream.Dispose();
                }
            }
        }
        private async Task<LinkedResource> GetLinkedResource_ImagePngBase64(string imageData, string contentId)
        {
            return await Task.Run(() =>
            {
                LinkedResource img;
                try
                {
                    byte[] bitmapData = Convert.FromBase64String(FixBase64ForImage(imageData));
                    var streamBitmap = new MemoryStream(bitmapData);
                    string mediaType = "image/png";
                    img = new LinkedResource(streamBitmap, mediaType)
                    {
                        ContentId = contentId
                    };
                    img.ContentType.MediaType = mediaType;
                    img.TransferEncoding = TransferEncoding.Base64;
                    img.ContentType.Name = img.ContentId;
                    img.ContentLink = new Uri("cid:" + img.ContentId);
                }
                catch (Exception ex)
                {
                    img = null;
                    Abp.Logging.LogHelper.LogException(ex);
                }
                return img;
            });
        }
        private static string FixBase64ForImage(string Image)
        {
            var sb = new StringBuilder(Image, Image.Length);
            sb.Replace("data:image/png;base64,", string.Empty);
            sb.Replace("\r", string.Empty);
            sb.Replace("\n", string.Empty);
            sb.Replace(" ", string.Empty);
            return sb.ToString();
        }
    }
}

