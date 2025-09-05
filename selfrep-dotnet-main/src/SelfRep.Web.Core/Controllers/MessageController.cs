using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.BackgroundJobs;
using Abp.Domain.Uow;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;
using SelfRep.Configuration;
using SelfRep.Helpers;
using SelfRep.Models.Message;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Abp.Configuration;
using Microsoft.AspNetCore.Hosting;
using SelfRep.Users;
using SelfRep.Business.CouponSubscriptions;
using Stripe;
using OpenXmlPowerTools;

namespace SelfRep.Controllers
{
    [Route("api/[controller]/[action]")]
    public class MessageController : SelfRepControllerBase
    {
        private readonly ClientConfiguration _clientConfiguration;
        private readonly MailConfiguration _mailConfiguration;
        private readonly UserAppService _userService;
        private readonly RoleManager _roleManager;
        private readonly UserManager _userManager;
        //private readonly ISUEmployeeManager _employeeManager;
        private readonly IBackgroundJobManager _backgroundJobManager;
        private readonly CouponsAppService _couponAppService;
        private readonly ISettingStore _settings;
        private readonly IWebHostEnvironment _env;

        public MessageController(
            IOptions<ClientConfiguration> clientConfiguration,
            IOptions<MailConfiguration> mailConfiguration,
            UserAppService userService,
            RoleManager roleManager,
            UserManager userManager,
            //ISUEmployeeManager employeeManager,
            IBackgroundJobManager backgroundJobManager,
            CouponsAppService couponsAppService,
            ISettingStore settings,
            IWebHostEnvironment env
            )
        {
            _clientConfiguration = clientConfiguration.Value;
            _mailConfiguration = mailConfiguration.Value;
            _userService = userService;
            _roleManager = roleManager;
            _userManager = userManager;
            //_employeeManager = employeeManager;
            _backgroundJobManager = backgroundJobManager;
            _couponAppService= couponsAppService;
            _settings = settings;
            _env = env;
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendEmailNotifyBirthday(DateTime date)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = this.L("NotifyBirthday_EmailTitle");
                    var emailIntroduction = this.L("NotifyBirthday_EmailIntroText");
                    var emailButtonText = string.Empty;
                    //var birthdays = await _employeesService.GetNextBirthdays(date);
                    if (true)
                    {
                        List<string> bodyLines = new List<string>();
                        //foreach (var birthday in birthdays)
                        //{
                        //    var birthDate = birthday?.Contact.BirthDate.Value;
                        //    if (birthDate != null)
                        //    {
                        //        var yearDate = new DateTime(DateTime.Now.Year, birthDate.Value.Month, birthDate.Value.Day).ToString("dddd, MMM d");
                        //        var line = $"{birthday.Contact.FullName} - birthday: {yearDate}";
                        //        bodyLines.Add(line);
                        //    }
                        //}
                        // model
                        var emailModel = new EmailModel
                        {
                            RedirectUrl = "",
                            UserName = currentUser.UserName,
                            ServerDomain = _clientConfiguration.ClientRootAddress,
                            EmailTitle = emailTitle,
                            EmailIntroText = emailIntroduction,
                            EmailBodyLines = bodyLines.ToArray(),
                            EmailButtonText = emailButtonText
                        };
                        // query notify to
                        //var notifySettings = await SettingManager.GetSettingValueAsync(AppSettingNames.AppNotifyToBirthday);
                        //var notifyTo = await GetUsersByRoleAsync(notifySettings.Split(","));
                        // schedule send email job
                        //foreach (var to in notifyTo)
                        //{
                        //    await this.GetAppMailMessage("EmailGeneral", emailModel);
                        //    emailModel.ToAddress = to.EmailAddress;
                        //    emailModel.ToDisplayName = to.Name;
                        //    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                        //
                        //
                        //}
                        await this.GetAppMailMessage("EmailGeneral", emailModel);
                        emailModel.ToAddress = "makolola91@gmail.com";
                        emailModel.ToDisplayName = "Mako";
                        _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                    }
                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendEmailNotifyUpgrade(DateTime date)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Upgrade to the Paid Version of MySelfRep today!";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    string contactInformation = "support@myselfrep.com";
                    bodyLines.Add($"Dear valued user,");
                    bodyLines.Add($"");
                    bodyLines.Add($"We hope this email finds you well. We are writing to you today because we believe that you would greatly benefit from upgrading to the paid version of our service.");
                    bodyLines.Add($"");
                    bodyLines.Add($"As a valued user of our free service, you are already aware of the many benefits and features that we offer. However, by upgrading to our paid version, you will gain access to even more advanced features and capabilities that are designed to help you take your experience with our service to the next level.");
                    bodyLines.Add($"");
                    bodyLines.Add($"With the paid version, you will enjoy benefits such as:");
                    bodyLines.Add($"    * Storage of your personal information for future use and updates");
                    bodyLines.Add($"    * Advanced access to custom family court forms based on your personal circumstances");
                    bodyLines.Add($"    * Access to a family law professional in your jurisdiction for help when you need it");
                    bodyLines.Add($"    * And much more!");
                    bodyLines.Add($"");
                    bodyLines.Add($"We understand that making the transition from a free to a paid service can sometimes be a difficult decision. That's why we are offering a special promotion for a limited time for our valued users like you. Simply upgrade to the paid version today and receive a free 30-day trial for the ongoing subscription model.");
                    bodyLines.Add($"");
                    bodyLines.Add($"To upgrade to the paid version, simply login to your account and follow the steps to upgrade. If you have any questions or need assistance, please do not hesitate to contact us at {contactInformation}.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for choosing our service and we look forward to helping you take your experience to the next level.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // query notify to
                    var notifyTo = await _userService.GetFreeUsers();
                    //var notifyTo = await GetUsersUnsubscribedAsync();
                    // schedule send email job
                    foreach (var to in notifyTo)
                    {
                        await this.GetAppMailMessage("EmailGeneral", emailModel);
                        emailModel.ToAddress = to.EmailAddress;
                        emailModel.ToDisplayName = to.Name;
                        _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                    }



                    //await this.GetAppMailMessage("EmailGeneral", emailModel);
                    //emailModel.ToAddress = "makolola91@gmail.com";
                    //emailModel.ToDisplayName = "Mako";
                    //_backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendEmailNotifyEndOfSubscription(DateTime date)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Your subscription is about to end - Renew now to continue enjoying our services!";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    string contactInformation = "support@myselfrep.com";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    string linkToRenewalPage = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";
                    string companyName = "MySelfRep";
                    string yourName = "Vanessa L. Tynes-Jass";
                    //bodyLines.Add($"Dear {currentUser},");
                    bodyLines.Add($"");
                    bodyLines.Add($"We hope this email finds you well. We wanted to remind you that your subscription with us is about to end in just two weeks. As one of our valued customers, we would like to offer you the opportunity to renew your subscription and continue enjoying our services.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"At Myselfrep.com we strive to provide our customers with the best possible experience. We are constantly improving our services to ensure that you have access to the latest and most advanced features. Renewing your subscription will not only give you uninterrupted access to our services, but it will also help us continue to grow and innovate.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"We understand that you may have questions about the renewal process or our services. If you have any queries or concerns, please do not hesitate to contact our customer support team. Our friendly representatives are available to assist you with any questions you may have.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"To renew your subscription, simply click on the link below and follow the steps outlined on our website. It only takes a few minutes, and you will be able to enjoy uninterrupted access to our services.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"{linkToRenewalPage}");
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for choosing {companyName}. We appreciate your business and look forward to continuing to provide you with the best possible service.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"");
                    bodyLines.Add($"{yourName}");
                    bodyLines.Add($"");
                    bodyLines.Add($"{companyName}");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // query notify to
                    var notifyTo = await _userService.GetEndingSubscriptionUsers();
                    // schedule send email job
                    foreach (var to in notifyTo)
                    {
                        List<string> welcomeLine = new List<string>
                        {
                            $"Dear {to.FullName},"
                        };

                        emailModel.EmailBodyLines = welcomeLine.Concat(bodyLines).ToArray() ;
                        await this.GetAppMailMessage("EmailGeneral", emailModel);
                        emailModel.ToAddress = to.EmailAddress;
                        emailModel.ToDisplayName = to.Name;
                        _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                    }



                    //await this.GetAppMailMessage("EmailGeneral", emailModel);
                    //emailModel.ToAddress = "makolola91@gmail.com";
                    //emailModel.ToDisplayName = "Mako";
                    //_backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendWelcomeEmail(string name, string email)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    string applicationName = "MySelfRep.com";
                    var emailTitle = $"Welcome to {applicationName} – Your Partner in Navigating Family Court";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    //string gettingStartedUrl = "[Getting Started URL]";
                    string supportEmailPhone = "support@myselfrep.com";
                    var emailButtonText = string.Empty;
                    var paymentLink = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";

                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"Dear {name},");
                    bodyLines.Add($"");
                    bodyLines.Add($"Welcome to {applicationName}! We are thrilled to have you join our community. Whether you're just beginning your journey through the family court system or you're well underway, we're here to support you every step of the way.");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>What We Offer</strong>");
                    bodyLines.Add($"{applicationName} is designed to make the family court process easier and more accessible. We provide tools, resources, and guidance to help you fill out your court forms accurately and efficiently, so you can focus on what matters most – your family.");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Get Started with These Resources:</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Step-by-Step Guides: Our comprehensive guides will walk you through each form, ensuring you complete them correctly. ");
                    bodyLines.Add($"- Personalized Support: Have a question? Our support team is here to assist you with any challenges you may face. Be sure to visit the support page on the site for FAQ and videos showing you how to use the site and fill out forms.");
                    bodyLines.Add($"- Legal Resources: We’ve compiled helpful links to legislation and family court rules in your jurisdiction.");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Child Support Calculator (there is one on the Site for users, but this is for all provinces: https://www.justice.gc.ca/eng/fl-df/child-enfant/2011/look-rech.aspx)");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>SPOUSAL SUPPORT ADVISORY GUIDELINES:</strong>");
                    bodyLines.Add($"Accurate information about Spousal Support: Every case is unique, If you need a lawyer consult please visit the sight and make a request in the support page or chat, and we will refer you to a trusted legal professional in your jurisdiction.");
                    bodyLines.Add($"https://www.justice.gc.ca/eng/fl-df/child-enfant/2011/look-rech.aspx");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Ontario Family Court Rules:</strong>");
                    bodyLines.Add($"https://www.ontario.ca/laws/regulation/990114");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Suggested Clauses for Court Orders</strong>");
                    bodyLines.Add($"As a special welcome, we’ve attached a document containing suggested clauses for the court orders you may be requesting. You can easily cut and paste these clauses into your WORD document to ensure your requests are clear and precise.");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Stay Connected</strong>");
                    bodyLines.Add($"We encourage you to explore our platform and take advantage of all the tools available. Keep an eye on your inbox for updates, tips, and additional resources to help you navigate the family court process. If you feel like you need additional forms than the required forms for starting or responding to court proceedings, simply visit your account page {paymentLink} and upgrade to the subscription model, where you will have access to 20 custom forms (5 per month), and other tools and resources on the site.");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Need More Help?</strong>");
                    bodyLines.Add($"If you have any questions or need further assistance, please don’t hesitate to reach out to our support team at {supportEmailPhone}. We’re here to help you every step of the way.");
                    bodyLines.Add($"");                    
                    bodyLines.Add($"");                   

                    //Send coupon code if registration is on promotion
                    var promotionCodeName = await _couponAppService.GetPromotionCodeNameFromStripe();

                    if (!string.IsNullOrEmpty(promotionCodeName))
                    {
                        await _couponAppService.IncrementCouponLocalRedeemed(promotionCodeName);
                        bodyLines.Add($"Also, you have got a Discount Coupon with this registration. You can use it in your Payment Subscription ({paymentLink})");
                        bodyLines.Add($"Your discount coupon is  {promotionCodeName}");
                    }
                    
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for choosing {applicationName} as your trusted resource.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"The MySelfRep.com Team");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = $"<strong>{emailTitle}</strong>",
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText,
                        Subject = emailTitle
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";
                    
                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = email;
                    emailModel.ToDisplayName = name;

