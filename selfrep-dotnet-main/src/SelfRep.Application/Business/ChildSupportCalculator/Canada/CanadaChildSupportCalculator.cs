using System;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using FileHelpers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using SelfRep.Business.ChildSupportCalculator.Dto;

namespace SelfRep.Business.ChildSupportCalculator.Canada;

public class CanadaChildSupportCalculator
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;


    public CanadaChildSupportCalculator(
        IWebHostEnvironment environment,
        IConfiguration configuration)
    {
        _environment = environment;
        _configuration = configuration;
    }

    public static string GetProvinceFolderName(Province province) => province switch
    {
        Province.AB => "alberta",
        Province.BC => "british-columbia",
        Province.MB => "manitoba",
        Province.NB => "new-brunswick",
        Province.NL => "new-foundland-and-labrador",
        Province.NT => "northwest-territories",
        Province.NS => "nova-scotia",
        Province.NU => "nunavut",
        Province.ON => "ontario",
        Province.PE => "prince-edward-island",
        Province.QC => "quebec",
        Province.SK => "saskatchewan",
        Province.YT => "yukon",
        _ => throw new ArgumentOutOfRangeException(nameof(province), $"Not expected direction value: {province}"),
    };

    private static decimal DetermineAmmountToPay(decimal income, ChildSupportTableRecord record)
    {
        decimal value = 0;
        if (record != null)
        {
            if (income == record.MinAmount)
            {
                value = record.Basic;
            }
            else
            {
                var difference = income - record.OfIncomeOver;
                var additionalAmount = difference * record.Percentage / 100;
                value = record.Basic + additionalAmount;
            }
        }
        return value;
    }

    public async Task<CalculatorOutputDto> Calculate(CalculatorInputDto input)
    {
        try
        {
            decimal youNeedToPay = 0;
            decimal spouseNeedToPay = 0;
            // Reference: https://www.justice.gc.ca/eng/rp-pr/fl-lf/child-enfant/guide/step1-etap1.html
            // Step 1: Determine guidelines to apply (We are applying only federeal guideline)
            // Step 2: Determine how many children will be supported (this come from view)
            // Step 3: Determine the parenting time arrangement (this come from view)
            var amountOfChildrenInYourCustody = input.ChildrenCustody.Count(c => c == ChildCustody.You || c == ChildCustody.Shared);
            var amountOfChildrenInSpouseCustody = input.ChildrenCustody.Count(c => c == ChildCustody.Spouse || c == ChildCustody.Shared);
            // Step 4: Find the right table
            var yourTableData = await GetValueFromTable(input.YourResidence, amountOfChildrenInSpouseCustody);
            var yourRecord = yourTableData.SingleOrDefault(r => input.YourIncome >= r.MinAmount && input.YourIncome <= r.MaxAmount);
            var spouseTableData = await GetValueFromTable(input.SpouseResidence, amountOfChildrenInYourCustody);
            var spouseRecord = spouseTableData.SingleOrDefault(r => input.SpouseIncome >= r.MinAmount && input.SpouseIncome <= r.MaxAmount);
            // Step 5: Calculate annual income (this come from view)
            // Step 6: Find the table amount
            youNeedToPay = DetermineAmmountToPay(input.YourIncome, yourRecord);
            spouseNeedToPay = DetermineAmmountToPay(input.SpouseIncome, spouseRecord);
            var result = new CalculatorOutputDto();
            if (youNeedToPay > spouseNeedToPay)
            {
                var value = youNeedToPay - spouseNeedToPay;
                result.Message = string.Format(new CultureInfo("en-US"), "The child support amount you should pay would be {0:C} a month.", value);
            }
            else
            {
                var value = spouseNeedToPay - youNeedToPay;
                result.Message = string.Format(new CultureInfo("en-US"), "The child support amount your spouse should pay would be {0:C} a month.", value);
            }
            return await Task.Run(() => { return result; });
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            throw;
        }
    }

    private async Task<ChildSupportTableRecord[]> GetValueFromTable(Province province, int childCount)
    {
        try
        {
            if (childCount == 0)
            {
                return Enumerable.Empty<ChildSupportTableRecord>().ToArray();
            }
            var tablesPath = _configuration.GetValue<string>("App:ChildSupportTablesPath");
            var readerEngine = new FileHelperEngine<ChildSupportTableRecord>();
            var filepath = Path.Combine(_environment.WebRootPath, tablesPath, GetProvinceFolderName(province), $"{childCount}.csv");
            var tableData = readerEngine.ReadFile(filepath);
            return await Task.Run(() => { return tableData; });
        }
        catch (System.Exception ex)
        {
            Console.WriteLine(ex);
            throw;
        }
    }
}
