
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using Xunit;

namespace StudentManagementEFCore.Tests
{
    public class SeleniumTests
    {
        [Fact]
        public void StudentManagementApp_ShouldOpenInChrome()
        {
            using IWebDriver driver = new ChromeDriver();

            driver.Navigate().GoToUrl("http://localhost:5173");

            string heading = driver.FindElement(By.TagName("h1")).Text;

            Assert.Equal("Student Management System", heading);
        }
    }
}