                    // attachment
                    var endUserAgreementDocument = new AttachmentsModel()
                    {
                        Base64Content = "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",
                        FileName = "End User Agreement for Myselfrep.docx",
                        MediaType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    };

                    emailModel.Attachments = new List<AttachmentsModel>
                    {
                        endUserAgreementDocument
                    };

                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendSupportEmail(string subject, string content)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = subject;
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"User info:{currentUser.FullName} ({currentUser.EmailAddress})");
                    bodyLines.Add(content);
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = "support@myselfrep.com";
                    //emailModel.ToAddress = "angela.gomez@isucorp.ca";
                    emailModel.ToDisplayName = "App Support";
                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        [HttpPost]
        [AbpAuthorize]
        public async Task SendEmailNotification(string toUser, int fromUserId, string fromUser, string sentDate, string message)
        {
            var chatLink = $"{_clientConfiguration.ClientRootAddress}app/chat/{fromUserId}";
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Chat Message notification";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"User info:{currentUser.FullName} ({currentUser.EmailAddress})");
                    bodyLines.Add($"You have got new message");
                    bodyLines.Add($"From: {fromUser}");
                    bodyLines.Add($"Message: {message}");
                    bodyLines.Add($"Sent: {sentDate}");
                    bodyLines.Add($"See the message here: {chatLink}");                                        
                    
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = toUser;                    
                    emailModel.ToDisplayName = "App Chat Message notification";
                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }

