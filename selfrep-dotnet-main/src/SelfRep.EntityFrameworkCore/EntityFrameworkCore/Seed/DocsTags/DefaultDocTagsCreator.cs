using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models;

namespace SelfRep.EntityFrameworkCore.Seed.DocsTags
{
    public class DefaultDocTagsCreator
    {
        private readonly SelfRepDbContext _context;

        public DefaultDocTagsCreator(SelfRepDbContext context)
        {
            _context = context;
        }

        public void Create()
        {
            CreateDocTags();
        }

        private void CreateDocTags()
        {
            Dictionary<string, string> docTagsDict = new Dictionary<string, string>();
            docTagsDict.Add("applicant", "Applicant");
            docTagsDict.Add("respondent", "Respondent");
            docTagsDict.Add("cohabitation", "Cohabitation prenuptial agreement");
            docTagsDict.Add("divorces", "Divorces");
            docTagsDict.Add("separation", "Separation agreement");
            docTagsDict.Add("child", "Child support");
            docTagsDict.Add("custody", "Custody access issues");            
            docTagsDict.Add("spousal", "Spousal support/Alimony");
            docTagsDict.Add("married", "Married");
            docTagsDict.Add("unmarried", "Unmarried");
            docTagsDict.Add("property", "Property Issues");
            docTagsDict.Add("onemonth", "First Monthly payment");
            docTagsDict.Add("twomonth", "Second Monthly payment");
            docTagsDict.Add("threemonth", "Third Monthly payment");

            foreach (var item in docTagsDict)
            {
                AddIfNotExists(item.Key, item.Value);
                _context.SaveChanges();
            }
        }

        private void AddIfNotExists(string columnName, string docTag)
        {
            var docTagsFound = _context.DocumentTags.IgnoreQueryFilters().FirstOrDefault(x => x.Value == columnName);
            if (docTagsFound == null)
                _context.Add(new DocumentTags() { Value = columnName, Description = docTag });
        }
    }
}
