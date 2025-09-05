export class AppConsts {

    static remoteServiceBaseUrl: string;
    static appBaseUrl: string;
    static appBaseHref: string; // returns angular base-href parameter value if used during the publish

    static localeMappings: any = [];

    static readonly userManagement = {
        defaultAdminUserName: 'admin'
    };

    static readonly localization = {
        defaultLocalizationSourceName: 'SelfRep'
    };

    static readonly authorization = {
        encryptedAuthTokenName: 'enc_auth_token'
    };

    static readonly canadaProvinces: ProvinceOrState[] = [
        {
            code: 'AB',
            name: 'Alberta'
        },
        {
            code: 'BC',
            name: 'British Columbia'
        },
        {
            code: 'MB',
            name: 'Manitoba'
        },
        {
            code: 'NB',
            name: 'New Brunswick'
        },
        {
            code: 'NL',
            name: 'Newfoundland and Labrador'
        },
        {
            code: 'NT',
            name: 'Northwest Territories'
        },
        {
            code: 'NS',
            name: 'Nova Scotia'
        },
        {
            code: 'NU',
            name: 'Nunavut'
        },
        {
            code: 'ON',
            name: 'Ontario'
        },
        {
            code: 'PE',
            name: 'Prince Edward Island'
        },
        {
            code: 'QC',
            name: 'Quebec'
        },
        {
            code: 'SK',
            name: 'Saskatchewan'
        },
        {
            code: 'YT',
            name: 'Yukon'
        },
    ]
    static readonly unitedStatesProvinces: ProvinceOrState[] = [
        {
            code: 'AL',
            name: 'Alabama'
        },
        {
            code: 'AK',
            name: 'Alaska'
        },
        {
            code: 'AZ',
            name: 'Arizona'
        },
        {
            code: 'AR',
            name: 'Arkansas'
        },
        {
            code: 'CA',
            name: 'California'
        },
        {
            code: 'CO',
            name: 'Colorado'
        },
        {
            code: 'CT',
            name: 'Connecticut'
        },
        {
            code: 'DE',
            name: 'Delaware'
        },
        {
            code: 'DC',
            name: 'District of Columbia'
        },
        {
            code: 'FL',
            name: 'Florida'
        },
        {
            code: 'GA',
            name: 'Georgia'
        },
        {
            code: 'HI',
            name: 'Hawaii'
        },
        {
            code: 'ID',
            name: 'Idaho'
        },
        {
            code: 'IL',
            name: 'Illinois'
        },
        {
            code: 'IN',
            name: 'Indiana'
        },
        {
            code: 'IA',
            name: 'Iowa'
        },
        {
            code: 'KS',
            name: 'Kansas'
        },
        {
            code: 'KY',
            name: 'Kentucky'
        },
        {
            code: 'LA',
            name: 'Louisiana'
        },
        {
            code: 'ME',
            name: 'Maine'
        },
        {
            code: 'MD',
            name: 'Maryland'
        },
        {
            code: 'MA',
            name: 'Massachusetts'
        },
        {
            code: 'MI',
            name: 'Michigan'
        },
        {
            code: 'MN',
            name: 'Minnesota'
        },
        {
            code: 'MS',
            name: 'Mississippi'
        },
        {
            code: 'MO',
            name: 'Missouri'
        },
        {
            code: 'MT',
            name: 'Montana'
        },
        {
            code: 'NE',
            name: 'Nebraska'
        },
        {
            code: 'NV',
            name: 'Nevada'
        },
        {
            code: 'NH',
            name: 'New Hampshire'
        },
        {
            code: 'NJ',
            name: 'New Jersey'
        },
        {
            code: 'NM',
            name: 'New Mexico'
        },
        {
            code: 'NY',
            name: 'New York'
        },
        {
            code: 'North Carolina',
            name: 'NC'
        },
        {
            code: 'ND',
            name: 'North Dakota'
        },
        {
            code: 'OH',
            name: 'Ohio'
        },
        {
            code: 'OK',
            name: 'Oklahoma'
        },
        {
            code: 'OR',
            name: 'Oregon'
        },
        {
            code: 'PA',
            name: 'Pennsylvania'
        },
        {
            code: 'PR',
            name: 'Puerto Rico'
        },
        {
            code: 'RI',
            name: 'Rhode Island'
        },
        {
            code: 'SC',
            name: 'South Carolina'
        },
        {
            code: 'SD',
            name: 'South Dakota'
        },
        {
            code: 'TN',
            name: 'Tennessee'
        },
        {
            code: 'TX',
            name: 'Texas'
        },
        {
            code: 'UT',
            name: 'Utah'
        },
        {
            code: 'VT',
            name: 'Vermont'
        },
        {
            code: 'VA',
            name: 'Virginia'
        },
        {
            code: 'VI',
            name: 'Virgin Island'
        },
        {
            code: 'WA',
            name: 'Washington'
        },
        {
            code: 'WV',
            name: 'West Virginia'
        },
        {
            code: 'WI',
            name: 'Wisconsin'
        },
        {
            code: 'WY',
            name: 'Wyoming'
        }
    ]
    static readonly supportedCountries: Country[] = [
        {
            code: 'CA',
            name: 'Canada'
        },
        {
            code: 'US',
            name: 'United States'
        }
    ]

    // static emailRegex: RegExp = /\b[\w\.-]+@[\w\.-]+\.\w\b/gi;
    static emailRegex: RegExp = /\b[\w\.-]+@[\w\.-]+\.\w{2,4}\b/i;

    static usCanadaPhoneNumberRegex = /(?:\d{1}\s)?\(?(\d{3})\)?-?\s?(\d{3})-?\s?(\d{4})/gi;

    static stripePublicKey: string;
}

export interface ProvinceOrState {
    code: string;
    name: string;
}

export interface Country {
    code: string;
    name: string;
}