        //[HttpPost]
        //[AbpAuthorize]
        //public async Task SendWeeklyNotificationMail(int? tenantId, string roles)
        //{
        //    try
        //    {
        //        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        //        {
        //            // prepare message content
        //            var currentUser = this.ResolveAuthenticatedUser();
        //            var emailTitle = this.L("HoursWeeklyReminder_EmailTitle");
        //            var emailIntroduction = this.L("HoursWeeklyReminder_EmailIntroText");
        //            var emailButtonText = string.Empty;

        //            var employees = await GetEmployeesByUserRoles(roles);
        //            var notifyToReminder = await _employeesService.GetEmployeesWithIncompleteWeeklyHoursByRole(tenantId, employees);
        //            if (notifyToReminder.Any())
        //            {
        //                // model
        //                var emailModel = new EmailModel
        //                {
        //                    RedirectUrl = "",
        //                    UserName = currentUser.UserName,
        //                    ServerDomain = _clientConfiguration.ClientRootAddress,
        //                    EmailTitle = emailTitle,
        //                    EmailIntroText = emailIntroduction,
        //                    EmailButtonText = emailButtonText
        //                };

        //                // query notify to

        //                var notifyTo = await GetEmailListByUserRolesAndEmployees(roles, notifyToReminder.AsQueryable().Select(x => x.Id).ToList());
        //                var emailsList = new List<RecipientEmailDto>();
        //                notifyTo.ForEach((employeeEmail) =>
        //                {
        //                    employeeEmail.Address = UtilsFunctions.FixEmailFormat(employeeEmail.Address);
        //                    if (emailsList.Contains(employeeEmail) == false)
        //                    {
        //                        emailsList.Add(employeeEmail);
        //                    }
        //                });
        //                // schedule send email job
        //                foreach (var to in emailsList)
        //                {
        //                    await this.GetAppMailMessage("EmailGeneral", emailModel);
        //                    emailModel.ToAddress = to.Address;
        //                    emailModel.ToDisplayName = to.DisplayName;
        //                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
        //                }
        //            }
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        Logger.Error(ex.Message);
        //    }
        //}
        //[HttpPost]
        //[AbpAuthorize]
        //public async Task SendMonthlyNotificationMail(int? tenantId, string roles)
        //{
        //    try
        //    {
        //        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        //        {
        //            // prepare message content
        //            var currentUser = this.ResolveAuthenticatedUser();
        //            var emailTitle = this.L("HoursMonthlyReminder_EmailTitle");
        //            var emailIntroduction = this.L("HoursMonthlyReminder_EmailIntroText");
        //            var emailButtonText = string.Empty;

