using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using SelfRep.Business.ChildSupportCalculator.Canada;
using SelfRep.Business.ChildSupportCalculator.Dto;

namespace SelfRep.Business.ChildSupportCalculator
{
    public class ChildSupportCalculatorAppService : SelfRepAppServiceBase, IChildSupportCalculatorAppService
    {
        private readonly IWebHostEnvironment _environment;
        private readonly IConfiguration _configuration;

        public string baseURL;

        public ChildSupportCalculatorAppService(
            IWebHostEnvironment environment,
            IConfiguration configuration) : base()
        {
            _environment = environment;
            _configuration = configuration;

            baseURL = _configuration.GetValue<string>("App:ServerRootAddress");
        }

        public async Task<CalculatorOutputDto> Calculate(CalculatorInputDto input)
        {
            try
            {
                // TODO: Include logic for US calculator using a factory pattern.
                var calculator = new CanadaChildSupportCalculator(_environment, _configuration);
                var result = calculator.Calculate(input);
                return await Task.Run(() => { return result; });
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }
    }
}

