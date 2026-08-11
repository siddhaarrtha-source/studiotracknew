export interface CountryCode {
  code: string;       // e.g. '+91'
  country: string;    // e.g. 'India'
  flag: string;       // e.g. '🇮🇳'
  iso: string;        // e.g. 'IN'
  format?: string;    // placeholder e.g. '98765 43210'
}

export const GLOBAL_COUNTRY_CODES: CountryCode[] = [
  { code: '+91', country: 'India', flag: '🇮🇳', iso: 'IN', format: '98765 43210' },
  { code: '+1', country: 'United States', flag: '🇺🇸', iso: 'US', format: '(555) 000-0000' },
  { code: '+1', country: 'Canada', flag: '🇨🇦', iso: 'CA', format: '(555) 000-0000' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧', iso: 'GB', format: '7123 456789' },
  { code: '+971', country: 'United Arab Emirates', flag: '🇦🇪', iso: 'AE', format: '50 123 4567' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬', iso: 'SG', format: '8123 4567' },
  { code: '+61', country: 'Australia', flag: '🇦🇺', iso: 'AU', format: '412 345 678' },
  { code: '+49', country: 'Germany', flag: '🇩🇪', iso: 'DE', format: '151 23456789' },
  { code: '+33', country: 'France', flag: '🇫🇷', iso: 'FR', format: '6 12 34 56 78' },
  { code: '+81', country: 'Japan', flag: '🇯🇵', iso: 'JP', format: '90-1234-5678' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦', iso: 'SA', format: '50 123 4567' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾', iso: 'MY', format: '12-345 6789' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩', iso: 'ID', format: '812-3456-7890' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷', iso: 'BR', format: '(11) 91234-5678' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦', iso: 'ZA', format: '82 123 4567' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬', iso: 'NG', format: '803 123 4567' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷', iso: 'KR', format: '10-1234-5678' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽', iso: 'MX', format: '55 1234 5678' },
  { code: '+34', country: 'Spain', flag: '🇪🇸', iso: 'ES', format: '612 34 56 78' },
  { code: '+39', country: 'Italy', flag: '🇮🇹', iso: 'IT', format: '312 345 6789' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱', iso: 'NL', format: '6 12345678' },
  { code: '+92', country: 'Pakistan', flag: '🇵🇰', iso: 'PK', format: '300 1234567' },
  { code: '+880', country: 'Bangladesh', flag: '🇧🇩', iso: 'BD', format: '1712-345678' },
  { code: '+94', country: 'Sri Lanka', flag: '🇱🇰', iso: 'LK', format: '71 234 5678' },
  { code: '+977', country: 'Nepal', flag: '🇳🇵', iso: 'NP', format: '984-1234567' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭', iso: 'PH', format: '917 123 4567' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳', iso: 'VN', format: '90 123 4567' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭', iso: 'TH', format: '81 234 5678' },
  { code: '+20', country: 'Egypt', flag: '🇪🇬', iso: 'EG', format: '10 1234 5678' },
  { code: '+90', country: 'Turkey', flag: '🇹🇷', iso: 'TR', format: '501 234 56 78' },
  { code: '+7', country: 'Kazakhstan', flag: '🇰🇿', iso: 'KZ', format: '701 123 4567' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹', iso: 'PT', format: '912 345 678' },
  { code: '+48', country: 'Poland', flag: '🇵🇱', iso: 'PL', format: '512 345 678' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭', iso: 'CH', format: '78 123 45 67' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪', iso: 'SE', format: '70 123 45 67' },
  { code: '+47', country: 'Norway', flag: '🇳🇴', iso: 'NO', format: '412 34 567' },
  { code: '+353', country: 'Ireland', flag: '🇮🇪', iso: 'IE', format: '83 123 4567' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿', iso: 'NZ', format: '21 123 4567' },
  { code: '+968', country: 'Oman', flag: '🇴🇲', iso: 'OM', format: '9123 4567' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦', iso: 'QA', format: '3312 3456' },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼', iso: 'KW', format: '9123 4567' },
  { code: '+973', country: 'Bahrain', flag: '🇧🇭', iso: 'BH', format: '3912 3456' }
];

export const DEFAULT_COUNTRY_CODE = GLOBAL_COUNTRY_CODES[0]; // India (+91)
