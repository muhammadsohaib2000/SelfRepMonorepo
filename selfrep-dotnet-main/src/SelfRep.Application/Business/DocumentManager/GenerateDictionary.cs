using System.Collections.Generic;
using System.Reflection;
using SelfRep.Models.ChildSupport;

namespace SelfRep.Business.DocumentManager
{
    public static class ReflectionExtensions
    {
        public static Dictionary<string, object> ToDictionary(this object obj)
        {
            if (obj == null)
                return null;

            var dictionary = new Dictionary<string, object>();
            foreach (PropertyInfo property in obj.GetType().GetProperties(BindingFlags.Instance | BindingFlags.Public))
            {
                object value = property.GetValue(obj);

                if (value is IList<ChildResponsibleDetails> detailsList)
                {
                    var detailsDictList = new List<Dictionary<string, object>>();
                    foreach (var detail in detailsList)
                    {
                        detailsDictList.Add(detail.ToDictionary());
                    }
                    dictionary[property.Name] = detailsDictList;
                }
                else if (value is IList<ChildDecisions> decisionsList)
                {
                    var decisionsDictList = new List<Dictionary<string, object>>();
                    foreach (var decision in decisionsList)
                    {
                        decisionsDictList.Add(decision.ToDictionary());
                    }
                    dictionary[property.Name] = decisionsDictList;
                }
                else
                {
                    dictionary[property.Name] = value;
                }
            }
            return dictionary;
        }
    }
}