        //            var employees = await GetEmployeesByUserRoles(roles);
        //            var notifyToReminder = await _employeesService.GetEmployeesWithIncompleteMonthlyHoursByRole(tenantId, employees);
        //            if (notifyToReminder.Any())
        //            {
        //                // model
        //                var emailModel = new EmailModel
        //                {
        //                    RedirectUrl = "",
        //                    UserName = currentUser.UserName,
        //                    ServerDomain = _clientConfiguration.ClientRootAddress,
        //                    EmailTitle = emailTitle,
        //                    EmailIntroText = emailIntroduction,
        //                    EmailButtonText = emailButtonText
        //                };
        //                // query notify to
        //                var notifyTo = await GetEmailListByUserRolesAndEmployees(roles, notifyToReminder.AsQueryable().Select(x => x.Id).ToList());
        //                var emailsList = new List<RecipientEmailDto>();
        //                notifyTo.ForEach((employeeEmail) =>
        //                {
        //                    employeeEmail.Address = UtilsFunctions.FixEmailFormat(employeeEmail.Address);
        //                    if (emailsList.Contains(employeeEmail) == false)
        //                    {
        //                        emailsList.Add(employeeEmail);
        //                    }
        //                });
        //                // schedule send email job
        //                foreach (var to in emailsList)
        //                {
        //                    await this.GetAppMailMessage("EmailGeneral", emailModel);
        //                    emailModel.ToAddress = to.Address;
        //                    emailModel.ToDisplayName = to.DisplayName;
        //                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
        //                }
        //            }
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        Logger.Error(ex.Message);
        //    }
        //}


