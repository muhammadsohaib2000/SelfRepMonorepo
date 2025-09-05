using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models.ChildSupport;

namespace SelfRep.EntityFrameworkCore.Seed.ChildExpensesSeed;

public class DefaultChildExpensesCreator
{
    private readonly SelfRepDbContext _context;
    public DefaultChildExpensesCreator(SelfRepDbContext context)
    {
        _context = context;
    }

    public void Create()
    {
        CreateChildExpenses();
    }

    private void CreateChildExpenses()
    {

        Dictionary<string, string> childExpensesDict = new Dictionary<string, string>();
        childExpensesDict.Add("Caregiver", "Child Care Expenses");
        childExpensesDict.Add("ParentCare", "Parent's Portion of Day Care Costs");
        childExpensesDict.Add("MedicalInsurance", "Medical and/or Dental Insurance Premiums");
        childExpensesDict.Add("Health", "Health-related Expenses");
        childExpensesDict.Add("PrimarySchool", "Extraordinary Primary/Secondary School Expenses");
        childExpensesDict.Add("PostSecondarySchool", "Expenses for Post-Secondary Education");
        childExpensesDict.Add("Extracurricular", "Extraordinary Expenses for Extracurricular Activities");

        foreach (var item in childExpensesDict)
        {
            AddIfNotExists(item.Key, item.Value);
            _context.SaveChanges();
        }       
    }

    private void AddIfNotExists(string columnName, string childExpense)
        {
            var childExpenseFound = _context.ChildExpenses.IgnoreQueryFilters().FirstOrDefault(x => x.ColumnName == columnName);
            if (childExpenseFound == null)
                _context.Add( new ChildExpenses() { ColumnName = columnName, Expense = childExpense });
        }
    }

