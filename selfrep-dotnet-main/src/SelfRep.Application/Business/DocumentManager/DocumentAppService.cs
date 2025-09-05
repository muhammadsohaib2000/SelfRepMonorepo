using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Reflection;
using System.Threading.Tasks;
using System.Xml;
using System.Xml.Linq;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.Runtime.Session;
using DocumentFormat.OpenXml.Bibliography;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using OpenXmlPowerTools;
using SelfRep.Authorization.Accounts;
using SelfRep.Authorization.Users;
using SelfRep.Business.ChildSupport;
using SelfRep.Business.ChildSupport.Dto;
using SelfRep.Business.ClaimDivorce;
using SelfRep.Business.ClaimDivorce.Dto;
using SelfRep.Business.DocumentManager.Dto;
using SelfRep.Business.FamilyLaw;
using SelfRep.Business.FamilyLaw.Dto;
using SelfRep.Business.Financial.Assets;
using SelfRep.Business.Financial.Assets.Dto;
using SelfRep.Business.Financial.DisposedOfProperty;
using SelfRep.Business.Financial.DisposedOfProperty.Dto;
using SelfRep.Business.Financial.Earners;
using SelfRep.Business.Financial.Earners.Dto;
using SelfRep.Business.Financial.ExcludedProperties;
using SelfRep.Business.Financial.ExcludedProperties.Dto;
using SelfRep.Business.Financial.Expenses;
using SelfRep.Business.Financial.Expenses.Dto;
using SelfRep.Business.Financial.Income;
using SelfRep.Business.Financial.Income.Dto;
using SelfRep.Business.Financial.Liabilities;
using SelfRep.Business.Financial.Liabilities.Dto;
using SelfRep.Business.Financial.LiabilitiesOnMarriage;
using SelfRep.Business.Financial.LiabilitiesOnMarriage.Dto;
using SelfRep.Business.PdfDocuments;
using SelfRep.Business.Questions.Dto;
using SelfRep.Business.Questions.Services;
using SelfRep.Models;
using SelfRep.Models.ChildSupport;
using SelfRep.Models.ClaimDivorce;
using SelfRep.Models.FamilyLaw;
using SelfRep.Models.Financial.Assets;
using SelfRep.Models.Financial.DisposedOfProperty;
using SelfRep.Models.Financial.Earners;
using SelfRep.Models.Financial.ExcludedProperties;
using SelfRep.Models.Financial.Expenses;
using SelfRep.Models.Financial.Income;
using SelfRep.Models.Financial.Liabilities;
using SelfRep.Models.Financial.LiabilitiesOnMarriage;
using SelfRep.Models.Questions;
using SelfRep.Models.Questions.EmploymentType;
using SelfRep.Sessions;
using SelfRep.Stripe.Connector.Contracts;
using Property = SelfRep.Models.Financial.Assets.Property;

namespace SelfRep.Business.DocumentManager
{
    public class DocumentAppService : AsyncCrudAppService<Documents, DocumentDto, long, PagedDocumentResultRequestDto, CreateDocumentDto, DocumentDto>, IDocumentAppService
    {
        private readonly IRepository<Documents, long> _documentRepository;
        private readonly IWebHostEnvironment _environment;
        private readonly IConfiguration _configuration;

        private readonly IGeneralInformationAppService _generalInformationRepository;
        private readonly IAddressInformationAppService _addressInformationRepository;
        private readonly IEmploymentInformationAppService _employmentInformationRepository;
        private readonly ISpouseInformationAppService _spouseInformationRepository;
        private readonly IExSpouseInformationAppService _exSpouseInformationRepository;
        private readonly IChildrenInformationAppService _childrenInformationRepository;

        private readonly IPdfDocumentsAppService _PdfDocuments;

        private readonly IRepository<EmploymentTypeEmployee, long> _typeEmployeeRepository;
        private readonly IRepository<EmploymentTypeSelfEmployee, long> _typeSelfEmployeeRepository;
        private readonly IRepository<EmploymentTypeNotEmployed, long> _typeNotEmployedRepository;
        private readonly IRepository<EmploymentTypeRetired, long> _typeRetiredRepository;
        private readonly IRepository<DocumentTags, long> _tagsRepository;

        private readonly IFinancialExpensesAppService _financialExpensesAppService;
        private readonly IAssetsAppService _assetsAppService;
        private readonly IOtherIncomeEarnersAppService _otherIncomeEarnersAppService;
        private readonly IExcludedPropertiesAppService _excludePropertiesAppServices;
        private readonly IDisposedPropertyAppService _disposedPropertyAppService;
        private readonly ILiabilitiesAppService _liabilitiesAppService;
        private readonly ILiabilitiesOnMarriageAppService _liabilitiesOnMarriageAppService;
        private readonly IIncomeAppService _incomeAppService;

        private readonly IChildSupportAppService _childSupportAppService;
        private readonly IClaimsAppService _claimsAppService;
        private readonly IOtherClaimsAppService _otherClaimsAppService;
        private readonly IFamilyLawAppService _familyLawAppService;
        private readonly IDefenceAppService _defenceAppService;
        private readonly IFamilyPropertyAppService _familyPropertyAppService;

        private readonly IDocSubscriptionAppService _docSubscriptionAppService;
        private readonly ISubscriptionAppService _subscriptionAppService;

        private readonly UserManager _userManager;

        public string baseURL;
        public static string appearAs;
        public static string province;
               
        public DocumentAppService(
            IRepository<Documents, long> repository,
            IGeneralInformationAppService generalInformationRepository,
            IAddressInformationAppService addressInformationRepository,
            IEmploymentInformationAppService employmentInformationRepository,
            ISpouseInformationAppService spouseInformationRepository,
            IExSpouseInformationAppService exSpouseInformationRepository,
            IChildrenInformationAppService childrenInformationRepository,

            IRepository<EmploymentTypeEmployee, long> typeEmployeeRepository,
            IRepository<EmploymentTypeSelfEmployee, long> typeSelfEmployeeRepository,
            IRepository<EmploymentTypeNotEmployed, long> typeNotEmployedRepository,
            IRepository<EmploymentTypeRetired, long> typeRetiredRepository,
            IRepository<DocumentTags, long> tagsRepository,

            IFinancialExpensesAppService financialExpensesAppService,
            IAssetsAppService assetsAppService,
            IOtherIncomeEarnersAppService otherIncomeEarnersAppService,
            IExcludedPropertiesAppService excludedPropertiesAppService,
            IDisposedPropertyAppService disposedPropertyAppService,
            ILiabilitiesAppService liabilitiesAppService,
            ILiabilitiesOnMarriageAppService liabilitiesOnMarriageAppService,
            IIncomeAppService incomeAppService,
            IChildSupportAppService childSupportAppService,
            IClaimsAppService claimsAppService,
            IOtherClaimsAppService otherClaimsAppService,
            IFamilyLawAppService familyLawAppService,
            IDefenceAppService _defenceAppService2,
            IFamilyPropertyAppService familyPropertyAppService2,

            IDocSubscriptionAppService docSubscriptionAppService,
            ISubscriptionAppService subscriptionAppService,

            UserManager userManager,

        IPdfDocumentsAppService pdfDocuments,
            IWebHostEnvironment environment,
            IConfiguration configuration) : base(repository)
        {
            _documentRepository = repository;
            _generalInformationRepository = generalInformationRepository;
            _addressInformationRepository = addressInformationRepository;
            _employmentInformationRepository = employmentInformationRepository;
            _spouseInformationRepository = spouseInformationRepository;
            _exSpouseInformationRepository = exSpouseInformationRepository;
            _childrenInformationRepository = childrenInformationRepository;

            _typeEmployeeRepository = typeEmployeeRepository;
            _typeSelfEmployeeRepository = typeSelfEmployeeRepository;
            _typeNotEmployedRepository = typeNotEmployedRepository;
            _typeRetiredRepository = typeRetiredRepository;
            _tagsRepository = tagsRepository;

            _financialExpensesAppService = financialExpensesAppService;
            _assetsAppService = assetsAppService;
            _otherIncomeEarnersAppService = otherIncomeEarnersAppService;
            _excludePropertiesAppServices = excludedPropertiesAppService;
            _disposedPropertyAppService = disposedPropertyAppService;
            _liabilitiesAppService = liabilitiesAppService;
            _liabilitiesOnMarriageAppService = liabilitiesOnMarriageAppService;
            _incomeAppService = incomeAppService;

            _childSupportAppService = childSupportAppService;
            _claimsAppService = claimsAppService;
            _otherClaimsAppService = otherClaimsAppService;
            _familyLawAppService = familyLawAppService;
            _defenceAppService = _defenceAppService2;
            _familyPropertyAppService = familyPropertyAppService2;

            _docSubscriptionAppService = docSubscriptionAppService;
            _subscriptionAppService = subscriptionAppService;

            _userManager = userManager;

            _PdfDocuments = pdfDocuments;

            _environment = environment;
            _configuration = configuration;

            baseURL = _configuration.GetValue<string>("App:ServerRootAddress");            

        }              

