using System.Threading.Tasks;
using SelfRep.Models.TokenAuth;
using SelfRep.Web.Controllers;
using Shouldly;
using Xunit;

namespace SelfRep.Web.Tests.Controllers
{
    public class HomeController_Tests: SelfRepWebTestBase
    {
        [Fact]
        public async Task Index_Test()
        {
            await AuthenticateAsync(null, new AuthenticateModel
            {
                UserNameOrEmailAddress = "admin",
                Password = "123qwe"
            });

            //Act
            var response = await GetResponseAsStringAsync(
                GetUrl<HomeController>(nameof(HomeController.Index))
            );

            //Assert
            response.ShouldNotBeNullOrEmpty();
        }
    }
}
