using System.Collections;
using System.Collections.Generic;
using DocumentFormat.OpenXml.Spreadsheet;

namespace SelfRep
{
    public class AppConsts
    {
        /// <summary>
        /// Default pass phrase for SimpleStringCipher decrypt/encrypt operations
        /// </summary>
        public const string DefaultPassPhrase = "gsKxGZ012HLL3MI5";
        //public Dictionary<string,string> SupportedCountries = new Dictionary<string, string>()
        //{
        //    { "CA", "Canada" },
        //    { "US", "United States" },
        //};
        Dictionary<string, string> unitedStatesProvinces = new Dictionary<string, string>() {
                    { "AL", "Alabama" },
                    { "AK", "Alaska" },
                    { "AZ", "Arizona" },
                    { "AR", "Arkansas" },
                    { "CA", "California" },
                    { "CO", "Colorado" },
                    { "CT", "Connecticut" },
                    { "DE", "Delaware" },
                    { "DC", "District of Columbia" },
                    { "FL", "Florida" },
                    { "GA", "Georgia" },
                    { "HI", "Hawaii" },
                    { "ID", "Idaho" },
                    { "IL", "Illinois" },
                    { "IN", "Indiana" },
                    { "IA", "Iowa" },
                    { "KS", "Kansas" },
                    { "KY", "Kentucky" },
                    { "LA", "Louisiana" },
                    { "ME", "Maine" },
                    { "MD", "Maryland" },
                    { "MA", "Massachusetts" },
                    { "MI", "Michigan" },
                    { "MN", "Minnesota" },
                    { "MS", "Mississippi" },
                    { "MO", "Missouri" },
                    { "MT", "Montana" },
                    { "NE", "Nebraska" },
                    { "NV", "Nevada" },
                    { "NH", "New Hampshire" },
                    { "NJ", "New Jersey" },
                    { "NM", "New Mexico" },
                    { "NY", "New York" },
                    { "NC", "North Carolina" },
                    { "ND", "North Dakota" },
                    { "OH", "Ohio" },
                    { "OK", "Oklahoma" },
                    { "OR", "Oregon" },
                    { "PA", "Pennsylvania" },
                    { "PR", "Puerto Rico" },
                    { "RI", "Rhode Island" },
                    { "SC", "South Carolina" },
                    { "SD", "South Dakota" },
                    { "TN", "Tennessee" },
                    { "TX", "Texas" },
                    { "UT", "Utah" },
                    { "VT", "Vermont" },
                    { "VA", "Virginia" },
                    { "VI", "Virgin Island" },
                    { "WA", "Washington" },
                    { "WV", "West Virginia" },
                    { "WI", "Wisconsin" },
                    { "WY", "Wyoming" },
                    };



        Dictionary<string, string> canadaProvinces = new Dictionary<string, string>() {
                    { "AB", "Alberta" },
                    { "BC", "British Columbia" },
                    { "MB", "Manitoba" },
                    { "NB", "New Brunswick" },
                    { "NL", "Newfoundland and Labrador" },
                    { "NT", "Northwest Territories" },
                    { "NS", "Nova Scotia" },
                    { "NU", "Nunavut" },
                    { "ON", "Ontario" },
                    { "PE", "Prince Edward Island" },
                    { "QC", "Quebec" },
                    { "SK", "Saskatchewan" },
                    { "YT", "Yukon" },
                    };

        public Dictionary<string, string> GetProvinces(string country)
        {
                return (country == "US") ? unitedStatesProvinces : canadaProvinces;
        }
    }
}