        public override async Task<DocumentDto> CreateAsync(CreateDocumentDto input)
        {
            try
            {
                var document = new Documents();
                this.ObjectMapper.Map(input, document);

                document = await _documentRepository.InsertAsync(document);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new DocumentDto();
                this.ObjectMapper.Map(document, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;                
            }
        }

        public override async Task DeleteAsync(EntityDto<long> input)
        {
            try
            {
                var document = await _documentRepository.GetAsync(input.Id);
                await _documentRepository.DeleteAsync(document);
                await this.CurrentUnitOfWork.SaveChangesAsync();
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public override async Task<DocumentDto> UpdateAsync(DocumentDto input)
        {
            try
            {
                var document = await _documentRepository.GetAsync(input.Id);
                this.ObjectMapper.Map(input, document);

                await _documentRepository.UpdateAsync(document);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new DocumentDto();
                this.ObjectMapper.Map(document, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        protected override async Task<Documents> GetEntityByIdAsync(long id)
        {
            try
            {
                var document = await _documentRepository.GetAsync(id);
                return document;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task<ICollection<Documents>> GetDocumentsSubscription(long userId)
        {
            var DocList = new List<Documents>() { };

            var _general = await _generalInformationRepository.GetAsync();
            if (_general == null )
            {
                return DocList;
            }
            
            //Get User Subscription
            var subscription = await _subscriptionAppService.GetLastUserSubscription();
            //If User Subscription is OneTime then Insert Doc download attempt
            if (subscription.Type == "Free")
            {
                DocList = await _documentRepository.GetAllListAsync(e => e.Region == _general.ProvinceOrStateOfResidence);
            }

            if (subscription.Type == "Monthly" || subscription.Type == "Yearly")
            {
                DocList = await _documentRepository.GetAllListAsync(e => e.Region == _general.ProvinceOrStateOfResidence);
            }

            if (subscription.Type == "OneTime")
            {
                DocList = _documentRepository.GetAllList(e => e.Region == _general.ProvinceOrStateOfResidence);                
                
                for (int i = DocList.Count() - 1; i >= 0; i--)
                {
                    var docSubsc = _docSubscriptionAppService.GetDocSubscriptionByDocumentId(DocList[i].Id, (long)subscription.SubscriptionId);
                    if (docSubsc.DocumentId > 0)
                    {
                        DocList.RemoveAt(i);                       
                    }
                }                
            }
                
            return DocList;
        }

        protected override IQueryable<Documents> CreateFilteredQuery(PagedDocumentResultRequestDto input)
        {
            appearAs = "";
            var _generalData = _generalInformationRepository.GetByUserIdAsync((long)AbpSession.UserId);
            if (_generalData.Result != null)
            {
                appearAs = _generalData.Result.AppearAs;
            }

            var monthlySubscriptions = _subscriptionAppService.GetMonthlySubscriptionCount((long)AbpSession.UserId).Result;
            
            var keyword = input?.Keyword?.ToLower();
            var country = input?.Country?.ToLower();
            var region = input?.Region?.ToLower();
            var documentCode = input?.DocumentCode?.ToLower();
            var courtProblem = input?.CourtProblem?.ToLower();
            var isMarried = input?.IsMarried;
            var legalProcess = input?.LegalProcess?.ToLower();

            var query = Repository.GetAll()
                  .WhereIf(!input.Keyword.IsNullOrWhiteSpace(), x => x.Name.ToLower().Contains(keyword)
                  || (x.Released.ToString().ToLower().Contains(keyword)
                  || (x.DocumentCode.ToLower().Contains(keyword)
                  || (x.Region.ToLower().Contains(keyword)))))
                  .WhereIf(!input.DocumentCode.IsNullOrWhiteSpace(), x => x.DocumentCode.ToLower().Equals(documentCode))
                  .WhereIf(!input.Country.IsNullOrWhiteSpace(), x => x.Country.ToLower().Equals(country))
                  .WhereIf(!input.Region.IsNullOrWhiteSpace(), x => x.Region.ToLower().Equals(region));
                        

            if (legalProcess != null && legalProcess != "court")
            {
                query = query.Where(x => x.Tags.ToLower().Contains(legalProcess));
            }            

            if (courtProblem != null) {
                var problems = courtProblem.Split(",");
                var problemsLength = problems.Length;
                //In this moment there are 4 court issues
                switch (problemsLength)
                {
                    case 1:
                        query = query.WhereIf(true, x => x.Tags.ToLower().Contains(problems[0]));
                        break;
                    case 2:
                        query = query.WhereIf(true, x => x.Tags.ToLower().Contains(problems[0]) || x.Tags.ToLower().Contains(problems[1]));
                        break;
                    case 3:
                        query = query.WhereIf(true, x => x.Tags.ToLower().Contains(problems[0]) || x.Tags.ToLower().Contains(problems[1]) || x.Tags.ToLower().Contains(problems[2]));
                        break;
                    case 4:
                        query = query.WhereIf(true, x => x.Tags.ToLower().Contains(problems[0]) || x.Tags.ToLower().Contains(problems[1]) || x.Tags.ToLower().Contains(problems[2]) || x.Tags.ToLower().Contains(problems[3]));
                        break;
                    default:
                        break;
                }
            }

           if (isMarried is not null) {
                var remainsMarried = isMarried == true ? "married" : "unmarried";

                query = query.Where(x => x.Tags.ToLower().Contains(remainsMarried));
            }

            if (appearAs == "Applicant")
            {
                query = query.Where(x => x.Tags.ToLower().Contains("applicant"));
            }

            if (appearAs == "Respondent")
            {
                query = query.Where(x => x.Tags.ToLower().Contains("respondent"));
            }            

            IQueryable<Documents> extraData = query.AsQueryable();            

            if (AbpSession.UserId > 4) //Assuring is not Admin user
            {
                query = query.Where(x => !x.Tags.ToLower().Contains("onemonth") && !x.Tags.ToLower().Contains("twomonth") && !x.Tags.ToLower().Contains("threemonth"));
            }
            
            if (monthlySubscriptions > 0)
            { 
                switch (monthlySubscriptions)
                {
                    case 1:
                        extraData = extraData.Where(x => x.Tags.ToLower().Contains("onemonth"));
                        break;
                    case 2:
                        extraData = extraData.Where(x => x.Tags.ToLower().Contains("onemonth") || x.Tags.ToLower().Contains("twomonth"));
                        break;
                    case 3:
                        extraData = extraData.Where(x => x.Tags.ToLower().Contains("onemonth") || x.Tags.ToLower().Contains("twomonth") || x.Tags.ToLower().Contains("threemonth"));
                        break;
                    default:
                        extraData = extraData.Where(x => x.Tags.ToLower().Contains("onemonth") || x.Tags.ToLower().Contains("twomonth") || x.Tags.ToLower().Contains("threemonth"));
                        break;
                }
               
                query = query.Concat(extraData);               
            }

            return query;
        }

        protected override IQueryable<Documents> ApplySorting(IQueryable<Documents> query, PagedDocumentResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "Name":
                    return input.Descending ? query.OrderByDescending(x => x.Name.ToLower()) : query.OrderBy(x => x.Name.ToLower());
                case "Released":
                    return input.Descending ? query.OrderByDescending(x => x.Released.ToString().ToLower()) : query.OrderBy(x => x.Released.ToString().ToLower());
                case "DocumentCode":
                    return input.Descending ? query.OrderByDescending(x => x.DocumentCode.ToLower()) : query.OrderBy(x => x.DocumentCode.ToLower());
                case "Region":
                    return input.Descending ? query.OrderByDescending(x => x.Region.ToLower()) : query.OrderBy(x => x.Region.ToLower());
                default:
                    return query.OrderBy(x => x.Name);
            }
        }

        public async Task<bool> PostFileAsync(IFormFile fileData, long Id)
        {
            try
            {
                var _doc = await _documentRepository.GetAsync(Id);

                using (var stream = new MemoryStream())
                {
                    fileData.CopyTo(stream);
                    _doc.FileContent = stream.ToArray();
                }
                _doc.FileName = fileData.FileName;

                var result = _documentRepository.UpdateAsync(_doc);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                return true;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task<FileContentResult> GetFileAsync(long Id)
        {
            byte[] bytes;
            string fileName, contentType;

            try
            {
                var _doc = await _documentRepository.GetAsync(Id);

                bytes = (byte[])_doc.FileContent;
                contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                fileName = _doc.FileName;

                var fileToDownload = new FileContentResult(bytes, contentType);
                fileToDownload.FileDownloadName = fileName;

                return fileToDownload;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        private static XmlDocument SetChildQtyXML(XmlDocument doc, int TotalChildren)
        {
            XmlNode root = doc.DocumentElement;

            XmlElement elem = doc.CreateElement("ChildrenQuantity");
            elem.InnerText = TotalChildren.ToString();

            root.AppendChild(elem);

            return doc;
        }

        private static XmlDocument CreateDataXML(
            XmlDocument doc,
            string DataJSON,
            Dictionary<string, string> DataDictionary,
            IEnumerable<PropertyInfo> DataModelNames,
            bool isAddress,
            bool isChildren,
            int ChildNumber,
            string ChildNode)
        { 
           
            XmlNode root = doc.DocumentElement;

            string yyyy = "";
            string mm = "";
            string dd = "";            

            //Create a child node if may have it
            if (!string.IsNullOrEmpty(ChildNode))
            {
                XmlAttribute attr = doc.CreateAttribute("Number");
                attr.Value = ChildNumber.ToString();

                XmlNode InnerChild = doc.CreateNode(XmlNodeType.Element, ChildNode, null);
                InnerChild.Attributes.SetNamedItem(attr);
                root.AppendChild(InnerChild);                
            }

            foreach (var dataItem in DataModelNames.ToList())
            {
                //Exclude Ids
                //if (dataItem.Name != "Id" && dataItem.Name != "UserId")
                if (!dataItem.Name.Contains("Id"))
                {
                    XmlElement elemYearly = doc.CreateElement("Yearly");
                    float yearly = 0F;

                    XmlElement elem = doc.CreateElement(dataItem.Name);
                    elem.InnerText = DataDictionary.GetValueOrDefault(dataItem.Name);

                    if (dataItem.Name == "Age" && elem.InnerText == "0")
                    {
                        elem.InnerText = "";
                    }

                    if (dataItem.Name.Contains("Amount") || dataItem.Name.Contains("Value"))
                    {
                        elem.InnerText = elem.InnerText + "0";

                        if (DataDictionary.GetValueOrDefault(dataItem.Name) != null) {
                            yearly = float.Parse(DataDictionary.GetValueOrDefault(dataItem.Name).ToString());

                            elemYearly.InnerText = (yearly * 12).ToString();

                            if (!elemYearly.InnerText.Contains(".")) {
                                elemYearly.InnerText += ".00";
                            }
                            
                        }                                               
                    }

                    if ((dataItem.Name.Contains("Caregiver") || dataItem.Name.Contains("ParentCare") || dataItem.Name.Contains("MedicalInsurance") 
                        || dataItem.Name.Contains("Health") || dataItem.Name.Contains("PrimarySchool") || dataItem.Name.Contains("PostSecondarySchool") 
                        || dataItem.Name.Contains("Extracurricular")) && (elem.InnerText.Contains(".0")))
                    {
                        elem.InnerText = elem.InnerText + "0";                        
                    }

                    if (dataItem.Name.Contains("CourtName") || dataItem.Name.Contains("CourtAddress"))
                    {
                        root = doc.DocumentElement;
                        var elem1 = doc.CreateElement(dataItem.Name);
                        elem1.InnerText = DataDictionary.GetValueOrDefault(dataItem.Name);
                        root.AppendChild(elem1);                        
                    }

                    if (appearAs == "Respondent" && dataItem.Name.Contains("CourtName"))
                    {
                        var root3 = doc.DocumentElement;
                        XmlElement elemAppearAs1 = doc.CreateElement("AppearAsRespondentCheck");
                        elemAppearAs1.InnerText = "X";
                        root3.AppendChild(elemAppearAs1);

                        XmlElement elemAppearAs2 = doc.CreateElement("AppearAsApplicantCheck");
                        elemAppearAs2.InnerText = "";
                        root3.AppendChild(elemAppearAs2);
                    }

                    if (appearAs == "Applicant" && dataItem.Name.Contains("CourtName"))
                    {
                        var root3 = doc.DocumentElement;
                        XmlElement elemAppearAs1 = doc.CreateElement("AppearAsRespondentCheck");
                        elemAppearAs1.InnerText = "";
                        root3.AppendChild(elemAppearAs1);

                        XmlElement elemAppearAs2 = doc.CreateElement("AppearAsApplicantCheck");
                        elemAppearAs2.InnerText = "X";
                        root3.AppendChild(elemAppearAs2);
                    }

                    if (dataItem.Name.Contains("YourDateOfDivorce") && appearAs == "Respondent")
                    {
                        var root2 = doc.DocumentElement.FirstChild;
                        XmlElement elemData = doc.CreateElement(dataItem.Name);

                        yyyy = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(0, 4);
                        mm = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(5, 2);
                        dd = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(8, 2);

                        //elem = doc.CreateElement(dataItem.Name);
                        elemData.InnerText = dd + "-" + mm + "-" + yyyy;

                        if (dd == "01" && mm == "01" && yyyy == "0001")
                        {
                            dd = "";
                            mm = "";
                            yyyy = "";

                            elem.InnerText = "";
                        }
                                               
                        root2.AppendChild(elemData);
                    }    

                    if (dataItem.Name.Contains("PreviousDivorceOrderCity") && appearAs == "Respondent")
                    {
                        var root2 = doc.DocumentElement.FirstChild;

                        XmlElement elemCheck = doc.CreateElement(dataItem.Name + "Check");
                        XmlElement elemNoCheck = doc.CreateElement(dataItem.Name + "NoCheck");
                        XmlElement elemData = doc.CreateElement(dataItem.Name);
                       
                        elemData.InnerText = elem.InnerText;

                        if (elem.InnerText != "")
                        {
                            elemCheck.InnerText = "X";
                            elemNoCheck.InnerText = " ";
                        }
                        else
                        {
                            elemCheck.InnerText = " ";
                            elemNoCheck.InnerText = "X";
                        }

                        root2.AppendChild(elemCheck);
                        root2.AppendChild(elemNoCheck);
                        root2.AppendChild(elemData);

                    }

                        //To separate Fullname between Firstname and Lastname
                    if (dataItem.Name.Contains("SpouseName"))
                    {
                        var fullname = new string[] { " ", " " };

                        if (!DataDictionary.GetValueOrDefault(dataItem.Name).IsNullOrEmpty())
                        {
                            fullname = DataDictionary.GetValueOrDefault(dataItem.Name).Split(" ");
                        }
                        root = doc.SelectNodes("//Customer/" + ChildNode).Item(ChildNumber - 1);

                        var elemFN = doc.CreateElement("FirstName");
                        var elemMN = doc.CreateElement("MiddleName");
                        var elemLN = doc.CreateElement("LastName");

                        elemFN.InnerText = "";
                        elemMN.InnerText = "";
                        elemLN.InnerText = "";

                        switch (fullname.Count())
                        {                           
                            case 1:
                                elemFN.InnerText = fullname[0];                                
                                break;
                            case 2:
                                elemFN.InnerText = fullname[0];                                
                                elemLN.InnerText = fullname[1];
                                break;
                            case 3:
                                elemFN.InnerText = fullname[0];
                                elemMN.InnerText = fullname[1];
                                elemLN.InnerText = fullname[2];
                                break;
                        }

                        root.AppendChild(elemFN);
                        root.AppendChild(elemMN);
                        root.AppendChild(elemLN);                        
                    }

                    if (dataItem.Name == "BirthDate")
                    {
                        elem = doc.CreateElement("DateOfBirth");
                        //elem.InnerText = DataDictionary.GetValueOrDefault(dataItem.Name);
                    }

                    //Get Dates and format properly
                    if ((dataItem.Name.ToString().Contains("Date") || dataItem.Name.ToString().Contains("Started")) &&
                        !dataItem.Name.ToString().Contains("ValueOn") && !dataItem.Name.ToString().Contains("Amount"))
                    {  
                        yyyy = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(0, 4);
                        mm = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(5, 2);
                        dd = DataDictionary.GetValueOrDefault(dataItem.Name).Substring(8, 2);

                        if (mm.Length == 1) mm = "0" + mm;
                        if (dd.Length == 1) dd = "0" + dd;

                        //elem = doc.CreateElement(dataItem.Name);
                        if (province != "Alberta" || isChildren) //The template of Alberta have the format date yyyy-mm-dd and Children has dd-mm-yyyy
                        {
                            elem.InnerText = dd + "-" + mm + "-" + yyyy;
                        }
                        else 
                        {
                            elem.InnerText = yyyy + "-" + mm + "-" + dd;
                        }
                        

                        if (dd == "01" && mm == "01" && yyyy == "0001")
                        {
                            dd = "";
                            mm = "";
                            yyyy = "";

                            elem.InnerText = "";
                        }                        
                    }

                    //Change to specific node if there is one inside
                    if (!string.IsNullOrEmpty(ChildNode))
                    {
                        root = doc.SelectNodes("//Customer/"+ ChildNode).Item(ChildNumber - 1);

                        if (dataItem.Name.Contains("Value")) {
                            root.AppendChild(elemYearly);
                        }
                        //root.AppendChild(elemYearly);
                    }

                    if (dataItem.Name.Contains("Gender"))
                    {
                        /*string belongTo = "";
                        if (isSpouse && !dataItem.Name.Contains("Spouse"))
                        {
                            belongTo = "Spouse";
                        }*/

                        XmlElement elemMale = doc.CreateElement("GenderMaleCheck");
                        elemMale.InnerText = "";
                        XmlElement elemFemale = doc.CreateElement("GenderFemaleCheck");
                        elemFemale.InnerText = "";
                        XmlElement elemOther = doc.CreateElement("GenderOtherCheck");
                        elemOther.InnerText = "";

                        if (elem.InnerText == "Male") { elemMale.InnerText = "X"; }
                        if (elem.InnerText == "Female") { elemFemale.InnerText = "X"; }
                        if (elem.InnerText == "Other") { elemOther.InnerText = "X"; }

                        root.AppendChild(elemMale);
                        root.AppendChild(elemFemale);
                        root.AppendChild(elemOther);
                    }

                    if (ChildNode == "Last3Incomes" && dataItem.Name == "Amount")
                    {
                        elem.InnerText = "$ " + elem.InnerText;
                    }

                    //This Part is to create the checkmarks if it has content cause there is not place in model
                    XmlElement elemOpt1 = doc.CreateElement(dataItem.Name + "Check");
                    XmlElement elemOpt2 = doc.CreateElement(dataItem.Name + "NoCheck");
                    if (elem.InnerText != "" || (elem.InnerText == "true"))
                    {
                        elemOpt1.InnerText = "X";
                        elemOpt2.InnerText = " ";
                    }
                    else
                    {
                        elemOpt1.InnerText = " ";
                        elemOpt2.InnerText = "X";
                    }

                    root.AppendChild(elemOpt1);
                    root.AppendChild(elemOpt2);                   

                    root.AppendChild(elem);

                    //Detect Birthdates and calculate Age
                    if (dataItem.Name == "DateOfBirth" || dataItem.Name == "BirthDate")
                    {                        
                        DateTime now = DateTime.Today;
                        int age = 0;
                        if (yyyy != "")
                        {
                            DateTime bday = new DateTime(Int32.Parse(yyyy), Int32.Parse(mm), Int32.Parse(dd));
                            age = now.Year - bday.Year;
                            if (bday > now.AddYears(-age)) age--;
                        }                        

                        if (isChildren)
                        {
                            elem = doc.CreateElement("ChildAge");
                        }
                        else 
                        { 
                            elem = doc.CreateElement("Age");
                        }

                        if (age == 0)
                        {
                            elem.InnerText = "";
                        }
                        else 
                        { 
                            elem.InnerText = age.ToString();
                        }
                        
                        root.AppendChild(elem);
                    }                    

                    root = doc.DocumentElement;                    
                } //ids                
            } //foreach                      

            return doc;
        }

        #region DataXML Exception for Other Incomes
        private static XmlDocument CreateDataXMLForOtherIncomes(
            XmlDocument doc,
            string DataJSON,
            Dictionary<string, object> DataDictionary,
            IEnumerable<PropertyInfo> DataModelNames,            
            int ChildNumber,
            string ChildNode)
        {
            XmlNode root = doc.DocumentElement;

            //Create a child node if may have it
            if (!string.IsNullOrEmpty(ChildNode))
            {
                XmlAttribute attr = doc.CreateAttribute("Number");
                attr.Value = ChildNumber.ToString();

                XmlNode InnerChild = doc.CreateNode(XmlNodeType.Element, ChildNode, null);
                InnerChild.Attributes.SetNamedItem(attr);
                root.AppendChild(InnerChild);
            }            

            foreach (var dataItem in DataModelNames.ToList())
            {                
                //Exclude Ids
                //if (dataItem.Name != "Id" && dataItem.Name != "UserId")
                if (!dataItem.Name.Contains("Id"))
                {
                    XmlElement elem = doc.CreateElement(dataItem.Name);
                    if (DataDictionary.GetValueOrDefault(dataItem.Name) != null)
                    {
                        elem.InnerText = DataDictionary.GetValueOrDefault(dataItem.Name).ToString();
                    }                                                          

                    if (elem.InnerText.Contains("\"") || elem.InnerText.Contains("[") || elem.InnerText.Contains("]"))
                    {
                        elem.InnerText = DataDictionary.GetValueOrDefault(dataItem.Name).ToString().Replace("\"", "");
                        elem.InnerText = elem.InnerText.Replace("[", "");
                        elem.InnerText = elem.InnerText.Replace("]", "");
                    }

                    if (elem.InnerText.Contains("12:00:00 AM"))
                    {
                        elem.InnerText = elem.InnerText.Replace(" 12:00:00 AM", "");
                    }

                    if (dataItem.Name.Contains("Date") || dataItem.Name.Contains("date") || dataItem.Name.Contains("Start")) 
                    {
                        var tDate = elem.InnerText.Split(" ");
                        var cDate = tDate[0].Split("/");

                        if (tDate[0] != "")
                        {
                            var yyyy = cDate[2];
                            var mm = cDate[0];
                            var dd = cDate[1];

                            if (mm.Length == 1) mm = "0" + mm;
                            if (dd.Length == 1) dd = "0" + dd;

                            if (province != "Alberta")
                            {
                                elem.InnerText = dd + "-" + mm + "-" + yyyy;
                            }
                            else
                            {
                                elem.InnerText = yyyy + "-" + mm + "-" + dd;
                            }
                        }
                        else 
                        {
                            elem.InnerText = "";
                        }

                        //elem.InnerText = tDate[0];                        
                    }

                    if (dataItem.Name.Contains("BirthDate") || dataItem.Name.Contains("Birthdate"))
                    {                        
                        XmlElement elemDate = doc.CreateElement("ChildAge");
                        
                        DateTime today = DateTime.Today;
                        if (elem.InnerText != "")
                        {
                            var BirthdateSplit = elem.InnerText.Split("/");
                            if (BirthdateSplit.Count() == 1) {
                                BirthdateSplit = elem.InnerText.Split("-");
                            }

                            DateTime birthDate = new DateTime(Int32.Parse(BirthdateSplit[2]), Int32.Parse(BirthdateSplit[1]), Int32.Parse(BirthdateSplit[0]));

                            // Calculate the difference in years
                            int age = today.Year - birthDate.Year;
                            // Adjust if the birthday hasn't occurred yet this year
                            if (birthDate.Date > today.AddYears(-age)) age--;
                            elemDate.InnerText = age.ToString();
                        }
                        else 
                        {
                            elem.InnerText = "_____________";
                            elemDate.InnerText = "_____";
                        }                        

                        //Select the current parent node
                        root = doc.SelectNodes("//Customer/" + ChildNode).Item(ChildNumber - 1);
                        root.AppendChild(elemDate);                        
                    }

                    if ((dataItem.Name.Contains("Amount") || dataItem.Name.Contains("Value") || dataItem.Name.Contains("Income") || dataItem.Name.Contains("ExpensesDetail")) && (!elem.InnerText.Contains(".")))
                    {
                        elem.InnerText = elem.InnerText + ".00";                        
                    }

                    if (elem.InnerText.ToLower() == "true")
                    {
                        elem.InnerText = "X";
                    }
                    if (elem.InnerText.ToLower() == "false")
                    {
                        elem.InnerText = " ";
                    }
                               

                    if (dataItem.Name.Contains("PartnerWorksAt"))
                    {
                        var wList = Enum.GetValues(typeof(WorkAt)).Cast<WorkAt>().ToArray();                        

                        foreach (var item in wList)
                        {
                            if (elem.InnerText == ((int)item).ToString()) 
                            {
                                elem.InnerText = item.ToString();
                            }
                        }

                        if (elem.InnerText == "-1")
                        {
                            elem.InnerText = "";
                        }
                    }

                    if (dataItem.Name.Contains("Frequency"))
                    {
                        var fList = Enum.GetValues(typeof(PaymentFrequency)).Cast<PaymentFrequency>().ToArray();

                        foreach (var item in fList)
                        {
                            if (elem.InnerText == ((int)item).ToString())
                            {
                                elem.InnerText = item.ToString();
                            }
                        }

                        if (elem.InnerText == "-1")
                        {
                            elem.InnerText = "";
                        }
                    }

                    if (dataItem.Name.Contains("EmploymentStatus"))
                    {
                        var eList = Enum.GetValues(typeof(EmploymentStatus)).Cast<EmploymentStatus>().ToArray();

                        foreach (var item in eList)
                        {
                            if (elem.InnerText == ((int)item).ToString())
                            {
                                elem.InnerText = item.ToString();
                            }
                        }

                        if (elem.InnerText == "-1")
                        {
                            elem.InnerText = "";
                        }
                    }
                    
                    //Change to specific node if there is one inside
                    if (!string.IsNullOrEmpty(ChildNode))
                    {
                        root = doc.SelectNodes("//Customer/" + ChildNode).Item(ChildNumber - 1);
                    }

                    if (dataItem.Name.Contains("Gender"))
                    {

                        XmlElement elemMale = doc.CreateElement("GenderMaleCheck");
                        elemMale.InnerText = "";
                        XmlElement elemFemale = doc.CreateElement("GenderFemaleCheck");
                        elemFemale.InnerText = "";
                        XmlElement elemOther = doc.CreateElement("GenderOtherCheck");
                        elemOther.InnerText = "";

                        if (elem.InnerText == "Male") { elemMale.InnerText = "X"; }
                        if (elem.InnerText == "Female") { elemFemale.InnerText = "X"; }
                        if (elem.InnerText == "Other") { elemOther.InnerText = "X"; }

                        root.AppendChild(elemMale);
                        root.AppendChild(elemFemale);
                        root.AppendChild(elemOther);
                    }

                    //This Part is to create the checkmarks if it has content cause there is not place in model
                    XmlElement elemOpt1 = doc.CreateElement(dataItem.Name + "Check");
                    XmlElement elemOpt2 = doc.CreateElement(dataItem.Name + "NoCheck");
                    if (elem.InnerText != " " && elem.InnerText != "0" && elem.InnerText != "")
                    {
                        elemOpt1.InnerText = "X";
                        elemOpt2.InnerText = "";
                    }
                    else
                    {
                        elemOpt1.InnerText = " ";
                        elemOpt2.InnerText = "X";
                    }

                    root.AppendChild(elemOpt1);
                    root.AppendChild(elemOpt2);

                    root.AppendChild(elem);
                    root = doc.DocumentElement;
                } //ids                
            } //foreach           

            return doc;
        }
        #endregion

        public async Task<string> SearchAndReplaceAsync(long documentId, long userId, string outputFormat)        
        {
            byte[] bytes;

            var path = _environment.WebRootPath;
            var FilesFolder = "Files";
                       
            string FilePath = System.IO.Path.Combine(path, FilesFolder);            

            if (!Directory.Exists(FilePath))
                Directory.CreateDirectory(FilePath);

            var _doc = await _documentRepository.GetAsync(documentId);

            bytes = (byte[])_doc.FileContent;
            System.IO.File.WriteAllBytes(@FilePath + "/" + userId + _doc.FileName.Trim(), bytes);

            try
            {
                #region General Replacement
                var _general = await _generalInformationRepository.GetAsync();
                var GeneralInformationNames = typeof(GeneralInformation).GetRuntimeProperties();

                if (_general == null)
                {
                    _general = new GeneralInformationDto() { };
                }
                else
                {
                    var appC = new AppConsts() { };
                    var provinces = appC.GetProvinces(_general.CountryOfResidence);
                    _general.CountryOfResidence = _general.CountryOfResidence == "US" ? "United States" : "Canada";
                    _general.ProvinceOrStateOfResidence = province = provinces[_general.ProvinceOrStateOfResidence];
                }

                var _spouse = await _spouseInformationRepository.GetAsync();
                var SpouseInformationNames = typeof(SpouseInformation).GetRuntimeProperties();

                if (_spouse == null)
                {
                    _spouse = new SpouseInformationDto() { };
                }
                else
                {
                   // if (_spouse.PhoneNumber == null || _spouse.PhoneNumber == "") { _spouse.PhoneNumber = _spouse.CellPhoneNumber; }
                }

                var _address = await _addressInformationRepository.GetAsync();
                var AddressInformationNames = typeof(AddressInformation).GetRuntimeProperties();

                if (_address == null)
                {
                    _address = new AddressInformationDto() { };
                }
                else
                {
                    if (_address.PhoneNumber == null || _address.PhoneNumber == "") { _address.PhoneNumber = _address.CellPhoneNumber; }
                }

                var spouseJson = JsonConvert.SerializeObject(_spouse);
                var spouseDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(spouseJson);                                

                var generalJson = JsonConvert.SerializeObject(_general);
                var generalDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(generalJson);

                var addressJson = JsonConvert.SerializeObject(_address);
                var addressDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(addressJson);

                XmlDocument doc = new XmlDocument();
                doc.LoadXml("<Customer></Customer>");

                if (_general.AppearAs == "Applicant")
                {
                    appearAs = "Applicant";
                    doc = CreateDataXML(doc, generalJson, generalDictionary, GeneralInformationNames, false, false, 1, "Applicant");
                    doc = CreateDataXML(doc, spouseJson, spouseDictionary, SpouseInformationNames, false, false, 1, "Respondent");
                    doc = CreateDataXML(doc, addressJson, addressDictionary, AddressInformationNames, true, false, 1, "Applicant");
                }

                if (_general.AppearAs == "Respondent")
                {
                    appearAs = "Respondent";
                    doc = CreateDataXML(doc, generalJson, generalDictionary, GeneralInformationNames, false, false, 1, "Respondent");
                    doc = CreateDataXML(doc, spouseJson, spouseDictionary, SpouseInformationNames, false, false, 1, "Applicant");
                    doc = CreateDataXML(doc, addressJson, addressDictionary, AddressInformationNames, true, false, 1, "Respondent");
                }

                #endregion

                #region Employment Replacement

                var _employment = await _employmentInformationRepository.GetByUserIdAsync(userId, EmpInfoType.Customer);
                var EmploymentInformationNames = typeof(EmploymentInformation).GetRuntimeProperties();

                if (_employment == null)
                {
                    _employment = new EmploymentInformationDto() { };
                }

                if (_employment.EmploymentTypeEmployee == null)
                {
                    _employment.EmploymentTypeEmployee = new Questions.Dto.EmploymentType.EmploymentTypeEmployeeDto() { };
                }
                var employeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeEmployee);
                var employeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(employeeTypeJson);
                var EmploymentTypeInformationNames = typeof(EmploymentTypeEmployee).GetRuntimeProperties();
                doc = CreateDataXML(doc, employeeTypeJson, employeeTypeDictionary, EmploymentTypeInformationNames, false, false, 1, "ApplicantEmployeeType");


                if (_employment.EmploymentTypeNotEmployed == null)
                {
                    _employment.EmploymentTypeNotEmployed = new Questions.Dto.EmploymentType.EmploymentTypeNotEmployedDto() { };
                }
                var noEmployeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeNotEmployed);
                var noEmployeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(noEmployeeTypeJson);
                var NoEmploymentTypeInformationNames = typeof(EmploymentTypeNotEmployed).GetRuntimeProperties();
                doc = CreateDataXML(doc, noEmployeeTypeJson, noEmployeeTypeDictionary, NoEmploymentTypeInformationNames, false, false, 1, "ApplicantNotEmployeeType");


                if (_employment.EmploymentTypeRetired == null)
                {
                    _employment.EmploymentTypeRetired = new Questions.Dto.EmploymentType.EmploymentTypeRetiredDto() { };
                }
                var retiredTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeRetired);
                var retiredTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(retiredTypeJson);
                var RetiredTypeInformationNames = typeof(EmploymentTypeRetired).GetRuntimeProperties();
                doc = CreateDataXML(doc, retiredTypeJson, retiredTypeDictionary, RetiredTypeInformationNames, false, false, 1, "ApplicantRetiredType");


                if (_employment.EmploymentTypeSelfEmployee == null)
                {
                    _employment.EmploymentTypeSelfEmployee = new Questions.Dto.EmploymentType.EmploymentTypeSelfEmployeeDto() { };
                }
                var selfEmployeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeSelfEmployee);
                var selfEmployeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(selfEmployeeTypeJson);
                var SelfEmployeeTypeInformationNames = typeof(EmploymentTypeSelfEmployee).GetRuntimeProperties();
                doc = CreateDataXML(doc, selfEmployeeTypeJson, selfEmployeeTypeDictionary, SelfEmployeeTypeInformationNames, false, false, 1, "ApplicantSelfEmployeeType");

                //Employment Response *****

                _employment = await _employmentInformationRepository.GetByUserIdAsync(userId, EmpInfoType.Respondent);
                EmploymentInformationNames = typeof(EmploymentInformation).GetRuntimeProperties();

                if (_employment == null)
                {
                    _employment = new EmploymentInformationDto() { };
                }

                if (_employment.EmploymentTypeEmployee == null)
                {
                    _employment.EmploymentTypeEmployee = new Questions.Dto.EmploymentType.EmploymentTypeEmployeeDto() { };
                }
                employeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeEmployee);
                employeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(employeeTypeJson);
                EmploymentTypeInformationNames = typeof(EmploymentTypeEmployee).GetRuntimeProperties();
                doc = CreateDataXML(doc, employeeTypeJson, employeeTypeDictionary, EmploymentTypeInformationNames, false, false, 1, "RespondentEmployeeType");


                if (_employment.EmploymentTypeNotEmployed == null)
                {
                    _employment.EmploymentTypeNotEmployed = new Questions.Dto.EmploymentType.EmploymentTypeNotEmployedDto() { };
                }
                noEmployeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeNotEmployed);
                noEmployeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(noEmployeeTypeJson);
                NoEmploymentTypeInformationNames = typeof(EmploymentTypeNotEmployed).GetRuntimeProperties();
                doc = CreateDataXML(doc, noEmployeeTypeJson, noEmployeeTypeDictionary, NoEmploymentTypeInformationNames, false, false, 1, "RespondentNotEmployeeType");


                if (_employment.EmploymentTypeRetired == null)
                {
                    _employment.EmploymentTypeRetired = new Questions.Dto.EmploymentType.EmploymentTypeRetiredDto() { };
                }
                retiredTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeRetired);
                retiredTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(retiredTypeJson);
                RetiredTypeInformationNames = typeof(EmploymentTypeRetired).GetRuntimeProperties();
                doc = CreateDataXML(doc, retiredTypeJson, retiredTypeDictionary, RetiredTypeInformationNames, false, false, 1, "RespondentRetiredType");


                if (_employment.EmploymentTypeSelfEmployee == null)
                {
                    _employment.EmploymentTypeSelfEmployee = new Questions.Dto.EmploymentType.EmploymentTypeSelfEmployeeDto() { };
                }
                selfEmployeeTypeJson = JsonConvert.SerializeObject(_employment.EmploymentTypeSelfEmployee);
                selfEmployeeTypeDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(selfEmployeeTypeJson);
                SelfEmployeeTypeInformationNames = typeof(EmploymentTypeSelfEmployee).GetRuntimeProperties();
                doc = CreateDataXML(doc, selfEmployeeTypeJson, selfEmployeeTypeDictionary, SelfEmployeeTypeInformationNames, false, false, 1, "RespondentSelfEmployeeType");
                #endregion

                #region Spouse Replacement
                /*var _spouse = await _spouseInformationRepository.GetAsync();
                var SpouseInformationNames = typeof(SpouseInformation).GetRuntimeProperties();

                if (_spouse == null)
                {
                    _spouse = new SpouseInformationDto() { };
                }
                else
                {
                    if (_spouse.PhoneNumber == null || _spouse.PhoneNumber == "") { _spouse.PhoneNumber = _spouse.CellPhoneNumber; }
                }


                var spouseJson = JsonConvert.SerializeObject(_spouse);
                var spouseDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(spouseJson);
                                
                doc = CreateDataXML(doc, spouseJson, spouseDictionary, SpouseInformationNames, true, false, 0, null);*/

                #endregion

                #region Children Replacement
                var _children = _childrenInformationRepository.GetAll().Result.ToList();
                var totalChildren = _children.Count();

                doc = SetChildQtyXML(doc, totalChildren);

                var ChildrenInformationNames = typeof(ChildrenInformation).GetRuntimeProperties();

                if (_children.Count == 0)
                {
                    _children = new List<ChildrenInformationDto>() { };
                    _children.Add(new ChildrenInformationDto() { UserId=userId });
                }
                var childrenJson = "";
                childrenJson = JsonConvert.SerializeObject(_children.FirstOrDefault());
                var childrenDictionary = new Dictionary<string, string>();
                var childCount = 1;

                foreach (var child in _children)
                {                                        
                    if (_address.CurrentAddress == child.LiveWithParent)
                    {                         
                        child.LiveWithParent = _general.FirstName + " " + _general.LastName;
                    }

                    if (_spouse.CurrentAddress == child.LiveWithParent)
                    {
                        child.LiveWithParent = _spouse.SpouseName;
                    }

                    child.FullName = child.FirstName + " " + child.MiddleName + " " + child.LastName;
                    childrenJson = JsonConvert.SerializeObject(child);
                    childrenDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(childrenJson);

                    doc = CreateDataXML(doc, childrenJson, childrenDictionary, ChildrenInformationNames, false, true, childCount, "Children");

                    childCount++;
                }
               
                #endregion

                #region ExSpouse Replacement
                var _exSpouse = _exSpouseInformationRepository.GetAll().Result.ToList();
                var exSpouseInformationNames = typeof(ExSpouseInformation).GetRuntimeProperties();

                if (_exSpouse.Count == 0)
                {
                    _exSpouse = new List<ExSpouseInformationDto>() { };
                    _exSpouse.Add(new ExSpouseInformationDto() { UserId = userId });
                }

                var exSpouseJson = "";
                var exSpouseDictionary = new Dictionary<string, string>();
                var exSpouseCount = 1;

                foreach (var exSpouse in _exSpouse)
                {
                    exSpouseJson = JsonConvert.SerializeObject(exSpouse);
                    exSpouseDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(exSpouseJson);

                    doc = CreateDataXML(doc, exSpouseJson, exSpouseDictionary, exSpouseInformationNames, false, false, exSpouseCount, "ExSpouse");

                    exSpouseCount++;
                }

                //var exSpouseJson = JsonConvert.SerializeObject(_exSpouse.FirstOrDefault());
                //var exSpouseDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(exSpouseJson);

                //doc = CreateDataXML(doc, exSpouseJson, exSpouseDictionary, exSpouseInformationNames, false, false, 0, null);

                #endregion

                #region Financial Incomes (Part1)

                var _incomesInfo = await _incomeAppService.GetAsync();
                var IncomeInfoNames = typeof(IncomeInformation).GetRuntimeProperties();

                if (_incomesInfo == null)
                {
                    _incomesInfo = new IncomeInformationDto() { };
                }

                if (_incomesInfo.UserId == 0)
                {
                    _incomesInfo.EmploymentStatus = (EmploymentStatus)(-1);
                    _incomesInfo.ImIndian = false;
                }

                var incomesJson = JsonConvert.SerializeObject(_incomesInfo);
                var incomesDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(incomesJson);

                doc = CreateDataXMLForOtherIncomes(doc, incomesJson, incomesDictionary, IncomeInfoNames, 1, "Incomes");


                if (_incomesInfo.IncomeSources == null)
                {                    
                    _incomesInfo.IncomeSources = new List<IncomeSourceDto>() { new IncomeSourceDto() };                    
                }
                
                var IncomeSourceNames = typeof(IncomeSource).GetRuntimeProperties();

                int incomeQty = 1;

                foreach (var incomeItem in _incomesInfo.IncomeSources)
                {
                    var incomesSourceJson = JsonConvert.SerializeObject(incomeItem);
                    var incomesSourceDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(incomesSourceJson);
                    doc = CreateDataXML(doc, incomesSourceJson, incomesSourceDictionary, IncomeSourceNames, false, false, incomeQty, "IncomesSources");
                    incomeQty++;
                }

                if (_incomesInfo.IncomeSources.Count() == 0)
                {
                    var incomesSourceJson = JsonConvert.SerializeObject(new IncomeSourceDto() { });
                    var incomesSourceDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(incomesSourceJson);
                    doc = CreateDataXML(doc, incomesSourceJson, incomesSourceDictionary, IncomeSourceNames, false, false, incomeQty, "IncomesSources");
                }


                if (_incomesInfo.OtherBenefits == null)
                {                    
                    _incomesInfo.OtherBenefits = new List<OtherBenefitDto>() { new OtherBenefitDto() };
                }

                var IncomeOtherNames = typeof(OtherBenefit).GetRuntimeProperties();
                incomeQty = 1;

                foreach (var incomeItem in _incomesInfo.OtherBenefits)
                {
                    var incomesOtherJson = JsonConvert.SerializeObject(incomeItem);
                    var incomesOtherDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(incomesOtherJson);
                    doc = CreateDataXML(doc, incomesOtherJson, incomesOtherDictionary, IncomeOtherNames, false, false, incomeQty, "IncomesOther");
                    incomeQty++;
                }

                if (_incomesInfo.OtherBenefits.Count() == 0)
                {
                    var incomesOtherJson = JsonConvert.SerializeObject(new OtherBenefitDto() { });
                    var incomesOtherDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(incomesOtherJson);
                    doc = CreateDataXML(doc, incomesOtherJson, incomesOtherDictionary, IncomeOtherNames, false, false, incomeQty, "IncomesOther");
                }

                if (_incomesInfo.Last3IncomesList == null)
                {
                    _incomesInfo.Last3IncomesList = new List<Last3IncomesDto>() { new Last3IncomesDto() };
                }

                var Last3IncomesNames = typeof(Last3Incomes).GetRuntimeProperties();

                int last3IncomesQty = 1;

                foreach (var incomeItem in _incomesInfo.Last3IncomesList)
                {                    
                    var incomesSourceJson = JsonConvert.SerializeObject(incomeItem);
                    var incomesSourceDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(incomesSourceJson);
                    doc = CreateDataXML(doc, incomesSourceJson, incomesSourceDictionary, Last3IncomesNames, false, false, last3IncomesQty, "Last3Incomes");
                    last3IncomesQty++;
                }

                #endregion

                #region Financial Expenses Replacement (Part2)

                #region ChildCare

                var _childCare = await _financialExpensesAppService.GetChildCareAsync();

                if (_childCare == null || _childCare.Count()==0)
                {
                    _childCare = new List<ChildCareDto>() { new ChildCareDto() { Expense = "", Value = 0, UserId = userId} };
                }

                var dataNames = typeof(ChildCare).GetRuntimeProperties();

                int dataQty = 1;

                foreach (var item in _childCare)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "ChildCare");
                    dataQty++;
                }

                #endregion

                #region Health
                var _health = await _financialExpensesAppService.GetHealthExpensesAsync();

                if (_health == null || _health.Count() == 0)
                {
                    _health = new List<HealthDto>() { new HealthDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(Health).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _health)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "Health");
                    dataQty++;
                }

                #endregion

                #region HouseHold

                var _houseHold = await _financialExpensesAppService.GetHouseholdExpensesAsync();

                if (_houseHold == null || _houseHold.Count() == 0)
                {
                    _houseHold = new List<HouseholdDto>() { new HouseholdDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(Household).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _houseHold)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "HouseHold");
                    dataQty++;
                }

                #endregion

                #region Housing

                var _housing = await _financialExpensesAppService.GetHousingExpensesAsync();

                if (_housing == null || _housing.Count() == 0)
                {
                    _housing = new List<HousingDto>() { new HousingDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(Housing).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _housing)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "Housing");
                    dataQty++;
                }

                #endregion

                #region Monthly Deductions
                var _monthlyDeductions = await _financialExpensesAppService.GetMonthlyDeductionsAsync();

                if (_monthlyDeductions == null || _monthlyDeductions.Count() == 0 )
                {
                    _monthlyDeductions = new List<MonthlyDeductionsDto>() { new MonthlyDeductionsDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(MonthlyDeductions).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _monthlyDeductions)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "MonthlyDeductions");
                    dataQty++;
                }

