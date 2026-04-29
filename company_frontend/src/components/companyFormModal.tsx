"use client";
import React, { useState, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import DefaultAnimation from "./layout/DefaultAnimation";
import {
  Form,
  Input,
  Select,
  Checkbox,
  Button,
  Modal,
  message,
} from "antd";
import moment from "moment";
import dayjs, { Dayjs } from "dayjs";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import 'antd/dist/reset.css';
import ReCAPTCHA from "react-google-recaptcha"
import axios from "axios";
import Image from "next/image";

interface CompanyFormProps {
  isOpen: boolean;
  onClose: () => void;
  selectedType: string; // "Partner" or "Partner Portal"
}

interface CompanyFormData {
  first_name?: string;
  last_name?: string;
  email?: string;
  mobile_number?: string;
  fix_number?: string;
  dob?: string;
  sex?: string;
  role?: string;
  other_role?: string;
  street?: string;
  house_number?: string;
  city?: string;
  postal_code?: string;
  country_of_residence?: string;
  nationality?: string;
  accept_age?: boolean;
  company_name?: string;
  company_director?: string;
  company_address?: string;
  company_nation?: string;
  company_city?: string;
  registration_number?: string;
  incorporation_date?: string;
  accept_terms?: boolean;
  company_domain?: string;
  username?: string;
  password?: string;
  confirm_password?: string;
  email_verified?: boolean;
}

const CompanyFormModal: React.FC<CompanyFormProps> = ({
  isOpen,
  onClose,
  selectedType,
}) => {
  const formRef = useRef<HTMLDivElement | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [selectedDob, setSelectedDob] = useState<Dayjs | null>(null);
  const [ageValid, setAgeValid] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CompanyFormData>({});
  const [detectedCountry, setDetectedCountry] = useState<string>("us");
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);
  const [selectedCompanyNation, setSelectedCompanyNation] = useState<string>("");
  const [recaptchaEnabled, setRecaptchaEnabled] = useState<boolean>(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // Email verification states
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailCode, setEmailCode] = useState("");
  const [emailCodeLoading, setEmailCodeLoading] = useState(false);



  // Username validation function
  const validateUsername = async (username: string) => {
    if (!username || username.length < 6) return;

    try {
      const response = await axios.post('/api/auth/check-username', { username });
      if (!response.data.available) {
        form.setFields([{
          name: 'username',
          errors: ['Username is already taken']
        }]);
      } else {
        form.setFields([{
          name: 'username',
          errors: []
        }]);
      }
    } catch (error) {
      console.error('Username validation error:', error);
    }
  };

  // Check if all required fields are filled (without showing errors)
  const checkAllFieldsFilled = React.useCallback(() => {
    const formValues = form.getFieldsValue();

    // Personal Information validation
    if (!formValues.first_name || !formValues.last_name || !formValues.email ||
      !formValues.mobile_number || !formValues.street || !formValues.house_number ||
      !formValues.city || !formValues.postal_code || !formValues.dob ||
      !formValues.sex || !formValues.role || !formValues.country_of_residence ||
      !formValues.nationality || !formValues.accept_age) {
      return false;
    }

    // Check if role is "Other" and other_role is filled
    if (formValues.role === 'Other' && !formValues.other_role) {
      return false;
    }

    // Company Information validation (only if email is verified)
    if (emailVerified) {
      if (!formValues.company_name || !formValues.company_director || !formValues.company_address ||
        !formValues.company_nation || !formValues.company_city || !formValues.registration_number ||
        !formValues.incorporation_date) {
        return false;
      }
    }

    // Account Information validation
    if (!formValues.username || !formValues.password || !formValues.confirm_password ||
      !formValues.accept_terms) {
      return false;
    }

    return true;
  }, [form, emailVerified]);

  // Validate all required fields before reCAPTCHA
  const validateAllRequiredFields = () => {
    const formValues = form.getFieldsValue();
    const errors: { name: string; errors: string[] }[] = [];

    // Personal Information validation
    if (!formValues.first_name) {
      errors.push({ name: 'first_name', errors: ['Please enter your first name'] });
    }
    if (!formValues.last_name) {
      errors.push({ name: 'last_name', errors: ['Please enter your last name'] });
    }
    if (!formValues.email) {
      errors.push({ name: 'email', errors: ['Please enter your email address'] });
    }
    if (!formValues.mobile_number) {
      errors.push({ name: 'mobile_number', errors: ['Please enter your mobile number'] });
    }
    if (!formValues.street) {
      errors.push({ name: 'street', errors: ['Please enter your street'] });
    }
    if (!formValues.country_of_residence) {
      errors.push({ name: 'country_of_residence', errors: ['Please select your country of residence'] });
    }
    if (!formValues.nationality) {
      errors.push({ name: 'nationality', errors: ['Please select your nationality'] });
    }
    if (!formValues.accept_age) {
      errors.push({ name: 'accept_age', errors: ['Please confirm you are over 18 years of age'] });
    }

    // Company Information validation (only if email is verified)
    if (emailVerified) {
      if (!formValues.company_name) {
        errors.push({ name: 'company_name', errors: ['Please enter the company name'] });
      }
      if (!formValues.company_director) {
        errors.push({ name: 'company_director', errors: ['Please enter the director name'] });
      }
      if (!formValues.company_address) {
        errors.push({ name: 'company_address', errors: ['Please enter the company address'] });
      }
      if (!formValues.company_nation) {
        errors.push({ name: 'company_nation', errors: ['Please select the company nation'] });
      }
      if (!formValues.company_city) {
        errors.push({ name: 'company_city', errors: ['Please select the company city'] });
      }
      if (!formValues.registration_number) {
        errors.push({ name: 'registration_number', errors: ['Please enter the registration number'] });
      }
      if (!formValues.incorporation_date) {
        errors.push({ name: 'incorporation_date', errors: ['Please select the incorporation date'] });
      }
    }

    // Account Information validation
    if (!formValues.username) {
      errors.push({ name: 'username', errors: ['Please enter a username'] });
    }
    if (!formValues.password) {
      errors.push({ name: 'password', errors: ['Please enter a password'] });
    }
    if (!formValues.confirm_password) {
      errors.push({ name: 'confirm_password', errors: ['Please confirm your password'] });
    }
    if (!formValues.accept_terms) {
      errors.push({ name: 'accept_terms', errors: ['Please accept the terms and conditions'] });
    }

    // Set all errors at once
    if (errors.length > 0) {
      form.setFields(errors);
      return false;
    }

    return true;
  };

  // Email verification functions
  const sendEmailVerification = async () => {
    // Validate all required fields before email verification
    const requiredFields = [
      'first_name',
      'last_name',
      'street',
      'house_number',
      'city',
      'postal_code',
      'mobile_number',
      'dob',
      'sex',
      'role',
      'country_of_residence',
      'nationality',
      'email'
    ];

    // Check if role is "Other" and add other_role to validation
    const role = form.getFieldValue('role');
    if (role === 'Other') {
      requiredFields.push('other_role');
    }

    // Validate all required fields
    const validationErrors: { name: string; errors: string[] }[] = [];

    for (const fieldName of requiredFields) {
      const fieldValue = form.getFieldValue(fieldName);

      if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
        let errorMessage = '';

        switch (fieldName) {
          case 'first_name':
            errorMessage = 'Please enter your first name';
            break;
          case 'last_name':
            errorMessage = 'Please enter your last name';
            break;
          case 'street':
            errorMessage = 'Please enter your street';
            break;
          case 'house_number':
            errorMessage = 'Please enter your house number';
            break;
          case 'city':
            errorMessage = 'Please enter your city';
            break;
          case 'postal_code':
            errorMessage = 'Please enter your postal code';
            break;
          case 'mobile_number':
            errorMessage = 'Please enter your mobile number';
            break;
          case 'dob':
            errorMessage = 'Please select your date of birth';
            break;
          case 'role':
            errorMessage = 'Please select your role';
            break;
          case 'other_role':
            errorMessage = 'Please specify your role';
            break;
          case 'country_of_residence':
            errorMessage = 'Please enter your country of residence';
            break;
          case 'nationality':
            errorMessage = 'Please select your nationality';
            break;
          case 'email':
            errorMessage = 'Please enter your email address';
            break;
          default:
            errorMessage = `Please fill in ${fieldName.replace(/_/g, ' ')}`;
        }

        validationErrors.push({
          name: fieldName,
          errors: [errorMessage]
        });
      }
    }

    // If there are validation errors, show them and return
    if (validationErrors.length > 0) {
      form.setFields(validationErrors);
      messageApi.error('Please fill in all required fields before sending verification code');
      return;
    }

    // Validate email format
    const email = form.getFieldValue('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      form.setFields([{
        name: 'email',
        errors: ['Please enter a valid email address']
      }]);
      return;
    }

    try {
      setEmailCodeLoading(true);
      const response = await axios.post('/api/verification/send-email', { email });

      if (response.data.success) {
        setEmailVerificationSent(true);
        // Clear any previous errors
        form.setFields([{
          name: 'email',
          errors: []
        }]);
        // Show success message
        messageApi.success('Verification code sent to your email');
      } else {
        form.setFields([{
          name: 'email',
          errors: [response.data.message || 'Failed to send verification code']
        }]);
      }
    } catch (error: unknown) {
      console.error('Email verification error:', error);

      // Handle specific error cases
      if (error && typeof error === 'object' && 'response' in error &&
        error.response && typeof error.response === 'object' && 'status' in error.response) {
        if (error.response.status === 400) {
          // This could be duplicate email or other validation errors
          const responseData = error.response as { data?: { message?: string } };
          const errorMessage = responseData.data?.message || 'Failed to send verification code';
          form.setFields([{
            name: 'email',
            errors: [errorMessage]
          }]);
        } else {
          // Network or server errors
          form.setFields([{
            name: 'email',
            errors: ['Failed to send verification code. Please try again.']
          }]);
        }
      } else {
        // Generic error handling
        form.setFields([{
          name: 'email',
          errors: ['Failed to send verification code. Please try again.']
        }]);
      }
    } finally {
      setEmailCodeLoading(false);
    }
  };

  const verifyEmailCode = () => {
    const email = form.getFieldValue('email');
    if (!emailCode) {
      form.setFields([{
        name: 'email_code',
        errors: ['Please enter the verification code']
      }]);
      return;
    }

    setEmailCodeLoading(true);
    axios.post('/api/verification/verify-email', {
      email,
      code: emailCode
    })
      .then(response => {
        if (response.data.success) {
          setEmailVerified(true);
          // Clear any previous errors
          form.setFields([{
            name: 'email_code',
            errors: []
          }]);
          messageApi.success('Email verified successfully!');
        } else {
          form.setFields([{
            name: 'email_code',
            errors: [response.data.message || 'Invalid verification code']
          }]);
        }
      })
      .catch((error: unknown) => {
        console.error('Email verification error:', error);

        // Handle specific error cases
        if (error && typeof error === 'object' && 'response' in error &&
          error.response && typeof error.response === 'object' && 'status' in error.response) {
          if (error.response.status === 400) {
            // This could be invalid code or other validation errors
            const responseData = error.response as { data?: { message?: string } };
            const errorMessage = responseData.data?.message || 'Invalid verification code';
            form.setFields([{
              name: 'email_code',
              errors: [errorMessage]
            }]);
          } else {
            // Network or server errors
            form.setFields([{
              name: 'email_code',
              errors: ['Failed to verify email. Please try again.']
            }]);
          }
        } else {
          // Generic error handling
          form.setFields([{
            name: 'email_code',
            errors: ['Failed to verify email. Please try again.']
          }]);
        }
      })
      .finally(() => {
        setEmailCodeLoading(false);
      });
  };

  // Role options for company form
  const roleOptions = [
    { value: "Owner", label: "Owner" },
    { value: "Director", label: "Director" },
    { value: "Other", label: "Other" }
  ];

  // Nationalities list
  const nationalities = [
    "Afghan", "Albanian", "Algerian", "Andorran", "Angolan", "Antiguans", "Argentinean", "Armenian", "Australian", "Austrian", "Azerbaijani",
    "Bahamian", "Bahraini", "Bangladeshi", "Barbadian", "Belarusian", "Belgian", "Belizean", "Beninese", "Bhutanese", "Bolivian", "Bosnian", "Botswanan", "Brazilian", "Bruneian", "Bulgarian", "Burkinabe", "Burundian",
    "Cambodian", "Cameroonian", "Canadian", "Cape Verdean", "Central African", "Chadian", "Chilean", "Chinese", "Colombian", "Comoran", "Congolese", "Costa Rican", "Croatian", "Cuban", "Cypriot", "Czech",
    "Danish", "Djibouti", "Dominican", "Dutch",
    "East Timorese", "Ecuadorean", "Egyptian", "Emirian", "Equatorial Guinean", "Eritrean", "Estonian", "Ethiopian",
    "Fijian", "Filipino", "Finnish", "French",
    "Gabonese", "Gambian", "Georgian", "German", "Ghanaian", "Greek", "Grenadian", "Guatemalan", "Guinea-Bissauan", "Guinean", "Guyanese",
    "Haitian", "Herzegovinian", "Honduran", "Hungarian",
    "I-Kiribati", "Icelander", "Indian", "Indonesian", "Iranian", "Iraqi", "Irish", "Israeli", "Italian", "Ivorian",
    "Jamaican", "Japanese", "Jordanian",
    "Kazakhstani", "Kenyan", "Kittian and Nevisian", "Kuwaiti", "Kyrgyz",
    "Laotian", "Latvian", "Lebanese", "Liberian", "Libyan", "Liechtensteiner", "Lithuanian", "Luxembourger",
    "Macedonian", "Malagasy", "Malawian", "Malaysian", "Maldivan", "Malian", "Maltese", "Marshallese", "Mauritanian", "Mauritian", "Mexican", "Micronesian", "Moldovan", "Monacan", "Mongolian", "Moroccan", "Mosotho", "Motswana", "Mozambican", "Namibian", "Nauruan", "Nepalese", "New Zealander", "Ni-Vanuatu", "Nicaraguan", "Nigerian", "Nigerien", "North Korean", "Northern Irish", "Norwegian",
    "Omani",
    "Pakistani", "Palauan", "Panamanian", "Papua New Guinean", "Paraguayan", "Peruvian", "Polish", "Portuguese",
    "Qatari",
    "Romanian", "Russian", "Rwandan",
    "Saint Lucian", "Salvadoran", "Samoan", "San Marinese", "Sao Tomean", "Saudi", "Scottish", "Senegalese", "Serbian", "Seychellois", "Sierra Leonean", "Singaporean", "Slovakian", "Slovenian", "Solomon Islander", "Somali", "South African", "South Korean", "Spanish", "Sri Lankan", "Sudanese", "Surinamer", "Swazi", "Swedish", "Swiss", "Syrian",
    "Taiwanese", "Tajik", "Tanzanian", "Thai", "Togolese", "Tongan", "Trinidadian or Tobagonian", "Tunisian", "Turkish", "Tuvaluan",
    "Ugandan", "Ukrainian", "Uruguayan", "Uzbekistani",
    "Venezuelan", "Vietnamese",
    "Welsh", "Yemenite",
    "Zambian", "Zimbabwean"
  ];

  // Countries list for company nation field
  const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
    "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
    "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic", "Czechia",
    "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic",
    "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
    "Fiji", "Finland", "France",
    "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
    "Haiti", "Honduras", "Hungary",
    "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
    "Jamaica", "Japan", "Jordan",
    "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
    "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
    "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
    "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
    "Oman",
    "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
    "Qatar",
    "Republic of the Congo", "Romania", "Russia", "Rwanda",
    "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
    "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "United States of America", "Uruguay", "Uzbekistan",
    "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
    "Yemen",
    "Zambia", "Zimbabwe"
  ];

  // Cities mapping for each country
  const citiesByCountry: { [key: string]: string[] } = {
    "Italy": ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Catania", "Venice", "Verona", "Messina", "Padua", "Trieste", "Brescia", "Parma", "Taranto", "Prato", "Modena"],
    "United Kingdom": ["London", "Birmingham", "Leeds", "Glasgow", "Sheffield", "Bradford", "Edinburgh", "Liverpool", "Manchester", "Bristol", "Wakefield", "Cardiff", "Coventry", "Nottingham", "Leicester", "Sunderland", "Belfast", "Newcastle", "Brighton", "Hull"],
    "United States": ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose", "Austin", "Jacksonville", "Fort Worth", "Columbus", "Charlotte", "San Francisco", "Indianapolis", "Seattle", "Denver", "Washington"],
    "Germany": ["Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt", "Stuttgart", "Düsseldorf", "Dortmund", "Essen", "Leipzig", "Bremen", "Dresden", "Hannover", "Nuremberg", "Duisburg", "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Mannheim"],
    "France": ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes", "Reims", "Le Havre", "Saint-Étienne", "Toulon", "Angers", "Grenoble", "Dijon", "Nîmes", "Saint-Denis"],
    "Spain": ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "Málaga", "Murcia", "Palma", "Las Palmas", "Bilbao", "Alicante", "Córdoba", "Valladolid", "Vigo", "Gijón", "L'Hospitalet", "A Coruña", "Vitoria-Gasteiz", "Granada", "Elche"],
    "Canada": ["Toronto", "Montreal", "Vancouver", "Calgary", "Edmonton", "Ottawa", "Winnipeg", "Quebec City", "Hamilton", "Kitchener", "London", "Victoria", "Halifax", "Oshawa", "Windsor", "Saskatoon", "St. Catharines", "Regina", "St. John's", "Kelowna"],
    "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Newcastle", "Canberra", "Sunshine Coast", "Central Coast", "Wollongong", "Hobart", "Geelong", "Townsville", "Cairns", "Darwin", "Toowoomba", "Ballarat", "Bendigo", "Albury-Wodonga"],
    "Japan": ["Tokyo", "Yokohama", "Osaka", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Kyoto", "Kawasaki", "Saitama", "Hiroshima", "Sendai", "Chiba", "Kitakyushu", "Sakai", "Niigata", "Hamamatsu", "Kumamoto", "Sagamihara", "Shizuoka"],
    "China": ["Shanghai", "Beijing", "Guangzhou", "Shenzhen", "Chengdu", "Tianjin", "Chongqing", "Nanjing", "Wuhan", "Xi'an", "Hangzhou", "Dongguan", "Foshan", "Jinan", "Dalian", "Qingdao", "Zhengzhou", "Kunming", "Harbin", "Suzhou"],
    "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Surat", "Jaipur", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal", "Visakhapatnam", "Pimpri-Chinchwad", "Patna", "Vadodara"],
    "Brazil": ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza", "Belo Horizonte", "Manaus", "Curitiba", "Recife", "Porto Alegre", "Belém", "Goiânia", "Guarulhos", "Campinas", "São Luís", "São Gonçalo", "Maceió", "Duque de Caxias", "Natal", "Teresina"],
    "Russia": ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg", "Kazan", "Nizhny Novgorod", "Chelyabinsk", "Samara", "Omsk", "Rostov-on-Don", "Ufa", "Krasnoyarsk", "Perm", "Voronezh", "Volgograd", "Krasnodar", "Saratov", "Tyumen", "Tolyatti", "Izhevsk"],
    "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana", "Ciudad Juárez", "León", "Zapopan", "Nezahualcóyotl", "Guadalupe", "Acapulco", "Tlalnepantla", "Chihuahua", "Mérida", "Naucalpan", "San Luis Potosí", "Aguascalientes", "Hermosillo", "Saltillo", "Mexicali"],
    "Netherlands": ["Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven", "Tilburg", "Groningen", "Almere", "Breda", "Nijmegen", "Enschede", "Haarlem", "Arnhem", "Zaanstad", "Amersfoort", "Apeldoorn", "Hoofddorp", "Maastricht", "Leiden", "Dordrecht"],
    "Belgium": ["Brussels", "Antwerp", "Ghent", "Charleroi", "Liège", "Bruges", "Namur", "Leuven", "Mons", "Aalst", "Mechelen", "La Louvière", "Kortrijk", "Hasselt", "Ostend", "Tournai", "Genk", "Seraing", "Roeselare", "Verviers"],
    "Switzerland": ["Zurich", "Geneva", "Basel", "Bern", "Lausanne", "Winterthur", "Lucerne", "St. Gallen", "Lugano", "Biel", "Thun", "Köniz", "La Chaux-de-Fonds", "Fribourg", "Schaffhausen", "Chur", "Neuchâtel", "Vernier", "Uster", "Sion"],
    "Sweden": ["Stockholm", "Gothenburg", "Malmö", "Uppsala", "Västerås", "Örebro", "Linköping", "Helsingborg", "Jönköping", "Norrköping", "Lund", "Umeå", "Gävle", "Borås", "Södertälje", "Eskilstuna", "Karlstad", "Halmstad", "Växjö", "Sundsvall"],
    "Norway": ["Oslo", "Bergen", "Trondheim", "Stavanger", "Drammen", "Fredrikstad", "Kristiansand", "Sandnes", "Tromsø", "Sarpsborg", "Skien", "Ålesund", "Sandefjord", "Bodø", "Moss", "Haugesund", "Arendal", "Hamar", "Ytrebygda", "Lillehammer"],
    "Denmark": ["Copenhagen", "Aarhus", "Odense", "Aalborg", "Esbjerg", "Randers", "Kolding", "Horsens", "Vejle", "Roskilde", "Herning", "Silkeborg", "Næstved", "Fredericia", "Viborg", "Køge", "Holstebro", "Taastrup", "Slagelse", "Hillerød"],
    "Finland": ["Helsinki", "Espoo", "Tampere", "Vantaa", "Oulu", "Turku", "Jyväskylä", "Lahti", "Kuopio", "Pori", "Kouvola", "Joensuu", "Lappeenranta", "Hämeenlinna", "Vaasa", "Seinäjoki", "Rovaniemi", "Mikkeli", "Kotka", "Salò"]
  };

  // Country to ISO code mapping
  const countryToIso: { [key: string]: string } = {
    "Afghanistan": "af", "Albania": "al", "Algeria": "dz", "Andorra": "ad", "Angola": "ao", "Antigua and Barbuda": "ag", "Argentina": "ar", "Armenia": "am", "Australia": "au", "Austria": "at", "Azerbaijan": "az",
    "Bahamas": "bs", "Bahrain": "bh", "Bangladesh": "bd", "Barbados": "bb", "Belarus": "by", "Belgium": "be", "Belize": "bz", "Benin": "bj", "Bhutan": "bt", "Bolivia": "bo", "Bosnia and Herzegovina": "ba", "Botswana": "bw", "Brazil": "br", "Brunei": "bn", "Bulgaria": "bg", "Burkina Faso": "bf", "Burundi": "bi",
    "Cabo Verde": "cv", "Cambodia": "kh", "Cameroon": "cm", "Canada": "ca", "Central African Republic": "cf", "Chad": "td", "Chile": "cl", "China": "cn", "Colombia": "co", "Comoros": "km", "Congo": "cg", "Costa Rica": "cr", "Croatia": "hr", "Cuba": "cu", "Cyprus": "cy", "Czech Republic": "cz", "Czechia": "cz",
    "Democratic Republic of the Congo": "cd", "Denmark": "dk", "Djibouti": "dj", "Dominica": "dm", "Dominican Republic": "do",
    "Ecuador": "ec", "Egypt": "eg", "El Salvador": "sv", "Equatorial Guinea": "gq", "Eritrea": "er", "Estonia": "ee", "Eswatini": "sz", "Ethiopia": "et",
    "Fiji": "fj", "Finland": "fi", "France": "fr",
    "Gabon": "ga", "Gambia": "gm", "Georgia": "ge", "Germany": "de", "Ghana": "gh", "Greece": "gr", "Grenada": "gd", "Guatemala": "gt", "Guinea": "gn", "Guinea-Bissau": "gw", "Guyana": "gy",
    "Haiti": "ht", "Honduras": "hn", "Hungary": "hu",
    "Iceland": "is", "India": "in", "Indonesia": "id", "Iran": "ir", "Iraq": "iq", "Ireland": "ie", "Israel": "il", "Italy": "it", "Ivory Coast": "ci",
    "Jamaica": "jm", "Japan": "jp", "Jordan": "jo",
    "Kazakhstan": "kz", "Kenya": "ke", "Kiribati": "ki", "Kuwait": "kw", "Kyrgyzstan": "kg",
    "Laos": "la", "Latvia": "lv", "Lebanon": "lb", "Lesotho": "ls", "Liberia": "lr", "Libya": "ly", "Liechtenstein": "li", "Lithuania": "lt", "Luxembourg": "lu",
    "Madagascar": "mg", "Malawi": "mw", "Malaysia": "my", "Maldives": "mv", "Mali": "ml", "Malta": "mt", "Marshall Islands": "mh", "Mauritania": "mr", "Mauritius": "mu", "Mexico": "mx", "Micronesia": "fm", "Moldova": "md", "Monaco": "mc", "Mongolia": "mn", "Montenegro": "me", "Morocco": "ma", "Mozambique": "mz", "Myanmar": "mm",
    "Namibia": "na", "Nauru": "nr", "Nepal": "np", "Netherlands": "nl", "New Zealand": "nz", "Nicaragua": "ni", "Niger": "ne", "Nigeria": "ng", "North Korea": "kp", "North Macedonia": "mk", "Norway": "no",
    "Oman": "om",
    "Pakistan": "pk", "Palau": "pw", "Palestine": "ps", "Panama": "pa", "Papua New Guinea": "pg", "Paraguay": "py", "Peru": "pe", "Philippines": "ph", "Poland": "pl", "Portugal": "pt",
    "Qatar": "qa",
    "Republic of the Congo": "cg", "Romania": "ro", "Russia": "ru", "Rwanda": "rw",
    "Saint Kitts and Nevis": "kn", "Saint Lucia": "lc", "Saint Vincent and the Grenadines": "vc", "Samoa": "ws", "San Marino": "sm", "Sao Tome and Principe": "st", "Saudi Arabia": "sa", "Senegal": "sn", "Serbia": "rs", "Seychelles": "sc", "Sierra Leone": "sl", "Singapore": "sg", "Slovakia": "sk", "Slovenia": "si", "Solomon Islands": "sb", "Somalia": "so", "South Africa": "za", "South Korea": "kr", "South Sudan": "ss", "Spain": "es", "Sri Lanka": "lk", "Sudan": "sd", "Suriname": "sr", "Sweden": "se", "Switzerland": "ch", "Syria": "sy",
    "Taiwan": "tw", "Tajikistan": "tj", "Tanzania": "tz", "Thailand": "th", "Timor-Leste": "tl", "Togo": "tg", "Tonga": "to", "Trinidad and Tobago": "tt", "Tunisia": "tn", "Turkey": "tr", "Turkmenistan": "tm", "Tuvalu": "tv",
    "Uganda": "ug", "Ukraine": "ua", "United Arab Emirates": "ae", "United Kingdom": "gb", "United States": "us", "United States of America": "us", "Uruguay": "uy", "Uzbekistan": "uz",
    "Vanuatu": "vu", "Vatican City": "va", "Venezuela": "ve", "Vietnam": "vn",
    "Yemen": "ye",
    "Zambia": "zm", "Zimbabwe": "zw"
  };

  // Function to get country name from ISO code
  const getCountryNameFromCode = (code: string): string | null => {
    for (const [countryName, isoCode] of Object.entries(countryToIso)) {
      if (isoCode.toLowerCase() === code.toLowerCase()) {
        return countryName;
      }
    }
    return null;
  };

  // Handle company nation change
  const handleCompanyNationChange = (nation: string) => {
    const isoCode = countryToIso[nation];
    if (isoCode) {
      console.log(`Company nation changed to: ${nation}, ISO code: ${isoCode}`);
    } else {
      console.warn(`No ISO code found for company nation: ${nation}`);
    }

    // Update selected company nation and clear company city
    setSelectedCompanyNation(nation);
    form.setFieldsValue({ company_city: "" });
  };

  // Detect user's location based on IP address
  const detectUserLocation = React.useCallback(async () => {
    try {
      setIsDetectingLocation(true);

      // Use reliable free IP geolocation service
      const services = [
        'https://ipapi.co/json/',
        'https://api.ipify.org?format=json',
        'https://httpbin.org/ip'
      ];

      let countryCode = "us"; // Default fallback
      let detectedCity = ""; // Default city

      for (const service of services) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

          const response = await fetch(service, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
            },
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (response.ok) {
            const data = await response.json();

            // Handle different response formats from different services
            if (data.country_code) {
              countryCode = data.country_code.toLowerCase();
              // Try to get city from the same response
              if (data.city) {
                detectedCity = data.city;
              }
              break;
            } else if (data.countryCode) {
              countryCode = data.countryCode.toLowerCase();
              if (data.city) {
                detectedCity = data.city;
              }
              break;
            } else if (data.country_code2) {
              countryCode = data.country_code2.toLowerCase();
              if (data.city) {
                detectedCity = data.city;
              }
              break;
            } else if (data.ip) {
              // If we only get IP, try to get country and city from ipapi.co with the IP
              try {
                const geoResponse = await fetch(`https://ipapi.co/${data.ip}/json/`, {
                  method: 'GET',
                  headers: { 'Accept': 'application/json' },
                  signal: controller.signal,
                });
                if (geoResponse.ok) {
                  const geoData = await geoResponse.json();
                  if (geoData.country_code) {
                    countryCode = geoData.country_code.toLowerCase();
                    if (geoData.city) {
                      detectedCity = geoData.city;
                    }
                    break;
                  }
                }
              } catch {
                console.log('Failed to get country from IP');
              }
            }
          }
        } catch {
          console.log(`Service ${service} failed, trying next...`);
          continue;
        }
      }

      setDetectedCountry(countryCode);

      // If we detected a city, set it in both company and personal city fields
      if (detectedCity) {
        form.setFieldsValue({
          company_city: detectedCity,
          city: detectedCity // Also set the personal city field
        });
        console.log(`Detected city: ${detectedCity}`);
      }

      // Set the detected country in both company nation and personal country fields
      const countryName = getCountryNameFromCode(countryCode);
      if (countryName) {
        form.setFieldsValue({
          company_nation: countryName,
          country_of_residence: countryName // Also set the personal country field
        });
        setSelectedCompanyNation(countryName);
        console.log(`Detected company nation: ${countryName}`);
      }

      console.log(`Detected country code: ${countryCode}`);
    } catch (error) {
      console.error('Error detecting user location:', error);
      setDetectedCountry("us"); // Fallback to US
    } finally {
      setIsDetectingLocation(false);
    }
  }, []);

  // Detect location when component mounts
  React.useEffect(() => {
    if (isOpen) {
      detectUserLocation();
      // Scroll to top when modal opens
      scrollToTop();
    }
  }, [isOpen, detectUserLocation]);

  // Monitor form changes to enable/disable reCAPTCHA
  React.useEffect(() => {
    const checkFields = () => {
      const allFieldsFilled = checkAllFieldsFilled();
      setRecaptchaEnabled(allFieldsFilled);
    };

    // Check fields initially
    checkFields();

    // Set up interval to check fields periodically
    const interval = setInterval(checkFields, 1000);

    return () => clearInterval(interval);
  }, [emailVerified, checkAllFieldsFilled]);

  // Scroll to top when step changes
  React.useEffect(() => {
    if (isOpen) {
      scrollToTop();
    }
  }, [currentStep, isOpen]);

  const handleClose = () => {
    // Reset form state when closing
    form.resetFields();
    setRecaptchaToken(null);
    setSelectedDob(null);
    setAgeValid(false);
    setCurrentStep(1);
    setFormData({});
    setDetectedCountry("us");
    setIsDetectingLocation(true);
    setEmailVerificationSent(false);
    setEmailVerified(false);
    setEmailCode("");
    setEmailCodeLoading(false);
    setIsTermsModalOpen(false);
    onClose();
  };

  // Calculate age from date of birth
  const calculateAge = (birthDate: Dayjs | moment.Moment | null): number => {
    if (!birthDate) return 0;

    let birthMoment: moment.Moment;
    if (dayjs.isDayjs(birthDate)) {
      birthMoment = moment(birthDate.format('YYYY-MM-DD'));
    } else if (moment.isMoment(birthDate)) {
      birthMoment = birthDate;
    } else {
      birthMoment = moment(birthDate);
    }

    const today = moment();
    const age = today.diff(birthMoment, 'years');
    return age;
  };

  // Handle age checkbox change
  const handleAgeCheckboxChange = () => {
    if (!selectedDob) {
      form.setFields([{
        name: 'dob',
        errors: ['Please select your date of birth first']
      }]);
      return false;
    }

    const age = calculateAge(selectedDob);
    if (age < 18) {
      form.setFields([{
        name: 'accept_age',
        errors: [`You are ${age} years old. You must be at least 18 years old to register.`]
      }]);
      setAgeValid(false);
      return false;
    } else {
      setAgeValid(true);
      // Clear any previous errors
      form.setFields([{
        name: 'dob',
        errors: []
      }, {
        name: 'accept_age',
        errors: []
      }]);
      return true;
    }
  };

  const handleRecaptchaChange = (token: string | null) => {
    setRecaptchaToken(token);
    // Clear any visual error indicators
    const recaptchaElement = document.querySelector('.g-recaptcha');
    if (recaptchaElement) {
      recaptchaElement.classList.remove('border-red-500', 'border-2');
    }
  };

  // Send welcome email after successful company registration
  const sendWelcomeEmail = async (companyData: CompanyFormData) => {
    try {
      // Debug: Log the company data to see what we're working with
      console.log('Company data for welcome email:', companyData);

      // Map the fields to match backend expectations
      const welcomeEmailData = {
        email: companyData.email,
        firstName: companyData.first_name || '',
        lastName: companyData.last_name || '',
        companyName: companyData.company_name || '',
        role: companyData.role || 'Business',
        formType: 'Standard' // Default value since form_type is not in CompanyFormData
      };

      console.log('Sending company welcome email data:', welcomeEmailData);

      await axios.post('/api/email/send-company-welcome', welcomeEmailData);
      console.log('Company welcome email sent successfully');
    } catch (error) {
      console.error('Failed to send company welcome email:', error);
      // Don't show error to user as this is not critical
    }
  };

  const handleRecaptchaExpired = () => {
    setRecaptchaToken(null);
    messageApi.warning("reCAPTCHA has expired. Please complete it again.");
  };

  // Scroll to top function
  const scrollToTop = () => {
    // Try multiple selectors to ensure we scroll the right container
    const formContainer = document.querySelector('.company-form-modal .overflow-y-auto') ||
      document.querySelector('.company-form-modal') ||
      document.querySelector('.ant-modal-content');
    if (formContainer) {
      console.log('Scrolling company form to top, container:', formContainer);
      // Use requestAnimationFrame for immediate scrolling after DOM update
      requestAnimationFrame(() => {
        formContainer.scrollTo({ top: 0, behavior: 'auto' });
        console.log('Company form scrolled to top');
      });
    } else {
      console.log('No scrollable container found for company form');
    }
  };

  // Handle step navigation
  const handleNextStep = (values: Record<string, unknown>) => {
    if (!recaptchaToken) {
      // Add a visual indicator for reCAPTCHA requirement
      const recaptchaElement = document.querySelector('.g-recaptcha');
      if (recaptchaElement) {
        recaptchaElement.classList.add('border-red-500', 'border-2');
        setTimeout(() => {
          recaptchaElement.classList.remove('border-red-500', 'border-2');
        }, 3000);
      }
      messageApi.error('Please complete the reCAPTCHA verification');
      return;
    }

    if (!emailVerified) {
      form.setFields([{
        name: 'email',
        errors: ['Please verify your email address before proceeding']
      }]);
      return;
    }

    setFormData(values as CompanyFormData);
    setCurrentStep(2);

    // Scroll to top immediately after step change
    scrollToTop();
  };

  const handlePrevStep = () => {
    setCurrentStep(1);

    // Scroll to top immediately after step change
    scrollToTop();
  };

  const handleSubmit = () => {
    setLoading(true);
    messageApi.loading({
      content: "Submitting company registration...",
      key: "companyloading",
    });

    // Ensure email is properly formatted and preserved
    const email = formData.email?.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      messageApi.error("Please enter a valid email address");
      setLoading(false);
      return;
    }

    // Prepare data for backend API
    const companyData = {
      // Personal Information
      first_name: formData.first_name,
      last_name: formData.last_name,
      street: formData.street,
      house_number: formData.house_number,
      city: formData.city,
      postal_code: formData.postal_code,
      mobile_number: formData.mobile_number,
      fix_number: formData.fix_number || undefined,
      dob: formData.dob || undefined,
      sex: formData.sex,
      role: formData.role,
      other_role: formData.other_role || undefined,
      country_of_residence: formData.country_of_residence,
      nationality: formData.nationality,
      email: email, // Use the validated email
      accept_age: formData.accept_age || false,

      // Company Information
      company_name: formData.company_name,
      company_director: formData.company_director,
      company_address: formData.company_address,
      company_nation: formData.company_nation,
      company_city: formData.company_city,
      registration_number: formData.registration_number,
      incorporation_date: formData.incorporation_date,
      company_domain: formData.company_domain || undefined,
      accept_terms: formData.accept_terms || false,

      // Account Information
      username: formData.username,
      password: formData.password,
      email_verified: emailVerified,

      // Form type
      form_type: selectedType,

      // reCAPTCHA token
      recaptchaToken: recaptchaToken
    };

    // Debug: Log the original email value to ensure it's preserved
    console.log('Original email from form:', formData.email);
    console.log('Email type:', typeof formData.email);
    console.log('Email length:', formData.email?.length);
    console.log('Sending company data:', companyData);

    axios.post(`/api/auth/company-signup`, companyData, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    })
      .then(response => {
        const data = response.data;

        if (data.success) {
          messageApi.success({
            content: "Company registration completed successfully!",
            duration: 0,
            key: "companyloading",
          });

          // Send welcome email
          console.log('Full company registration response data:', data);
          console.log('Company data structure:', companyData);
          console.log('Company data keys:', Object.keys(companyData));
          // Extract only the properties that match CompanyFormData interface
          const welcomeEmailData: CompanyFormData = {
            first_name: companyData.first_name,
            last_name: companyData.last_name,
            email: companyData.email,
            mobile_number: companyData.mobile_number,
            fix_number: companyData.fix_number,
            dob: companyData.dob,
            sex: companyData.sex,
            role: companyData.role,
            other_role: companyData.other_role,
            street: companyData.street,
            house_number: companyData.house_number,
            city: companyData.city,
            postal_code: companyData.postal_code,
            country_of_residence: companyData.country_of_residence,
            nationality: companyData.nationality,
            accept_age: companyData.accept_age,
            company_name: companyData.company_name,
            company_director: companyData.company_director,
            company_address: companyData.company_address,
            company_nation: companyData.company_nation,
            company_city: companyData.company_city,
            registration_number: companyData.registration_number,
            incorporation_date: companyData.incorporation_date,
            accept_terms: companyData.accept_terms,
            company_domain: companyData.company_domain,
            username: companyData.username,
            password: companyData.password,
            email_verified: companyData.email_verified
          };
          sendWelcomeEmail(welcomeEmailData);
          // Show message that welcome email was sent
          setTimeout(() => {
            messageApi.success({
              content: "📧 Welcome email sent to your inbox!",
              duration: 4,
              key: "company-welcome-email",
            });
          }, 1000);

          setTimeout(() => {
            form.resetFields();
            setRecaptchaToken(null);
            setSelectedDob(null);
            setAgeValid(false);
            setCurrentStep(1);
            setFormData({});
            messageApi.destroy();
            onClose();
          }, 4000);
        } else {
          messageApi.error({
            content: data.message || "Registration failed. Please try again.",
            duration: 8,
            key: "companyloading",
          });
        }
      })
      .catch(error => {
        console.error('Company registration error:', error);
        let errorMessage = "Registration failed. Please try again.";

        if (error.code === 'ECONNABORTED') {
          errorMessage = "Request timeout. Please check your connection and try again.";
        } else if (error.response) {
          errorMessage = error.response.data?.message ||
            error.response.data?.error ||
            `Server error: ${error.response.status}`;
        } else if (error.request) {
          errorMessage = "Network error. Please check your connection and try again.";
        }

        messageApi.error({
          content: errorMessage,
          duration: 8,
          key: "companyloading",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onFinish = (values: Record<string, unknown>) => {
    if (!recaptchaToken) {
      // Add a visual indicator for reCAPTCHA requirement
      const recaptchaElement = document.querySelector('.g-recaptcha');
      if (recaptchaElement) {
        recaptchaElement.classList.add('border-red-500', 'border-2');
        setTimeout(() => {
          recaptchaElement.classList.remove('border-red-500', 'border-2');
        }, 3000);
      }
      messageApi.error("Please complete the reCAPTCHA verification");
      return;
    }

    if (!emailVerified) {
      form.setFields([{
        name: 'email',
        errors: ['Please verify your email address before proceeding']
      }]);
      return;
    }

    // Move to review step
    handleNextStep(values);
  };

  // Review step component
  const ReviewStep = () => {
    const formatDate = (dateString: string) => {
      return moment(dateString).format('MMMM DD, YYYY');
    };

    const formatPhone = (phone: string | undefined) => {
      if (!phone) return 'N/A';
      return phone.startsWith('+') ? phone : `+${phone}`;
    };

    return (
      <div className="review-step">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Review Your Information</h3>
          <p className="text-sm text-gray-600 mb-6">Please review all the information below before submitting your registration.</p>

          {/* Personal Information Review */}
          <div className="mb-6">
            <h4 className="text-md font-semibold text-gray-700 mb-3">Personal Information</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Name:</span>
                  <p className="text-gray-800">{formData.first_name} {formData.last_name}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Email:</span>
                  <p className="text-gray-800">{formData.email}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Mobile Number:</span>
                  <p className="text-gray-800">{formatPhone(formData.mobile_number)}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Fix Number:</span>
                  <p className="text-gray-800">{formData.fix_number ? formatPhone(formData.fix_number) : 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Date of Birth:</span>
                  <p className="text-gray-800">{formData.dob ? formatDate(formData.dob) : 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Sex:</span>
                  <p className="text-gray-800">{formData.sex ? formData.sex.charAt(0).toUpperCase() + formData.sex.slice(1) : 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Role:</span>
                  <p className="text-gray-800">{formData.role}{formData.other_role ? ` - ${formData.other_role}` : ''}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Nationality:</span>
                  <p className="text-gray-800">{formData.nationality}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Country of Residence:</span>
                  <p className="text-gray-800">{formData.country_of_residence}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-medium text-gray-600">Address:</span>
                  <p className="text-gray-800">
                    {formData.street} {formData.house_number}<br />
                    {formData.city}, {formData.postal_code}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Company Information Review */}
          <div className="mb-6">
            <h4 className="text-md font-semibold text-gray-700 mb-3">Company Information</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Company Name:</span>
                  <p className="text-gray-800">{formData.company_name}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Director:</span>
                  <p className="text-gray-800">{formData.company_director}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Registration Number:</span>
                  <p className="text-gray-800">{formData.registration_number}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Incorporation Date:</span>
                  <p className="text-gray-800">{formData.incorporation_date ? formatDate(formData.incorporation_date) : 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Company Nation:</span>
                  <p className="text-gray-800">{formData.company_nation}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Company City:</span>
                  <p className="text-gray-800">{formData.company_city}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-medium text-gray-600">Company Address:</span>
                  <p className="text-gray-800">{formData.company_address}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Company Domain:</span>
                  <p className="text-gray-800">{formData.company_domain || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information Review */}
          <div className="mb-6">
            <h4 className="text-md font-semibold text-gray-700 mb-3">Account Information</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Username:</span>
                  <p className="text-gray-800">{formData.username}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Email Verification:</span>
                  <p className="text-gray-800">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${emailVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                      {emailVerified ? '✓ Verified' : '✗ Not Verified'}
                    </span>
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-medium text-gray-600">Password:</span>
                  <p className="text-gray-800">•••••••• (hidden for security)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Type */}
          <div className="mb-6">
            <h4 className="text-md font-semibold text-gray-700 mb-3">Registration Type</h4>
            <div className="bg-blue-50 p-4 rounded-lg">
              <span className="font-medium text-blue-600">Type:</span>
              <p className="text-blue-800 font-semibold">{selectedType}</p>
            </div>
          </div>

          {/* Terms Confirmation */}
          <div className="mb-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="text-sm text-green-800">
                  <p className="font-medium">Terms and Conditions Accepted</p>
                  <p>You have confirmed that you are over 18 years of age and have accepted the terms and conditions.</p>
                </div>
              </div>
            </div>
          </div>


        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={handlePrevStep}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ← Back to Edit
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-secondary-default text-white rounded-lg hover:bg-secondary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Submit Registration"}
          </button>
        </div>
      </div>
    );
  };

  return (
    isOpen && (
      <div className="absolute w-full h-[100vh] inset-0 bg-black bg-opacity-50 z-[1000]">
        {contextHolder}
        <div
          ref={formRef}
          style={{ top: 'max(50%, 350px)' }}
          className="absolute flex justify-center items-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-[25px]"
        >
          <DefaultAnimation>
            <div className="company-form-modal flex flex-col rounded-[25px] flex-wrap bg-white w-[350px] sm:w-[600px] lg:w-[800px] max-h-[80vh] overflow-y-auto shadow-custom border-[0.6px] border-gray-light dark:border-gray-default [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-400]">
              <div className="flex flex-col w-full">
                {/* Navbar-style Header */}
                <div className="bg-[#16153D] h-[80px] main-header relative flex items-center justify-center">
                  <Image
                    src="/assets/image/i-logo-f.png"
                    alt="Interactive Companies Logo"
                    width={88}
                    height={88}
                    className="h-[5.5rem] w-auto"
                  />
                  <button onClick={handleClose} className="absolute top-4 right-4">
                    <FontAwesomeIcon
                      icon={faClose}
                      className="hover:scale-105 text-[18px] font-bold text-white"
                    />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-[20px] sm:p-[35px] overflow-y-auto">
                  <div className="flex flex-col w-full">
                    <div className="flex w-full relative">
                      <p className="w-full text-[20px] font-bold leading-[23.41px] text-black dark:text-black py-2">
                        {selectedType} Registration {currentStep === 2 && "- Review"}
                      </p>
                    </div>

                    {/* Step Indicator */}
                    <div className="mb-6">
                      <div className="flex items-center justify-center space-x-4">
                        <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 bg-white'}`}>
                            1
                          </div>
                          {/* <span className="ml-2 text-sm font-medium">Fill Form</span> */}
                        </div>
                        <div className={`w-12 h-0.5 ${currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                        <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 bg-white'}`}>
                            2
                          </div>
                          {/* <span className="ml-2 text-sm font-medium">Review</span> */}
                        </div>
                      </div>
                    </div>

                    {currentStep === 1 ? (
                      <>
                        <Form
                          form={form}
                          layout="vertical"
                          onFinish={onFinish}
                          scrollToFirstError
                        >
                          {/* Email Verification Notice */}
                          {!emailVerified && emailVerificationSent && (
                            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <div className="flex-shrink-0">
                                  <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <div className="text-sm text-yellow-800">
                                  <p className="font-medium">Complete Email Verification</p>
                                  <p>Please verify your email address to unlock the username field and all remaining form fields to continue with your registration.</p>
                                </div>
                              </div>
                            </div>
                          )}
                          {/* Personal Information Section */}
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Personal Information</h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Form.Item
                                label="First Name"
                                name="first_name"
                                rules={[{ required: true, message: "Please enter your first name" }]}
                              >
                                <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                              </Form.Item>

                              <Form.Item
                                label="Last Name"
                                name="last_name"
                                rules={[{ required: true, message: "Please enter your last name" }]}
                              >
                                <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                              </Form.Item>

                              <Form.Item
                                label="Street"
                                name="street"
                                rules={[{ required: true, message: "Please enter your street" }]}
                              >
                                <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                              </Form.Item>

                              <Form.Item
                                label="House Number"
                                name="house_number"
                                rules={[{ required: true, message: "Please enter your house number" }]}
                              >
                                <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                              </Form.Item>

                              <Form.Item
                                label={
                                  <div className="flex items-center space-x-2">
                                    <span>City</span>
                                    {isDetectingLocation && (
                                      <div className="flex items-center text-xs text-blue-600">
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                        <span>Detecting city...</span>
                                      </div>
                                    )}
                                  </div>
                                }
                                name="city"
                                rules={[{ required: true, message: "Please enter your city" }]}
                              >
                                <Input
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                  placeholder={isDetectingLocation ? "Detecting your city..." : "Enter your city"}
                                  disabled={isDetectingLocation}
                                />
                              </Form.Item>

                              <Form.Item
                                label="Postal Code"
                                name="postal_code"
                                rules={[
                                  { required: true, message: "Please enter your postal code" },
                                  {
                                    pattern: /^[a-zA-Z0-9\s\-]+$/,
                                    message: "Postal code can only contain letters, numbers, spaces, and hyphens"
                                  }
                                ]}
                              >
                                <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                              </Form.Item>

                              <Form.Item
                                label={
                                  <div className="flex items-center space-x-2">
                                    <span>Mobile Number</span>
                                    {isDetectingLocation && (
                                      <div className="flex items-center text-xs text-blue-600">
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                        <span>Detecting location...</span>
                                      </div>
                                    )}
                                  </div>
                                }
                                name="mobile_number"
                                rules={[
                                  { required: true, message: "Please enter your mobile number" },
                                  {
                                    validator: (_, value) => {
                                      if (value && value.length < 10) {
                                        return Promise.reject(new Error("Mobile number must be at least 10 digits"));
                                      }
                                      if (value && !/^\+?[\d\s\-\(\)]+$/.test(value)) {
                                        return Promise.reject(new Error("Mobile number contains invalid characters"));
                                      }
                                      return Promise.resolve();
                                    }
                                  }
                                ]}
                              >
                                <PhoneInput
                                  country={detectedCountry}
                                  value={form.getFieldValue("mobile_number")}
                                  onChange={(value) => form.setFieldsValue({ mobile_number: value })}
                                  inputStyle={{ width: "100%", height: "40px" }}
                                  enableSearch
                                  disabled={isDetectingLocation}
                                  inputProps={{
                                    name: "mobile_number",
                                    required: true,
                                    autoFocus: false,
                                  }}
                                />
                              </Form.Item>

                              <Form.Item
                                label="Fix Number (Optional)"
                                name="fix_number"
                              >
                                <PhoneInput
                                  country={detectedCountry}
                                  value={form.getFieldValue("fix_number")}
                                  onChange={(value) => form.setFieldsValue({ fix_number: value })}
                                  inputStyle={{ width: "100%", height: "40px" }}
                                  enableSearch
                                  disabled={isDetectingLocation}
                                  inputProps={{
                                    name: "fix_number",
                                    autoFocus: false,
                                  }}
                                />
                              </Form.Item>

                              <Form.Item
                                label="Date of Birth"
                                name="dob"
                                rules={[
                                  { required: true, message: "Please select your date of birth" },
                                  {
                                    validator: (_, value) => {
                                      if (value && moment(value).isAfter(moment(), 'day')) {
                                        return Promise.reject(new Error("Date of birth cannot be in the future"));
                                      }
                                      if (value && calculateAge(dayjs(value)) < 18) {
                                        return Promise.reject(new Error("You must be at least 18 years old to register"));
                                      }
                                      return Promise.resolve();
                                    }
                                  }
                                ]}
                                extra="Select your date of birth to enable age verification"
                              >
                                <Input
                                  type="date"
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                  max={moment().format('YYYY-MM-DD')}
                                  onChange={(e) => {
                                    const dateValue = e.target.value;
                                    if (dateValue) {
                                      const date = dayjs(dateValue);
                                      setSelectedDob(date);
                                    } else {
                                      setSelectedDob(null);
                                    }
                                  }}
                                />
                              </Form.Item>

                              <Form.Item
                                label="Sex"
                                name="sex"
                                rules={[{ required: true, message: "Please select your sex" }]}
                              >
                                <Select
                                  placeholder="Select your sex"
                                  className="w-full h-[40px] rounded-lg"
                                >
                                  <Select.Option value="male">Male</Select.Option>
                                  <Select.Option value="female">Female</Select.Option>
                                </Select>
                              </Form.Item>

                              <Form.Item
                                label="Role"
                                name="role"
                                rules={[{ required: true, message: "Please select your role" }]}
                              >
                                <Select
                                  placeholder="Select your role"
                                  className="w-full h-[40px] rounded-lg"
                                  onChange={(value) => {
                                    if (value !== "Other") {
                                      form.setFieldsValue({ other_role: "" });
                                    }
                                  }}
                                >
                                  {roleOptions.map((role) => (
                                    <Select.Option key={role.value} value={role.value}>
                                      {role.label}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>

                              {form.getFieldValue("role") === "Other" && (
                                <Form.Item
                                  label="Specify Role"
                                  name="other_role"
                                  rules={[{ required: true, message: "Please specify your role" }]}
                                >
                                  <Input
                                    placeholder="Please specify your role"
                                    className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                  />
                                </Form.Item>
                              )}

                              <Form.Item
                                label={
                                  <div className="flex items-center space-x-2">
                                    <span>Country of Residence</span>
                                    {isDetectingLocation && (
                                      <div className="flex items-center text-xs text-blue-600">
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                        <span>Detecting location...</span>
                                      </div>
                                    )}
                                  </div>
                                }
                                name="country_of_residence"
                                rules={[{ required: true, message: "Please select your country of residence" }]}
                              >
                                <Select
                                  showSearch
                                  placeholder={isDetectingLocation ? "Detecting your country..." : "Select your country of residence"}
                                  className="w-full h-[40px] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                  filterOption={(input, option) =>
                                    (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                                  }
                                  optionFilterProp="children"
                                  disabled={isDetectingLocation}
                                >
                                  {countries.map((country) => (
                                    <Select.Option key={country} value={country}>
                                      {country}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>

                              <Form.Item
                                label="Nationality"
                                name="nationality"
                                rules={[{ required: true, message: "Please enter your nationality" }]}
                              >
                                <Select
                                  showSearch
                                  placeholder="Select your nationality"
                                  className="w-full h-[40px] rounded-lg"
                                  filterOption={(input, option) =>
                                    (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                                  }
                                  optionFilterProp="children"
                                >
                                  {nationalities.map((nationality) => (
                                    <Select.Option key={nationality} value={nationality}>
                                      {nationality}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>

                              <Form.Item
                                label="Email"
                                name="email"
                                rules={[
                                  { required: true, message: "Please enter your email" },
                                  { type: "email", message: "Please enter a valid email" },
                                  {
                                    validator: (_, value) => {
                                      if (!value) return Promise.resolve();

                                      // Ensure email contains dots and is properly formatted
                                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                      if (!emailRegex.test(value)) {
                                        return Promise.reject(new Error('Please enter a valid email address'));
                                      }

                                      // Ensure dots are preserved (this is a safeguard)
                                      if (value.includes('@') && !value.includes('.')) {
                                        return Promise.reject(new Error('Email address must contain a domain (e.g., .com, .org, .co.uk)'));
                                      }

                                      return Promise.resolve();
                                    }
                                  }
                                ]}
                              >
                                <div className="flex space-x-2">
                                  <Input
                                    className="flex-1 h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                    disabled={emailVerificationSent}
                                  />
                                  <button
                                    type="button"
                                    onClick={sendEmailVerification}
                                    disabled={emailVerificationSent || emailCodeLoading}
                                    className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                  >
                                    {emailCodeLoading ? 'Sending...' : emailVerificationSent ? 'Sent' : 'Verify'}
                                  </button>
                                </div>
                              </Form.Item>

                              {/* Email Verification Code */}
                              {emailVerificationSent && (
                                <Form.Item
                                  label="Email Verification Code"
                                  name="email_code"
                                >
                                  <div className="flex space-x-2">
                                    <Input
                                      placeholder="Enter verification code"
                                      value={emailCode}
                                      onChange={(e) => setEmailCode(e.target.value)}
                                      className="flex-1 h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                      maxLength={6}
                                    />
                                    <button
                                      type="button"
                                      onClick={verifyEmailCode}
                                      disabled={emailVerified || emailCodeLoading}
                                      className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                    >
                                      {emailCodeLoading ? 'Verifying...' : emailVerified ? 'Verified' : 'Verify'}
                                    </button>
                                  </div>
                                </Form.Item>
                              )}

                              <Form.Item
                                label={
                                  <span>
                                    Username
                                    {!emailVerified && (
                                      <span className="ml-2 text-sm font-normal text-yellow-600">
                                        (Verify email first)
                                      </span>
                                    )}
                                  </span>
                                }
                                name="username"
                                rules={[
                                  { required: true, message: "Please enter a username" },
                                  { min: 6, message: "Username must be at least 6 characters" },
                                  { max: 30, message: "Username must be less than 30 characters" }
                                ]}
                              >
                                <Input
                                  placeholder="Choose a unique username"
                                  disabled={!emailVerified}
                                  onChange={(e) => validateUsername(e.target.value)}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                label={
                                  <span>
                                    Password
                                    {!emailVerified && (
                                      <span className="ml-2 text-sm font-normal text-yellow-600">
                                        (Verify email first)
                                      </span>
                                    )}
                                  </span>
                                }
                                name="password"
                                rules={[
                                  { required: true, message: "Please enter a password" },
                                  {
                                    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]{}])[A-Za-z\d@$!%*?&#^()[\]{}]{8,}$/,
                                    message: "Password must be at least 8 characters, include uppercase, lowercase, special character and a number"
                                  }
                                ]}
                              >
                                <Input.Password
                                  placeholder="Create a secure password"
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                label={
                                  <span>
                                    Confirm Password
                                    {!emailVerified && (
                                      <span className="ml-2 text-sm font-normal text-yellow-600">
                                        (Verify email first)
                                      </span>
                                    )}
                                  </span>
                                }
                                name="confirm_password"
                                rules={[
                                  { required: true, message: "Please confirm your password" },
                                  ({ getFieldValue }) => ({
                                    validator(_, value) {
                                      if (!value || getFieldValue('password') === value) {
                                        return Promise.resolve();
                                      }
                                      return Promise.reject(new Error('Passwords do not match'));
                                    },
                                  }),
                                ]}
                              >
                                <Input.Password
                                  placeholder="Confirm your password"
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>
                            </div>
                          </div>

                          {/* Company Information Section */}
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                              Company Information
                              {!emailVerified && (
                                <span className="ml-2 text-sm font-normal text-yellow-600">
                                  (Complete email verification to unlock)
                                </span>
                              )}
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Form.Item
                                label="Name of the Company"
                                name="company_name"
                                rules={[{ required: true, message: "Please enter the company name" }]}
                              >
                                <Input
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                label="Director"
                                name="company_director"
                                rules={[{ required: true, message: "Please enter the director name" }]}
                              >
                                <Input
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                label="Address of the Company"
                                name="company_address"
                                rules={[{ required: true, message: "Please enter the company address" }]}
                              >
                                <Input
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                name="company_nation"
                                label={
                                  <div className="flex items-center space-x-2">
                                    <span>Nation</span>
                                    {isDetectingLocation && (
                                      <div className="flex items-center text-xs text-blue-600">
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                        <span>Detecting location...</span>
                                      </div>
                                    )}
                                  </div>
                                }
                                rules={[
                                  { required: true, message: "Please enter the company nation" },
                                  {
                                    validator: (_, value) => {
                                      if (!value) return Promise.resolve();

                                      // Check if the entered value matches any country in our list
                                      const normalizedValue = value.trim().toLowerCase();
                                      const isCountryValid = countries.some(country =>
                                        country.toLowerCase() === normalizedValue
                                      );

                                      if (isCountryValid) {
                                        return Promise.resolve();
                                      } else {
                                        return Promise.reject(new Error("Please enter a valid country name in English"));
                                      }
                                    }
                                  }
                                ]}
                              >
                                <Select
                                  showSearch
                                  placeholder={isDetectingLocation ? "Detecting your country..." : "Select the company nation"}
                                  disabled={!emailVerified || isDetectingLocation}
                                  className="w-full h-[40px] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                  filterOption={(input, option) =>
                                    (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                                  }
                                  optionFilterProp="children"
                                  onChange={handleCompanyNationChange}
                                >
                                  {countries.map((country) => (
                                    <Select.Option key={country} value={country}>
                                      {country}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>

                              <Form.Item
                                label={
                                  <div className="flex items-center space-x-2">
                                    <span>City</span>
                                    {isDetectingLocation && (
                                      <div className="flex items-center text-xs text-blue-600">
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                        <span>Detecting city...</span>
                                      </div>
                                    )}
                                  </div>
                                }
                                name="company_city"
                                rules={[{ required: true, message: "Please select the company city" }]}
                              >
                                <Select
                                  showSearch
                                  placeholder={
                                    isDetectingLocation
                                      ? "Detecting your city..."
                                      : selectedCompanyNation
                                        ? "Select the company city"
                                        : "Select company nation first"
                                  }
                                  disabled={!emailVerified || !selectedCompanyNation || isDetectingLocation}
                                  className="w-full h-[40px] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                  filterOption={(input, option) =>
                                    (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                                  }
                                  optionFilterProp="children"
                                >
                                  {selectedCompanyNation && citiesByCountry[selectedCompanyNation] ?
                                    citiesByCountry[selectedCompanyNation].map((city) => (
                                      <Select.Option key={city} value={city}>
                                        {city}
                                      </Select.Option>
                                    ))
                                    :
                                    <Select.Option value="" disabled>
                                      No cities available for selected country
                                    </Select.Option>
                                  }
                                </Select>
                              </Form.Item>

                              <Form.Item
                                label="Number of Registered"
                                name="registration_number"
                                rules={[
                                  { required: true, message: "Please enter the registration number" },
                                  { min: 7, message: "Registration number must be at least 7 characters long" },
                                  { max: 21, message: "Registration number cannot exceed 21 characters" },
                                  {
                                    pattern: /^[a-zA-Z0-9]+$/,
                                    message: "Registration number must contain only letters and numbers (no special characters or spaces)"
                                  }
                                ]}
                              >
                                <Input
                                  placeholder="Enter registration number (7-21 characters, alphanumeric only)"
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                              </Form.Item>

                              <Form.Item
                                label="Date of Incorporation"
                                name="incorporation_date"
                                rules={[
                                  { required: true, message: "Please select the incorporation date" },
                                  {
                                    validator: (_, value) => {
                                      if (value && moment(value).isAfter(moment(), 'day')) {
                                        return Promise.reject(new Error("Company incorporation date cannot be in the future"));
                                      }
                                      return Promise.resolve();
                                    }
                                  }
                                ]}
                              >
                                <Input
                                  type="date"
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                  max={moment().format('YYYY-MM-DD')}
                                />
                              </Form.Item>

                              <Form.Item
                                label="Company Domain (Optional)"
                                name="company_domain"
                                initialValue="https://"
                                rules={[
                                  {
                                    validator: (_, value) => {
                                      if (value && value !== "https://") {
                                        const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
                                        if (!urlPattern.test(value)) {
                                          return Promise.reject(new Error("Please enter a valid website URL (e.g., https://example.com)"));
                                        }
                                      }
                                      return Promise.resolve();
                                    }
                                  }
                                ]}
                              >
                                <Input
                                  placeholder="https://example.com"
                                  disabled={!emailVerified}
                                  className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                  onBlur={(e) => {
                                    const value = e.target.value;
                                    if (value && !value.startsWith('https://') && !value.startsWith('http://')) {
                                      form.setFieldsValue({ company_domain: `https://${value}` });
                                    }
                                  }}
                                />
                              </Form.Item>
                            </div>
                          </div>

                          {/* Terms and Conditions */}
                          <div className="mb-6">
                            <Form.Item
                              name="accept_age"
                              valuePropName="checked"
                              rules={[
                                {
                                  validator: (_, value) => {
                                    if (!value) {
                                      return Promise.reject(new Error("You must confirm your age"));
                                    }
                                    if (!ageValid) {
                                      return Promise.reject(new Error("You must be at least 18 years old based on your date of birth"));
                                    }
                                    return Promise.resolve();
                                  },
                                },
                              ]}
                            >
                              <div>
                                <Checkbox
                                  onChange={(e) => {
                                    // Only validate if user is checking the box
                                    if (e.target.checked) {
                                      handleAgeCheckboxChange();
                                    } else {
                                      setAgeValid(false);
                                    }
                                  }}
                                >
                                  I&apos;m over 18 years of age
                                </Checkbox>
                                {ageValid && (
                                  <div className="mt-2 text-green-600 text-sm">
                                    ✓ Age verification successful
                                  </div>
                                )}
                              </div>
                            </Form.Item>

                            <Form.Item
                              name="accept_terms"
                              valuePropName="checked"
                              rules={[
                                {
                                  validator: (_, value) =>
                                    value
                                      ? Promise.resolve()
                                      : Promise.reject(new Error("You must accept terms and conditions")),
                                },
                              ]}
                            >
                              <div
                                className="flex items-start cursor-pointer"
                                role="button"
                                tabIndex={0}
                                onClick={() => setIsTermsModalOpen(true)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setIsTermsModalOpen(true);
                                  }
                                }}
                              >
                                <Checkbox
                                  checked={form.getFieldValue('accept_terms') || false}
                                  disabled
                                />
                                <span className="ml-2 text-sm">
                                  I accept these {" "}
                                  <button
                                    type="button"
                                    className="text-blue-500 underline"
                                    onClick={(e) => { e.stopPropagation(); setIsTermsModalOpen(true); }}
                                  >
                                    Terms and Conditions
                                  </button>{" "}
                                  and {" "}
                                  <button
                                    type="button"
                                    className="text-blue-500 underline"
                                    onClick={(e) => { e.stopPropagation(); setIsTermsModalOpen(true); }}
                                  >
                                    Privacy Policy
                                  </button>
                                </span>
                              </div>
                            </Form.Item>
                          </div>

                          {/* reCAPTCHA */}
                          <div className="flex flex-col items-center mb-4">
                            {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? (
                              <>
                                <div className="relative">
                                  <ReCAPTCHA
                                    sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                                    onChange={handleRecaptchaChange}
                                    onExpired={handleRecaptchaExpired}
                                  />
                                  {!recaptchaEnabled && (
                                    <div
                                      className="absolute inset-0 bg-white bg-opacity-80 cursor-not-allowed flex items-center justify-center rounded"
                                      onClick={() => {
                                        validateAllRequiredFields();
                                        messageApi.error('Please fill in all required fields before completing reCAPTCHA');
                                      }}
                                    >
                                      <div className="text-center">
                                        <div className="text-gray-600 font-medium mb-1">Complete all fields first</div>
                                        <div className="text-sm text-gray-500">Fill in all required fields and checkboxes</div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                                {/* reCAPTCHA error display */}
                                {!recaptchaToken && (
                                  <div className="mt-2 text-red-600 text-sm">
                                    Please complete the reCAPTCHA verification
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="text-center p-4 border border-gray-300 rounded bg-blue-50">
                                <p className="text-sm text-gray-700 mb-2">⚠️ reCAPTCHA not configured</p>
                                <p className="text-xs text-gray-500 mb-3">
                                  To enable reCAPTCHA, add your site key to environment variables:<br />
                                  <code className="bg-gray-200 px-1 rounded">NEXT_PUBLIC_RECAPTCHA_SITE_KEY</code>
                                </p>
                                <button
                                  type="button"
                                  className="px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                                  onClick={() => setRecaptchaToken("development-bypass")}
                                >
                                  Continue (Development Mode)
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-center">
                            <button
                              type="submit"
                              disabled={loading}
                              className="hover:scale-105 bg-secondary-default font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {loading ? "Submitting..." : "Next"}
                            </button>
                          </div>
                        </Form>

                        <Modal
                          open={isTermsModalOpen}
                          onCancel={() => setIsTermsModalOpen(false)}
                          title="Terms and Conditions, Privacy Policy, and Cookie Policy"
                          footer={[
                            <Button key="decline" onClick={() => { form.setFieldsValue({ accept_terms: false }); setIsTermsModalOpen(false); }}>Decline</Button>,
                            <Button key="accept" type="primary" onClick={() => { form.setFieldsValue({ accept_terms: true }); setIsTermsModalOpen(false); }}>Accept</Button>,
                          ]}
                          width={800}
                          bodyStyle={{ maxHeight: '60vh', overflowY: 'auto' }}
                        >
                          <div className="space-y-4 text-sm text-gray-800">
                            <h3 className="text-base font-semibold">Terms and Conditions</h3>
                            <p><strong>1. Acceptance of Terms</strong><br />By using this website/service, you agree to comply with and be bound by these Terms and Conditions. If you do not agree, please do not use the service.</p>
                            <p><strong>2. Use of Service</strong><br />You agree to use the service legally and in compliance with all applicable laws, without harming others or infringing on others&apos; rights.</p>
                            <p><strong>3. Intellectual Property</strong><br />All content, trademarks, logos, images, texts, and software on this site are the exclusive property of the owner or licensed and are protected by copyright laws.</p>
                            <p><strong>4. Limitation of Liability</strong><br />The service is provided &quot;as is&quot; and we do not guarantee it is error-free or uninterrupted. We are not responsible for any direct or indirect damages resulting from the use of the service.</p>
                            <p><strong>5. Changes to Terms</strong><br />We reserve the right to modify these Terms and Conditions at any time by publishing the updated version on the site. Continued use of the service implies acceptance of changes.</p>
                            <p><strong>6. Governing Law and Jurisdiction</strong><br />These Terms are governed by the laws of United Kingdom. Any disputes will be subject to the jurisdiction of the courts of London.</p>

                            <h3 className="text-base font-semibold mt-6">Privacy Policy</h3>
                            <div className="text-center font-semibold mb-4">
                              <p className="font-bold">Interactive Companies Limited</p>
                              <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                              <p>Company Number: 16357095</p>
                              <p>Email: info@interactivecompanies.co.uk</p>
                            </div>

                            <div className="text-center italic mb-4">
                              <p>Effective Date: &#91;Insert Date&#93;</p>
                            </div>

                            <p><strong>1. Introduction</strong><br />Interactive Companies Limited (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) respects your privacy and is committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, and protect your information when you interact with our services, website, and platforms.</p>
                            <p>We comply with the UK General Data Protection Regulation (UK GDPR), the EU General Data Protection Regulation (EU GDPR), and other applicable data protection laws.</p>

                            <p><strong>2. Data We Collect</strong><br />We may collect the following types of personal data:</p>
                            <ul className="list-disc ml-6">
                              <li><strong>Identification Data:</strong> Name, date of birth, identification documents.</li>
                              <li><strong>Contact Data:</strong> Email address, telephone number, postal address.</li>
                              <li><strong>Account Data:</strong> Username, password, preferences.</li>
                              <li><strong>Financial Data:</strong> Payment details, transaction history (where applicable).</li>
                              <li><strong>Technical Data:</strong> IP address, browser type, operating system, cookies, and usage logs.</li>
                              <li><strong>Marketing Data:</strong> Communication preferences and feedback.</li>
                            </ul>

                            <p><strong>3. How We Collect Your Data</strong><br />We collect your personal data in the following ways:</p>
                            <ul className="list-disc ml-6">
                              <li>Directly from you when you register, contact us, or use our services.</li>
                              <li>Automatically through cookies and analytics tools when you visit our website.</li>
                              <li>From third parties such as payment providers, partners, or public databases.</li>
                            </ul>

                            <p><strong>4. How We Use Your Data</strong><br />We use your data for:</p>
                            <ul className="list-disc ml-6">
                              <li>Providing and managing our services.</li>
                              <li>Processing payments and transactions.</li>
                              <li>Responding to inquiries and customer support.</li>
                              <li>Complying with legal and regulatory obligations.</li>
                              <li>Improving our website and services.</li>
                              <li>Sending marketing communications (with your consent).</li>
                            </ul>

                            <p><strong>5. Legal Basis for Processing</strong><br />We process your data based on one or more of the following legal grounds:</p>
                            <ul className="list-disc ml-6">
                              <li>Performance of a contract with you.</li>
                              <li>Compliance with legal obligations.</li>
                              <li>Legitimate interests pursued by us or a third party.</li>
                              <li>Your consent, when required.</li>
                            </ul>

                            <p><strong>6. Sharing Your Data</strong><br />We may share your personal data with:</p>
                            <ul className="list-disc ml-6">
                              <li>Service providers &#40;e.g., IT, hosting, payment processors&#41;.</li>
                              <li>Regulatory authorities and law enforcement agencies.</li>
                              <li>Business partners &#40;with your consent, where required&#41;.</li>
                            </ul>
                            <p>We ensure all third parties respect your data privacy and security.</p>

                            <p><strong>7. International Data Transfers</strong><br />Your data may be transferred to and processed in countries outside the UK/EEA. Where such transfers occur, we implement appropriate safeguards such as standard contractual clauses.</p>

                            <p><strong>8. Data Retention</strong><br />We retain your personal data only for as long as necessary to fulfil the purposes for which it was collected, or as required by law.</p>

                            <p><strong>9. Your Rights</strong><br />Under applicable data protection laws, you have the right to:</p>
                            <ul className="list-disc ml-6">
                              <li>Access, rectify, or erase your personal data.</li>
                              <li>Restrict or object to processing.</li>
                              <li>Data portability.</li>
                              <li>Withdraw consent at any time (where processing is based on consent).</li>
                              <li>Lodge a complaint with a supervisory authority.</li>
                            </ul>
                            <p>To exercise your rights, contact us at info@interactivecompanies.co.uk.</p>

                            <p><strong>10. Security Measures</strong><br />We use technical and organisational measures to protect your personal data from unauthorised access, loss, misuse, or disclosure.</p>

                            <p><strong>11. Cookies Policy</strong><br />We use cookies to enhance your browsing experience, analyse traffic, and deliver personalised content. You can manage your cookie preferences via your browser settings.</p>

                            <p><strong>12. Changes to This Policy</strong><br />We may update this Privacy Policy from time to time. Any changes will be posted on our website with an updated effective date.</p>

                            <p><strong>13. Contact Us</strong><br />For any questions or concerns regarding this Privacy Policy or our data practices, please contact:</p>
                            <div className="text-center">
                              <p className="font-semibold">Interactive Companies Limited</p>
                              <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                              <p>Email: info@interactivecompanies.co.uk</p>
                            </div>

                            <h3 className="text-base font-semibold mt-6">Cookies Policy</h3>
                            <div className="text-center font-semibold mb-4">
                              <p className="font-bold">Interactive Companies Limited</p>
                              <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                              <p>Company Number: 16357095</p>
                              <p>Email: info@interactivecompanies.co.uk</p>
                            </div>

                            <div className="text-center italic mb-4">
                              <p>Effective Date: 10 August 2025</p>
                            </div>

                            <p><strong>1. Introduction</strong><br />This Cookies Policy explains how Interactive Companies Limited (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) uses cookies and similar technologies on our website and platforms. It should be read in conjunction with our Privacy Policy.</p>

                            <p><strong>2. What are cookies?</strong><br />Cookies are small text files placed on your device when you visit a website. They are widely used to make websites work more efficiently and to provide information to website owners.</p>

                            <p><strong>3. Types of cookies we use</strong></p>
                            <ul className="list-disc ml-6">
                              <li><strong>Strictly Necessary Cookies:</strong> Essential for the operation of our website, such as enabling navigation and access to secure areas.</li>
                              <li><strong>Performance Cookies:</strong> Collect anonymous information on how visitors use our website, helping us improve its functionality.</li>
                              <li><strong>Functionality Cookies:</strong> Remember your preferences and personalise your experience.</li>
                              <li><strong>Targeting/Advertising Cookies:</strong> Track your browsing habits to deliver relevant advertising (only with your consent).</li>
                            </ul>

                            <p><strong>4. How we use cookies</strong><br />We use cookies to:</p>
                            <ul className="list-disc ml-6">
                              <li>Enable core website functions.</li>
                              <li>Analyse website traffic and usage.</li>
                              <li>Improve user experience.</li>
                              <li>Provide personalised content and marketing &#40;where consent is given&#41;.</li>
                            </ul>

                            <p><strong>5. Third-party cookies</strong><br />Some cookies on our website are placed by third parties such as analytics providers or advertising networks. These third parties may use cookies to collect information about your online activities over time and across different websites.</p>

                            <p><strong>6. Consent and managing cookies</strong><br />When you first visit our website, we will ask for your consent to use non-essential cookies. You can manage or withdraw your consent at any time by visiting our Cookie Settings page or by adjusting your browser settings.</p>

                            <p><strong>7. How to control cookies through your browser</strong><br />Most browsers allow you to block or delete cookies through their settings. However, blocking essential cookies may impact the functionality of our website. For more information on how to manage cookies in popular browsers, visit:</p>
                            <ul className="list-disc ml-6">
                              <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Chrome</a></li>
                              <li><a href="https://support.mozilla.org/en-US/kb/enable-and-disable-cookies-website-preferences" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Mozilla Firefox</a></li>
                              <li><a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Safari</a></li>
                              <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Microsoft Edge</a></li>
                            </ul>

                            <p><strong>8. Changes to this Cookies Policy</strong><br />We may update this Cookies Policy from time to time. Updates will be posted on this page with the updated effective date.</p>

                            <p><strong>9. Contact Us</strong><br />For any questions or concerns regarding this Cookies Policy, please contact:</p>
                            <div className="text-center">
                              <p className="font-semibold">Interactive Companies Limited</p>
                              <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                              <p>Company Number: 16357095</p>
                              <p>Email: info@interactivecompanies.co.uk</p>
                            </div>
                          </div>
                        </Modal>
                      </>
                    ) : (
                      <ReviewStep />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DefaultAnimation>
        </div>
      </div>
    )
  );
};

export default CompanyFormModal; 