        #region Subscriptions Emails
        // NOTE: On Sign up
        [HttpPost]
        [AbpAuthorize]
        public async Task SendSignUpEmail(string name, string email)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    string applicationName = "Myselfrep.com";
                    var emailTitle = $"Welcome to {applicationName} – Take Control of Your Legal Journey";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    //string gettingStartedUrl = "[Getting Started URL]";
                    string supportEmailPhone = "service@myselfrep.com";
                    var emailButtonText = string.Empty;
                    var paymentLink = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";

                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"Hi {name},");
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for signing up for Myselfrep.com! We're excited to have you on board as you take the first steps toward managing your family court process with confidence.");
                    bodyLines.Add($"Our free tools give you a solid starting point, but if you're ready to unlock the full potential of Myselfrep.com, consider upgrading to our premium plan.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Here's what you'll get:");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Storage of your personal information for future use and updates");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Advanced access to custom family court forms based on your personal circumstances");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Access to a family law professional in your jurisdiction for help when you need it");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Expert Guidance: Step-by-step instructions tailored to your case.");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Advanced Features: Access to premium tools that save you time and hassle like our chat feature and child support guidelines calculator");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Priority Support: Get your questions answered faster with our dedicated team.");
                    bodyLines.Add($"");
                    bodyLines.Add($"- And much more!");
                    bodyLines.Add($"");
                    bodyLines.Add($"👉 <a href=\"{ paymentLink}\" target=\"_blank\"><strong>Upgrade to Premium Now</strong></a>");
                    bodyLines.Add($"");
                    bodyLines.Add($"Join thousands of others who have turned their legal challenges into manageable steps. Let's make your court experience as stress-free as possible.");

                    //Send coupon code if registration is on promotion
                    var promotionCodeName = await _couponAppService.GetPromotionCodeNameFromStripe();

                    if (!string.IsNullOrEmpty(promotionCodeName))
                    {
                        await _couponAppService.IncrementCouponLocalRedeemed(promotionCodeName);
                        bodyLines.Add($"To upgrade to the paid version, simply login to your account and follow the steps to upgrade. Use your discount coupon: {promotionCodeName}. If you have any questions or need assistance, please do not hesitate to contact us at {supportEmailPhone}");
                    } else
                    {
                        bodyLines.Add($"To upgrade to the paid version, simply login to your account and follow the steps to upgrade. If you have any questions or need assistance, please do not hesitate to contact us at {supportEmailPhone}");
                    }
                    
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for choosing our service and we look forward to helping you take your experience to the next level.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"");
                    bodyLines.Add($"The Myselfrep.com Team");
                    bodyLines.Add($"<strong>P.S.</strong> Upgrading is easy, and it's the fastest way to make your court experience smoother and more successful!");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = $"<strong>{emailTitle}</strong>",
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText,
                        Subject = emailTitle
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = email;
                    emailModel.ToDisplayName = name;                   

                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: On Paid 199.99
        [HttpPost]
        [AbpAuthorize]
        public async Task SendPaid399Email(string name, string email)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    string applicationName = "MySelfRep.com";
                    var emailTitle = $"Welcome to {applicationName} – Your Partner in Navigating Family Court";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    //string gettingStartedUrl = "[Getting Started URL]";
                    string supportEmailPhone = "service@myselfrep.com";
                    var emailButtonText = string.Empty;
                    var paymentLink = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";

                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"Dear {name},");
                    bodyLines.Add($"");
                    bodyLines.Add($"Welcome to MySelfRep.com! We are thrilled to have you join our community. Whether you're just beginning your journey through the family court system or you're well underway, we're here to support you every step of the way.");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>What We Offer</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"MySelfRep.com is designed to make the family court process easier and more accessible. We provide tools, resources, and guidance to help you fill out your court forms accurately and efficiently, so you can focus on what matters most – your family.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Join us for free weekly online tutorial classes to help you understand the family court process with confidence! Book your spot now through our Calendly link below and get step-by-step guidance, practical tips, and answers to your questions—all designed to make using Myselfrep.com even easier. Don't miss this opportunity to learn and get the support you need, all from the comfort of your home.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Here is the link: https://calendly.com/vanessa-myselfrep/onlinetutorial ");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Get Started with These Resources:</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Step-by-Step Guides: Our comprehensive guides will walk you through each form, ensuring you complete them correctly.");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Personalized Support: Have a question? Our support team is here to assist you with any challenges you may face. Be sure to visit the support page on the site for FAQ and videos showing you how to use the site and fill out forms.");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Legal Resources: We've compiled helpful links to legislation and family court rules in your jurisdiction.");
                    bodyLines.Add($"");
                    bodyLines.Add($"- Child Support Calculator (there is one on the Site for users, but this is for all provinces: https://www.justice.gc.ca/eng/fl-df/child-enfant/2011/look-rech.aspx)");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>SPOUSAL SUPPORT ADVISORY GUIDELINES:</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"Accurate information about Spousal Support: Every case is unique, If you need a lawyer consult please visit the sight and make a request in the support page or chat, and we will refer you to a trusted legal professional in your jurisdiction.");
                    bodyLines.Add($"");
                    bodyLines.Add($"https://www.justice.gc.ca/eng/fl-df/child-enfant/2011/look-rech.aspx");
                    bodyLines.Add($"");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Suggested Clauses for Applications or Responses</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"As a special welcome, we've attached a document containing suggested clauses for the court orders you may be requesting. You can easily cut and paste these clauses into your WORD document to ensure your requests are clear and precise.");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Stay Connected</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"We encourage you to explore our platform and take advantage of all the tools available. Keep an eye on your inbox for updates, tips, and additional resources to help you navigate the family court process. If you feel like you need additional forms than the required forms for starting or responding to court proceedings, simply visit your account page https://myselfrep.com/app/payment-subscription and upgrade to the subscription model, where you will have access to 20 custom forms (5 per month), and other tools and resources on the site.");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>Need More Help?</strong>");
                    bodyLines.Add($"");
                    bodyLines.Add($"If you have any questions or need further assistance, please don't hesitate to reach out to our support team at {supportEmailPhone}. We're here to help you every step of the way.");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = $"<strong>{emailTitle}</strong>",
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText,
                        Subject = emailTitle
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = email;
                    emailModel.ToDisplayName = name;

                    // attachment

                    var applicationDocument = new AttachmentsModel()
                    {
                        Base64Content = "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",
                        FileName = "APPLICATION. SCH A.docx",
                        MediaType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    };
                    var endUserAgreementDocument = new AttachmentsModel()
                    {
                        Base64Content = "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",
                        FileName = "End User Agreement for Myselfrep.docx",
                        MediaType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    };

                    emailModel.Attachments = new List<AttachmentsModel>
                    {
                        applicationDocument,
                        endUserAgreementDocument
                    };

                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: After 2 weeks on Paid 199.99
        [HttpPost]
        [AbpAuthorize]
        public async Task SendNotifyTwoWeeksOfSubscriptionEmail()
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Unlock Exclusive Benefits for Just $39.99/month";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    string contactInformation = "service@myselfrep.com";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    string linkToRenewalPage = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";
                    string companyName = "Myselfrep.com";
                    string yourName = "Vanessa L. Tynes-Jass";
                    //bodyLines.Add($"Dear {currentUser},");
                    bodyLines.Add($"Thank you for choosing {companyName}! We're thrilled to be part of your journey and excited to offer a subscription service designed to make managing your legal process even easier—now for just <strong>$39.99/month</strong>.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Here's what's included in addition to the services you already purchased:");
                    bodyLines.Add($"");
                    bodyLines.Add($"🌟 <strong>Save Your Data:</strong> Securely store your information so you never have to re-enter it, and it is included on your newly created forms—saving you time and hassle.");
                    bodyLines.Add($"");
                    bodyLines.Add($"🌟 <strong>Free Lawyer Consultation:</strong> Enjoy a complimentary session with a licensed lawyer in your jurisdiction to gain expert advice tailored to your case.");
                    bodyLines.Add($"");
                    bodyLines.Add($"🌟 <strong>Access to Custom Forms:</strong> Unlock tailored legal documents you'll need, customized for your specific situation and timing.");
                    bodyLines.Add($"");
                    bodyLines.Add($"🌟 <strong>Access to our database of family law professionals</strong> – including process servers, lawyers, mortgage brokers, real estate agents, divorce coaches, parenting coordinators, family counsellors, mediators, and more!");
                    bodyLines.Add($"");
                    bodyLines.Add($"At only $39.99/month, you get these powerful tools to simplify your case and ensure you're always prepared and ready for the court deadlines.");
                    bodyLines.Add($"");
                    bodyLines.Add($"👉 <a href=\"{linkToRenewalPage}\" target=\"_blank\"><strong>Sign Up for the Subscription Service Now</strong></a>");
                    bodyLines.Add($"");
                    bodyLines.Add($"Take control of your legal journey today and enjoy the added benefits of a seamless, stress-free experience.");
                    bodyLines.Add($"");
                    bodyLines.Add($"If you have any questions or need further assistance, please don't hesitate to reach out to our support team at {contactInformation}. We're here to help you every step of the way.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"The {companyName} Team");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>P.S.</strong> For just $39.99/month, you'll save time, reduce stress, and gain expert support—don't miss out!");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // query notify to
                    var notifyTo = await _userService.GetTwoWeeksSubscriptionUsers();
                    // schedule send email job
                    foreach (var to in notifyTo)
                    {
                        bool haveActiveMonthlySubscription = await _userService.HaveActiveMonthlySubscription(to.Id);

                        if (!haveActiveMonthlySubscription)
                        {
                            List<string> welcomeLine = new List<string>
                            {
                                $"Hi {to.Name},"
                            };

                            emailModel.EmailBodyLines = welcomeLine.Concat(bodyLines).ToArray();
                            await this.GetAppMailMessage("EmailGeneral", emailModel);
                            emailModel.ToAddress = to.EmailAddress;
                            emailModel.ToDisplayName = to.Name;
                            _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: On cancel subscription
        [HttpPost]
        [AbpAuthorize]
        public async Task SendOnCancelSubscriptionEmail(string name, string email)
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    string applicationName = "Myselfrep.com";
                    var emailTitle = $"Don't Lose Your Data – Resubscribe to {applicationName}";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    //string gettingStartedUrl = "[Getting Started URL]";
                    string supportEmailPhone = "service@myselfrep.com";
                    var emailButtonText = string.Empty;
                    var paymentLink = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";

                    List<string> bodyLines = new List<string>();
                    bodyLines.Add($"Hi {name},");
                    bodyLines.Add($"");
                    bodyLines.Add($"We noticed you've canceled your subscription to Myselfrep.com, and we're sorry to see you go. Before you leave, we want to remind you of something important:");
                    bodyLines.Add($"");
                    bodyLines.Add($"Your saved data will be securely stored for <strong>30 days</strong>. After that, it will be permanently deleted if you don't resubscribe.");
                    bodyLines.Add($"");
                    bodyLines.Add($"By subscribing, you enjoyed:");
                    bodyLines.Add($"🌟 <strong>Secure Data Saving:</strong> No need to re-enter your information for forms.");
                    bodyLines.Add($"🌟 <strong>Free Lawyer Consultation:</strong> Direct expert advice tailored to your case.");
                    bodyLines.Add($"🌟 <strong>Custom Legal Forms:</strong> Easy access to documents specific to your situation.");
                    bodyLines.Add($"");
                    bodyLines.Add($"If you'd like to retain access to your saved data and regain all the subscription benefits, it's easy to renew!");
                    bodyLines.Add($"");
                    bodyLines.Add($"👉 <a href =\"{paymentLink}\" target=\"_blank\"><strong>Renew My Subscription</strong></a>");
                    bodyLines.Add($"");
                    bodyLines.Add($"Don't let your hard work go to waste—resubscribe today and pick up right where you left off.");
                    bodyLines.Add($"");
                    bodyLines.Add($"If you have any questions or need further assistance, please don't hesitate to reach out to our support team at {supportEmailPhone}. We're here to help you every step of the way.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"The Myselfrep.com Team");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = $"<strong>{emailTitle}</strong>",
                        EmailBodyLines = bodyLines.ToArray(),
                        EmailButtonText = emailButtonText,
                        Subject = emailTitle
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // schedule send email job
                    await this.GetAppMailMessage("EmailGeneral", emailModel);
                    emailModel.ToAddress = email;
                    emailModel.ToDisplayName = name;

                    _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);

                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: Deprecated
        // NOTE: Notify end of subscription (5-7 days before end the subscription)
        [HttpPost]
        [AbpAuthorize]
        public async Task SendNotifyEndOfSubscriptionEmail()
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Your subscription is about to end - Renew now to continue enjoying our services!";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    string contactInformation = "support@myselfrep.com";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    string linkToRenewalPage = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";
                    string companyName = "MySelfRep";
                    string yourName = "Vanessa L. Tynes-Jass";
                    //bodyLines.Add($"Dear {currentUser},");
                    bodyLines.Add($"");
                    bodyLines.Add($"We hope this email finds you well. We wanted to remind you that your subscription with us is about to end in just two weeks. As one of our valued customers, we would like to offer you the opportunity to renew your subscription and continue enjoying our services.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"At Myselfrep.com we strive to provide our customers with the best possible experience. We are constantly improving our services to ensure that you have access to the latest and most advanced features. Renewing your subscription will not only give you uninterrupted access to our services, but it will also help us continue to grow and innovate.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"We understand that you may have questions about the renewal process or our services. If you have any queries or concerns, please do not hesitate to contact our customer support team. Our friendly representatives are available to assist you with any questions you may have.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"To renew your subscription, simply click on the link below and follow the steps outlined on our website. It only takes a few minutes, and you will be able to enjoy uninterrupted access to our services.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"{linkToRenewalPage}");
                    bodyLines.Add($"");
                    bodyLines.Add($"Thank you for choosing {companyName}. We appreciate your business and look forward to continuing to provide you with the best possible service.\r\n\r\n");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"");
                    bodyLines.Add($"{yourName}");
                    bodyLines.Add($"");
                    bodyLines.Add($"{companyName}");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // query notify to
                    var notifyTo = await _userService.GetEndingSubscriptionUsers();
                    // schedule send email job
                    foreach (var to in notifyTo)
                    {
                        List<string> welcomeLine = new List<string>
                        {
                            $"Dear {to.FullName},"
                        };

                        emailModel.EmailBodyLines = welcomeLine.Concat(bodyLines).ToArray();
                        await this.GetAppMailMessage("EmailGeneral", emailModel);
                        emailModel.ToAddress = to.EmailAddress;
                        emailModel.ToDisplayName = to.Name;
                        _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                    }
                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: After 2 weeks on Notify end of subscription (7 days after end of subscription)
        [HttpPost]
        [AbpAuthorize]
        public async Task SendNotifyAfterEndedSubscriptionEmail()
        {
            try
            {
                using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                {
                    // prepare message content
                    var currentUser = this.ResolveAuthenticatedUser();
                    var emailTitle = "Final Reminder: Don't Lose Your Data and Avoid the $199.99 Startup Fee";
                    var emailButtonText = string.Empty;
                    List<string> bodyLines = new List<string>();
                    string contactInformation = "support@myselfrep.com";
                    string applicationUrl = $"{_clientConfiguration.ClientRootAddress}";
                    string linkToRenewalPage = $"{_clientConfiguration.ClientRootAddress}app/payment-subscription";
                    string companyName = "Myselfrep.com";
                    string yourName = "Vanessa L. Tynes-Jass";
                    //bodyLines.Add($"Dear {currentUser},");
                    bodyLines.Add($"");
                    bodyLines.Add($"This is a friendly reminder that your saved data and account on {companyName} are scheduled for permanent deletion in <strong>2 weeks</strong>. Once deleted, you'll need to re-register and pay the <strong>$199.99 startup fee</strong> again to access our services.");
                    bodyLines.Add($"");
                    bodyLines.Add($"By renewing your subscription now, you can:");
                    bodyLines.Add($"");
                    bodyLines.Add($"🌟 <strong>Keep Your Data:</strong> Avoid the hassle of re-entering your information.");
                    bodyLines.Add($"🌟 <strong>Save Money:</strong> Skip the $199.99 startup fee and continue where you left off.");
                    bodyLines.Add($"🌟 <strong>Unlock Premium Benefits:</strong> Regain access to lawyer consultations, custom forms, and more.");
                    bodyLines.Add($"");
                    bodyLines.Add($"We'd hate to see you lose all the progress you've made. Act now to secure your account and continue benefiting from {companyName}!");
                    bodyLines.Add($"");
                    bodyLines.Add($"👉 <a href =\"{linkToRenewalPage}\" target=\"_blank\"><strong>Renew My Subscription</strong></a>");
                    bodyLines.Add($"");
                    bodyLines.Add($"If there's anything preventing you from renewing or if you need help, don't hesitate to reach out.");
                    bodyLines.Add($"");
                    bodyLines.Add($"Best regards,");
                    bodyLines.Add($"The {companyName} Team");
                    bodyLines.Add($"");
                    bodyLines.Add($"<strong>P.S.</strong> Time is running out! Renew your subscription today to avoid starting over and paying the $199.99 fee again.");
                    bodyLines.Add($"");
                    // model
                    var emailModel = new EmailModel
                    {
                        RedirectUrl = "RedirectUrl",
                        UserName = currentUser.UserName,
                        ServerDomain = _clientConfiguration.ClientRootAddress,
                        EmailTitle = emailTitle,
                        EmailButtonText = emailButtonText
                    };

                    // config email banner
                    emailModel.AppLogo =
                        "data:image/png;base64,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";
                    emailModel.AppName = "MySelfRep.com";

                    // query notify to
                    var notifyTo = await _userService.GetOneWeekEndedSubscriptionUsers();
                    // schedule send email job
                    foreach (var to in notifyTo)
                    {
                        bool haveActiveMonthlySubscription = await _userService.HaveActiveMonthlySubscription(to.Id);

                        if (!haveActiveMonthlySubscription)
                        {
                            List<string> welcomeLine = new List<string>
                            {
                                $"Hi {to.Name},"
                            };

                            emailModel.EmailBodyLines = welcomeLine.Concat(bodyLines).ToArray();
                            await this.GetAppMailMessage("EmailGeneral", emailModel);
                            emailModel.ToAddress = to.EmailAddress;
                            emailModel.ToDisplayName = to.Name;
                            _backgroundJobManager.Enqueue<SendAppMailMessageJob, EmailModel>(emailModel);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Logger.Error(ex.Message);
            }
        }
        // NOTE: On Paid 19.99 (TODO: We need the email content for this part)
        #endregion


        #region Email & Util
        private User ResolveAuthenticatedUser()
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                var userId = this.AbpSession.UserId;
                var currentUser = _userManager.GetUserById((long)userId);
                return currentUser;
            }
        }
        /// <summary>
        /// Get all userIds by role
        /// </summary>
        /// <param name="staticRoleName">filter by role, see ref: \Authorization\Roles\StaticRoleNames.cs</param>
        /// <returns>list of users</returns>
        private async Task<List<User>> GetUsersByRoleAsync(string[] staticRoleNames)
        {
            var roleGlobal = await _roleManager.Roles.FirstOrDefaultAsync(t => staticRoleNames.Contains(t.Name));
            return await _userManager.Users.Where(u => u.Roles.Any(r => roleGlobal != null && r.RoleId == roleGlobal.Id && r.UserId == u.Id)).ToListAsync();
        }


        #endregion
    }
}