                #endregion

                #region Other Expenses

                var _otherExpenses = await _financialExpensesAppService.GetOtherExpensesAsync();

                if (_otherExpenses == null || _otherExpenses.Count() == 0)
                {
                    _otherExpenses = new List<OtherExpensesDto>() { new OtherExpensesDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(OtherExpenses).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _otherExpenses)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "OtherExpenses");
                    dataQty++;
                }

                #endregion

                #region Personal Expenses

                var _personalExpenses = await _financialExpensesAppService.GetPersonalExpensesAsync();

                if (_personalExpenses == null || _personalExpenses.Count() == 0)
                {
                    _personalExpenses = new List<PersonalExpensesDto>() { new PersonalExpensesDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(PersonalExpenses).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _personalExpenses)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "PersonalExpenses");
                    dataQty++;
                }

                #endregion

                #region Transportation

                var _transportation = await _financialExpensesAppService.GetTransportationExpensesAsync();

                if (_transportation == null || _transportation.Count() == 0)
                {
                    _transportation = new List<TransportationDto>() { new TransportationDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(Transportation).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _transportation)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "Transportation");
                    dataQty++;
                }

                #endregion

                #region Utilities

                var _utilities = await _financialExpensesAppService.GetUtilitiesExpensesAsync();

                if (_utilities == null || _utilities.Count() == 0)
                {
                    _utilities = new List<UtilitiesDto>() { new UtilitiesDto() { Expense = "", Value = 0, UserId = userId } };
                }

                dataNames = typeof(Utilities).GetRuntimeProperties();

                dataQty = 1;

                foreach (var item in _utilities)
                {
                    var dataJson = JsonConvert.SerializeObject(item);
                    var dataDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(dataJson);
                    doc = CreateDataXML(doc, dataJson, dataDictionary, dataNames, false, false, dataQty, "Utilities");
                    dataQty++;
                }

                #endregion

                #endregion

                #region Financial Income Earners (Part3)

                //This Part needs to Create the Dictionary Properly

                var _earners = await _otherIncomeEarnersAppService.GetAsync();
                var EarnersNames = typeof(OtherIncomeEarners).GetRuntimeProperties();

                if (_earners == null)
                {
                    _earners = new OtherIncomeEarnersDto() { UserId = userId, PartnerWorksAt = (WorkAt)(-1), DoYouLiveAlone = true, PartnerPaymentFrequency = (PaymentFrequency)(-1) };
                }               

                var earnersJson = JsonConvert.SerializeObject(_earners);

                var earnersDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(earnersJson.ToString());

                doc = CreateDataXMLForOtherIncomes(doc, earnersJson, earnersDictionary, EarnersNames, 1, "IncomeEarners");


                #endregion

                #region Financial Assets (Part4)

                #region Assets In Out               

                var _assetsIO = await _assetsAppService.GetAssetsInOutOntarioAsync();
                var AssetsIONames = typeof(AssetsInOutOntario).GetRuntimeProperties();

                if (_assetsIO == null)
                {
                    _assetsIO = new AssetsInOutOntarioDto() { };
                }

                var assetsIOJson = JsonConvert.SerializeObject(_assetsIO);
                var assetsIODictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(assetsIOJson);

                doc = CreateDataXML(doc, assetsIOJson, assetsIODictionary, AssetsIONames, false, false, 1, "AssetsIO");
                                
                #endregion

                #region Lands
                var _lands = await _assetsAppService.GetLandsAsync();
                var LandsNames = typeof(Property).GetRuntimeProperties();
                int landQty = 1;

                if (_lands == null)
                {
                    _lands = new LandDto() { };
                    _lands.Properties = new List<PropertyDto>() { new PropertyDto() };
                }

                foreach (var landsItem in _lands.Properties)
                {
                    var landsJson = JsonConvert.SerializeObject(landsItem);
                    var landsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(landsJson);

                    doc = CreateDataXML(doc, landsJson, landsDictionary, LandsNames, false, false, landQty, "Lands");

                    landQty++;
                }
                #endregion

                #region House hold And Vehicles
                var _houseItems = await _assetsAppService.GetHouseholdsAndVehiclesAsync();
                var HouseItemsNames = typeof(HouseholdAndVehiclesDetails).GetRuntimeProperties();
                int houseQty = 1;

                if (_houseItems == null)
                {
                    _houseItems = new HouseholdAndVehiclesDto() { };
                    _houseItems.HouseholdAndVehiclesList = new List<HouseholdAndVehiclesDetailsDto>() { new HouseholdAndVehiclesDetailsDto() };
                }

                foreach (var houseItem in _houseItems.HouseholdAndVehiclesList)
                {
                    var housesJson = JsonConvert.SerializeObject(houseItem);
                    var housesDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(housesJson);

                    doc = CreateDataXML(doc, housesJson, housesDictionary, HouseItemsNames, false, false, houseQty, "HouseItems");

                    houseQty++;
                }

                #endregion

                #region Bank Account and Savings

                 var _bank = await _assetsAppService.GetBankAccountAsync();
                 var BankNames = typeof(BankAccountDetails).GetRuntimeProperties();
                 int bankQty = 1;

                if (_bank == null)
                {
                    _bank = new BankAccountDto() { };
                    _bank.BankAccounts = new List<BankAccountDetailsDto>() { new BankAccountDetailsDto() };
                }

                foreach (var bankItem in _bank.BankAccounts)
                 {
                     var bankJson = JsonConvert.SerializeObject(bankItem);
                     var bankDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(bankJson);

                     doc = CreateDataXML(doc, bankJson, bankDictionary, BankNames, false, false, bankQty, "Bank");

                     bankQty++;
                 }

                #endregion

                #region Life Insurance and Disability

                var _lifeInsurance = await _assetsAppService.GetLifeAndDisabilityAsync();
                var LifeInsuranceNames = typeof(LifeAndDisabilityDetails).GetRuntimeProperties();
                int lifeInsuranceQty = 1;

                if (_lifeInsurance == null)
                {
                    _lifeInsurance = new LifeAndDisabilityDto() { };
                    _lifeInsurance.LifeAndDisabilitiesList = new List<LifeAndDisabilityDetailsDto>() { new LifeAndDisabilityDetailsDto() };
                }

                foreach (var lifeItem in _lifeInsurance.LifeAndDisabilitiesList)
                {
                    var lifeInsuranceJson = JsonConvert.SerializeObject(lifeItem);
                    var lifeInsuranceDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(lifeInsuranceJson);

                    doc = CreateDataXML(doc, lifeInsuranceJson, lifeInsuranceDictionary, LifeInsuranceNames, false, false, lifeInsuranceQty, "LifeInsurance");

                    lifeInsuranceQty++;
                }

                #endregion

                #region Business Interests
                var _business = await _assetsAppService.GetBusinessAsync();
                var BusinessNames = typeof(BusinessDetails).GetRuntimeProperties();
                int businessQty = 1;

                if (_business == null)
                {
                    _business = new BusinessDto() { };
                    _business.BusinessList = new List<BusinessDetailsDto>() { new BusinessDetailsDto() };
                }

                foreach (var businessItem in _business.BusinessList)
                {
                    var businessJson = JsonConvert.SerializeObject(businessItem);
                    var businessDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(businessJson);

                    doc = CreateDataXML(doc, businessJson, businessDictionary, BusinessNames, false, false, businessQty, "Business");

                    businessQty++;
                }

                #endregion

                #region Money Owned to you

                var _money = await _assetsAppService.GetMoneyOwedAsync();
                var MoneyNames = typeof(MoneyOwedDetails).GetRuntimeProperties();
                int moneyQty = 1;

                if (_money == null)
                {
                    _money = new MoneyOwedDto() { };
                    _money.MoneyOwedList = new List<MoneyOwedDetailsDto>() { new MoneyOwedDetailsDto() };
                }

                foreach (var moneyItem in _money.MoneyOwedList)
                {
                    var moneyJson = JsonConvert.SerializeObject(moneyItem);
                    var moneyDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(moneyJson);

                    doc = CreateDataXML(doc, moneyJson, moneyDictionary, MoneyNames, false, false, moneyQty, "MoneyOwned");

                    moneyQty++;
                }

                #endregion

                #region Other Properties
                var _otherProperty = await _assetsAppService.GetOtherPropertyAsync();
                var OtherPropertiesNames = typeof(OtherPropertyDetails).GetRuntimeProperties();
                int otherPropertyQty = 1;

                if (_otherProperty == null)
                {
                    _otherProperty = new OtherPropertyDto() { };
                    _otherProperty.OtherPropertiesList = new List<OtherPropertyDetailsDto>() { new OtherPropertyDetailsDto() };
                }

                foreach (var otherItem in _otherProperty.OtherPropertiesList)
                {
                    var otherPropertyJson = JsonConvert.SerializeObject(otherItem);
                    var otherPropertyDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(otherPropertyJson);

                    doc = CreateDataXML(doc, otherPropertyJson, otherPropertyDictionary, OtherPropertiesNames, false, false, otherPropertyQty, "OtherProperties");

                    otherPropertyQty++;
                }
                #endregion

                #endregion

                #region Financial Liability (Part5)

                var _liability = await _liabilitiesAppService.GetAsync();
                var LiabilityNames = typeof(LiabilityDetails).GetRuntimeProperties();
                int liabilityQty = 1;

                if (_liability == null)
                {
                    _liability = new LiabilityDto() { };                     
                    _liability.Liabilities = new List<LiabilityDetailsDto>() { new LiabilityDetailsDto() };
                }

                foreach (var liabilityItem in _liability.Liabilities)
                {
                    var liabilityJson = JsonConvert.SerializeObject(liabilityItem);
                    var liabilityDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(liabilityJson);

                    doc = CreateDataXML(doc, liabilityJson, liabilityDictionary, LiabilityNames, false, false, liabilityQty, "Liabilities");

                    liabilityQty++;
                }
                
                #endregion

                #region Financial Other Properties, Debts and Liabilities (Part6)

                 var _otherLiability = await _liabilitiesOnMarriageAppService.GetAsync();
                 var OtherLiabilityNames = typeof(LiabilityOnMarriageDetails).GetRuntimeProperties();
                 int otherLiabilityQty = 1;

                 if (_otherLiability == null)
                 {
                    _otherLiability = new LiabilityOnMarriageDto() { };
                    _otherLiability.Liabilities = new List<LiabilityOnMarriageDetailsDto>() { new LiabilityOnMarriageDetailsDto() };
                 }

                 foreach (var otherLiabilityItem in _otherLiability.Liabilities)
                 {
                     var otherLiabilityJson = JsonConvert.SerializeObject(otherLiabilityItem);
                     var otherLiabilityDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(otherLiabilityJson);

                     doc = CreateDataXML(doc, otherLiabilityJson, otherLiabilityDictionary, OtherLiabilityNames, false, false, otherLiabilityQty, "LiabilitiesOnMarriage");

                     otherLiabilityQty++;
                 }

                #endregion

                #region Financial Excluded Properties (Part7)
                
                var _excludedProperties = await _excludePropertiesAppServices.GetAsync();
                var ExcludedPropertiesNames = typeof(ExcludedPropertyDetails).GetRuntimeProperties();
                int excludedPropertiesQty = 1;

                if (_excludedProperties == null)
                {
                    _excludedProperties = new ExcludedPropertyDto() { };
                    _excludedProperties.Properties = new List<ExcludedPropertyDetailsDto>() { new ExcludedPropertyDetailsDto() };
                }               

                foreach (var excludedPropertiesItem in _excludedProperties.Properties)
                {
                    var excludedPropertiesJson = JsonConvert.SerializeObject(excludedPropertiesItem);
                    var excludedPropertiesDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(excludedPropertiesJson);

                    doc = CreateDataXML(doc, excludedPropertiesJson, excludedPropertiesDictionary, ExcludedPropertiesNames, false, false, excludedPropertiesQty, "ExcludedProperties");

                    excludedPropertiesQty++;
                }
                
                #endregion

                #region Financial Disposed Properties (Part8)
                
                var _disposedProperties = await _disposedPropertyAppService.GetAsync();
                var DisposedPropertiesNames = typeof(DisposedPropertyDetails).GetRuntimeProperties();
                int disposedPropertiesQty = 1;

                if (_disposedProperties == null)
                {
                    _disposedProperties = new DisposedPropertyDto() { };
                    _disposedProperties.DisposedProperties = new List<DisposedPropertyDetailsDto>() { new DisposedPropertyDetailsDto() };
                }

                foreach (var disposedPropertiesItem in _disposedProperties.DisposedProperties)
                {
                    var disposedPropertiesJson = JsonConvert.SerializeObject(disposedPropertiesItem);
                    var disposedPropertiesDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(disposedPropertiesJson);

                    doc = CreateDataXML(doc, disposedPropertiesJson, disposedPropertiesDictionary, DisposedPropertiesNames, false, false, disposedPropertiesQty, "DisposedProperties");

                    disposedPropertiesQty++;
                }

                #endregion

                #region Child Support

                var _childResponsibleInfo = await _childSupportAppService.GetChildResponsibleAsync();
                
                var _childSupportNames = typeof(ChildResponsible).GetRuntimeProperties();

                if (_childResponsibleInfo == null)
                {
                    _childResponsibleInfo = new ChildResponsibleDto() {  };
                }
                
                var _childResponsibleDictionary = _childResponsibleInfo.ToDictionary();

                doc = CreateDataXMLForOtherIncomes(doc, "", _childResponsibleDictionary, _childSupportNames, 1, "ChildResponsible");
                
                var ChildDecisionNames = typeof(ChildDecisionsCheck).GetRuntimeProperties();

                var decisionForShared = new ChildDecisionsCheck() { };
                var decisionForRespondentOnly = new ChildDecisionsCheck() { };
                var decisionForApplicantOnly = new ChildDecisionsCheck() { };                

                if (_childResponsibleInfo.ChildDecisionsDetails != null)
                {
                    foreach (var decisionItem in _childResponsibleInfo.ChildDecisionsDetails)
                    {
                        //PlaceOfResidence
                        if (decisionItem.PlaceOfResidence == DecisionType.RespondentShared) { decisionForShared.PlaceOfResidence = "X"; }
                        if (decisionItem.PlaceOfResidence == DecisionType.ApplicantOnly) { decisionForApplicantOnly.PlaceOfResidence = "X"; }
                        if (decisionItem.PlaceOfResidence == DecisionType.RespondentOnly) { decisionForRespondentOnly.PlaceOfResidence = "X"; }

                        //Education
                        if (decisionItem.Education == DecisionType.RespondentShared) { decisionForShared.Education = "X"; }
                        if (decisionItem.Education == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Education = "X"; }
                        if (decisionItem.Education == DecisionType.RespondentOnly) { decisionForRespondentOnly.Education = "X"; }

                        //Extracurricular
                        if (decisionItem.Extracurricular == DecisionType.RespondentShared) { decisionForShared.Extracurricular = "X"; }
                        if (decisionItem.Extracurricular == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Extracurricular = "X"; }
                        if (decisionItem.Extracurricular == DecisionType.RespondentOnly) { decisionForRespondentOnly.Extracurricular = "X"; }

                        //Cultural
                        if (decisionItem.Cultural == DecisionType.RespondentShared) { decisionForShared.Cultural = "X"; }
                        if (decisionItem.Cultural == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Cultural = "X"; }
                        if (decisionItem.Cultural == DecisionType.RespondentOnly) { decisionForRespondentOnly.Cultural = "X"; }

                        //Spiritual
                        if (decisionItem.Spiritual == DecisionType.RespondentShared) { decisionForShared.Spiritual = "X"; }
                        if (decisionItem.Spiritual == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Spiritual = "X"; }
                        if (decisionItem.Spiritual == DecisionType.RespondentOnly) { decisionForRespondentOnly.Spiritual = "X"; }

                        //Associated
                        if (decisionItem.Associated == DecisionType.RespondentShared) { decisionForShared.Associated = "X"; }
                        if (decisionItem.Associated == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Associated = "X"; }
                        if (decisionItem.Associated == DecisionType.RespondentOnly) { decisionForRespondentOnly.Associated = "X"; }

                        //ShouldWork
                        if (decisionItem.ShouldWork == DecisionType.RespondentShared) { decisionForShared.ShouldWork = "X"; }
                        if (decisionItem.ShouldWork == DecisionType.ApplicantOnly) { decisionForApplicantOnly.ShouldWork = "X"; }
                        if (decisionItem.ShouldWork == DecisionType.RespondentOnly) { decisionForRespondentOnly.ShouldWork = "X"; }

                        //HealthRelated
                        if (decisionItem.HealthRelated == DecisionType.RespondentShared) { decisionForShared.HealthRelated = "X"; }
                        if (decisionItem.HealthRelated == DecisionType.ApplicantOnly) { decisionForApplicantOnly.HealthRelated = "X"; }
                        if (decisionItem.HealthRelated == DecisionType.RespondentOnly) { decisionForRespondentOnly.HealthRelated = "X"; }

                        //Consent
                        if (decisionItem.Consent == DecisionType.RespondentShared) { decisionForShared.Consent = "X"; }
                        if (decisionItem.Consent == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Consent = "X"; }
                        if (decisionItem.Consent == DecisionType.RespondentOnly) { decisionForRespondentOnly.Consent = "X"; }

                        //AnswerToNotice
                        if (decisionItem.AnswerToNotice == DecisionType.RespondentShared) { decisionForShared.AnswerToNotice = "X"; }
                        if (decisionItem.AnswerToNotice == DecisionType.ApplicantOnly) { decisionForApplicantOnly.AnswerToNotice = "X"; }
                        if (decisionItem.AnswerToNotice == DecisionType.RespondentOnly) { decisionForRespondentOnly.AnswerToNotice = "X"; }

                        //LegalProceeding
                        if (decisionItem.LegalProceeding == DecisionType.RespondentShared) { decisionForShared.LegalProceeding = "X"; }
                        if (decisionItem.LegalProceeding == DecisionType.ApplicantOnly) { decisionForApplicantOnly.LegalProceeding = "X"; }
                        if (decisionItem.LegalProceeding == DecisionType.RespondentOnly) { decisionForRespondentOnly.LegalProceeding = "X"; }

                        //TemporaryPerson
                        if (decisionItem.TemporaryPerson == DecisionType.RespondentShared) { decisionForShared.TemporaryPerson = "X"; }
                        if (decisionItem.TemporaryPerson == DecisionType.ApplicantOnly) { decisionForApplicantOnly.TemporaryPerson = "X"; }
                        if (decisionItem.TemporaryPerson == DecisionType.RespondentOnly) { decisionForRespondentOnly.TemporaryPerson = "X"; }

                        //ReceiveAnyService
                        if (decisionItem.ReceiveAnyService == DecisionType.RespondentShared) { decisionForShared.ReceiveAnyService = "X"; }
                        if (decisionItem.ReceiveAnyService == DecisionType.ApplicantOnly) { decisionForApplicantOnly.ReceiveAnyService = "X"; }
                        if (decisionItem.ReceiveAnyService == DecisionType.RespondentOnly) { decisionForRespondentOnly.ReceiveAnyService = "X"; }

                        //Other
                        if (decisionItem.Other == DecisionType.RespondentShared) { decisionForShared.Other = "X"; }
                        if (decisionItem.Other == DecisionType.ApplicantOnly) { decisionForApplicantOnly.Other = "X"; }
                        if (decisionItem.Other == DecisionType.RespondentOnly) { decisionForRespondentOnly.Other = "X"; }

                        //OtherDetails
                        decisionForShared.OtherDetails = decisionItem.OtherDetails;
                        decisionForApplicantOnly.OtherDetails = decisionItem.OtherDetails;
                        decisionForRespondentOnly.OtherDetails = decisionItem.OtherDetails;
                    }
                }                               

                var decisionsOptionsJson = JsonConvert.SerializeObject(decisionForShared);
                var decisionsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(decisionsOptionsJson);
                doc = CreateDataXML(doc, decisionsOptionsJson, decisionsDictionary, ChildDecisionNames, false, false, 1, "RespondentShared");

                decisionsOptionsJson = JsonConvert.SerializeObject(decisionForApplicantOnly);
                decisionsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(decisionsOptionsJson);
                doc = CreateDataXML(doc, decisionsOptionsJson, decisionsDictionary, ChildDecisionNames, false, false, 1, "ApplicantOnly");

                decisionsOptionsJson = JsonConvert.SerializeObject(decisionForRespondentOnly);
                decisionsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(decisionsOptionsJson);
                doc = CreateDataXML(doc, decisionsOptionsJson, decisionsDictionary, ChildDecisionNames, false, false, 1, "RespondentOnly");

                //ChildResponsible Details

                if (_childResponsibleInfo.ChildRespDetails == null || _childResponsibleInfo.ChildRespDetails.Count() == 0)
                {
                    _childResponsibleInfo.ChildRespDetails = new List<ChildResponsibleDetails>() { new ChildResponsibleDetails() {
                        Caregiver = 0,
                        ChildrenName = "",
                        Extracurricular = 0,
                        Health = 0,
                        MedicalInsurance = 0,
                        ParentCare = 0,
                        PostSecondarySchool = 0,
                        PrimarySchool = 0,
                        ChildrenId = 0,
                        ChildResponsibleId = _childResponsibleInfo.Id,
                        Id = 0
                    }};
                }

                if (_childResponsibleInfo.ChildRespDetails != null)
                {
                    var ChildDetailsNames = typeof(ChildResponsibleDetails).GetRuntimeProperties();
                    var ChildDetailsQty = 1;
                    var totalRows = 1;

                    var ChildExpenseNames = typeof(ChildExpenseData).GetRuntimeProperties();

                    double? caregiverTotal = 0;
                    double? parentCareTotal = 0;
                    double? medicalInsuranceTotal = 0;
                    double? healthTotal = 0;
                    double? primarySchoolTotal = 0;
                    double? postSecondarySchoolTotal = 0;
                    double? extracurricularTotal = 0;

                    foreach (var ChildDetailItem in _childResponsibleInfo.ChildRespDetails)
                    {
                        if (ChildDetailItem.ChildrenId == 0)
                        {
                            ChildDetailItem.ChildrenName = "";                            
                        }
                        else 
                        {
                            var _child = _childrenInformationRepository.GetByIdAsync(ChildDetailItem.ChildrenId).Result;
                            ChildDetailItem.ChildrenName = _child.FirstName + " "+ _child.MiddleName + " " + _child.LastName;
                        }                        
                        
                        var childRespDetailsJson = JsonConvert.SerializeObject(ChildDetailItem);
                        var childRespDetailsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(childRespDetailsJson);

                        doc = CreateDataXML(doc, childRespDetailsJson, childRespDetailsDictionary, ChildDetailsNames, false, false, 1, "ChildRespDetails"+ ChildDetailsQty);

                        var childExpenseItem = new ChildExpenseData() { };
                        childExpenseItem.ChildName = ChildDetailItem.ChildrenName;

                        var idx = 0;
                        foreach (var dataItem in ChildDetailsNames.ToList())
                        { 
                            switch (idx)
                            {                                
                                case 2: childExpenseItem.ExpenseAmount = ChildDetailItem.Caregiver; 
                                        caregiverTotal = caregiverTotal + ChildDetailItem.Caregiver;
                                    break;

                                case 3: childExpenseItem.ExpenseAmount = ChildDetailItem.ParentCare; 
                                        parentCareTotal = parentCareTotal + ChildDetailItem.ParentCare;
                                    break;

                                case 4: childExpenseItem.ExpenseAmount = ChildDetailItem.MedicalInsurance;
                                        medicalInsuranceTotal = medicalInsuranceTotal + ChildDetailItem.MedicalInsurance;
                                    break;

                                case 5: childExpenseItem.ExpenseAmount = ChildDetailItem.Health;
                                        healthTotal = healthTotal + ChildDetailItem.Health;
                                    break;

                                case 6: childExpenseItem.ExpenseAmount = ChildDetailItem.PrimarySchool;
                                        primarySchoolTotal = primarySchoolTotal + ChildDetailItem.PrimarySchool;
                                    break;

                                case 7: childExpenseItem.ExpenseAmount = ChildDetailItem.PostSecondarySchool;
                                        postSecondarySchoolTotal = postSecondarySchoolTotal + ChildDetailItem.PostSecondarySchool;
                                    break;

                                case 8: childExpenseItem.ExpenseAmount = ChildDetailItem.Extracurricular;
                                        extracurricularTotal = extracurricularTotal + ChildDetailItem.Extracurricular;
                                    break;
                                default:
                                    break;
                            }

                            if (idx >= 2 && idx <= 8) 
                            {
                                childExpenseItem.ExpenseName = _childSupportAppService.GetChildExpenseByColumnName(dataItem.Name).Result;

                                var childExpenseJson = JsonConvert.SerializeObject(childExpenseItem);
                                var childExpenseDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(childExpenseJson);
                                doc = CreateDataXML(doc, childExpenseJson, childExpenseDictionary, ChildExpenseNames, false, false, totalRows, "ChildExpenses");
                                totalRows++;
                            }
                            idx++;                            
                        }                        

                        ChildDetailsQty++;
                    }

                    if (ChildDetailsQty < 4) 
                    {
                        for (int i = ChildDetailsQty; i <= 4; i++)
                        {                            
                            var childRespDetails = new ChildResponsibleDetails() { };
                            var childRespDetailsJson = JsonConvert.SerializeObject(childRespDetails);
                            var childRespDetailsDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(childRespDetailsJson);

                            doc = CreateDataXML(doc, childRespDetailsJson, childRespDetailsDictionary, ChildDetailsNames, false, false, 1, "ChildRespDetails" + i);
                        }
                    }

                    var childExpenseTotal = new ChildResponsibleDetails() { 
                        Caregiver = caregiverTotal,
                        MedicalInsurance = medicalInsuranceTotal,
                        ParentCare = parentCareTotal,
                        Health = healthTotal,
                        PrimarySchool = primarySchoolTotal,
                        PostSecondarySchool = postSecondarySchoolTotal,
                        Extracurricular = extracurricularTotal,
                        ChildrenName = "",
                        ChildResponsibleId = 0,
                        ChildrenId = 0
                    };
                    var childExpenseTotalJson = JsonConvert.SerializeObject(childExpenseTotal);
                    var childExpenseTotalDictionary = JsonConvert.DeserializeObject<Dictionary<string, string>>(childExpenseTotalJson);
                    doc = CreateDataXML(doc, childExpenseTotalJson, childExpenseTotalDictionary, ChildDetailsNames, false, false, 1, "ChildExpensesTotal");
                }


                #endregion

                #region Claims Replacement
                //Claims Replacement
                var _claims = await _claimsAppService.GetClaimsDivorceAsync();
                var ClaimsNames = typeof(Claims).GetRuntimeProperties();

                if (_claims == null)
                {
                    _claims = new ClaimsDto() { };
                }                

                var claimsJson = JsonConvert.SerializeObject(_claims);
                var claimsDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(claimsJson);

                doc = CreateDataXMLForOtherIncomes(doc, "", claimsDictionary, ClaimsNames, 1, "Claims");

                #endregion

                #region OtherClaims Replacement
                
                var _otherClaims = await _otherClaimsAppService.GetOtherClaimsAsync();
                var OtherClaimsNames = typeof(OtherClaims).GetRuntimeProperties();

                if (_otherClaims == null)
                {
                    _otherClaims = new OtherClaimsDto() { };
                }

                var otherClaimsJson = JsonConvert.SerializeObject(_otherClaims);
                var otherClaimsDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(otherClaimsJson);

                doc = CreateDataXMLForOtherIncomes(doc, "", otherClaimsDictionary, OtherClaimsNames, 1, "OtherClaims");

                #endregion

                #region FamilyLaw Replacement
                
                var _familyLaw = await _familyLawAppService.GeFamilyLawAsync();
                var FamilyLawNames = typeof(FamilyLawAct).GetRuntimeProperties();

                if (_familyLaw == null)
                {
                    _familyLaw = new FamilyLawDto() { };
                }

                var familylawJson = JsonConvert.SerializeObject(_familyLaw);
                var familyLawDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(familylawJson);

                doc = CreateDataXMLForOtherIncomes(doc, "", familyLawDictionary, FamilyLawNames, 1, "FamilyLaw");

                #endregion

                #region Defence Replacement
                var _defence = await _defenceAppService.GetDefenceAsync();
                var DefenceNames = typeof(Defence).GetRuntimeProperties();

                if (_defence == null)
                {
                    _defence = new DefenceDto() { };
                }

                var defenceJson = JsonConvert.SerializeObject(_defence);
                var defenceDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(defenceJson);

                doc = CreateDataXMLForOtherIncomes(doc, "", defenceDictionary, DefenceNames, 1, "Defence");

                #endregion

                #region Family Property Replacement
                var _familyProperty = await _familyPropertyAppService.GetFamilyPropertyAsync();
                var FamilyPropertyNames = typeof(FamilyProperty).GetRuntimeProperties();

                if (_familyProperty == null)
                {
                    _familyProperty = new FamilyPropertyDto() { };
                }

                var familyPropertyJson = JsonConvert.SerializeObject(_familyProperty);
                var familyPropertyDictionary = JsonConvert.DeserializeObject<Dictionary<string, object>>(familyPropertyJson);

                doc = CreateDataXMLForOtherIncomes(doc, "", familyPropertyDictionary, FamilyPropertyNames, 1, "FamilyProperty");

                #endregion

                doc.Save(@FilePath + "/Data" + userId + ".xml");


                //Activate the UpdateFieldsOnOpen function to update all formulas
                using (WordprocessingDocument document = WordprocessingDocument.Open(@FilePath + "/" + userId + _doc.FileName.Trim(), true))
                {
                    DocumentSettingsPart settingsPart =
                        document.MainDocumentPart.GetPartsOfType<DocumentSettingsPart>().First();

                    // Create object to update fields on open
                    UpdateFieldsOnOpen updateFields = new UpdateFieldsOnOpen();
                    updateFields.Val = new DocumentFormat.OpenXml.OnOffValue(true);

                    // Insert object into settings part.
                    settingsPart.Settings.PrependChild<UpdateFieldsOnOpen>(updateFields);
                    settingsPart.Settings.Save();
                    
                    document.Close();
                }
                

                FileInfo templateDoc = new FileInfo(@FilePath + "/" + userId + _doc.FileName.Trim());
                FileInfo dataFile = new FileInfo(@FilePath + "/Data" + userId + ".xml");

                WmlDocument wmlDoc = new WmlDocument(templateDoc.FullName);
                XElement data = XElement.Load(dataFile.FullName);

                //RevisionAccepter.AcceptRevisions(wmlDoc);

                bool templateError;
                WmlDocument wmlAssembledDoc = DocumentAssembler.AssembleDocument(wmlDoc, data, out templateError);

                FileInfo assembledDoc = new FileInfo(@FilePath + "/" + userId + _doc.FileName.Trim());
                wmlAssembledDoc.SaveAs(assembledDoc.FullName);

                //File.Delete(@FilePath + "/Data" + userId + ".xml");
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }

            //Get User Subscription
            var subscription = await _subscriptionAppService.GetLastUserSubscription();
            //If User Subscription is OneTime then Insert Doc download attempt
            if (subscription.Type == "OneTime")
            {
                await _docSubscriptionAppService.AddDocSubscriptionAsync(
                    new DocSubscriptionDto() 
                    { 
                        UserId = userId, 
                        DocumentId = documentId, 
                        SubscriptionId = (long)subscription.SubscriptionId 
                    });
            }            

            if (outputFormat == "DOC")
            {
                return baseURL + @FilesFolder + "/" + userId + _doc.FileName.Trim();
            }
            else
            {
                var result = await _PdfDocuments.GetPdfDocument(baseURL + @FilesFolder + "/" + userId + _doc.FileName.Trim());
                File.Delete(@FilePath + "/" + userId + _doc.FileName.Trim());
                return result;
            }
        }

        public async Task<ICollection<DocumentTagsDto>> GetAllTags()
        {
            var tags = await _tagsRepository.GetAllListAsync();
            return this.ObjectMapper.Map<List<DocumentTagsDto>>(tags);
        }  
    }   
}
