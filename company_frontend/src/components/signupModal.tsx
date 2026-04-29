"use client";
import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose, faCheck } from "@fortawesome/free-solid-svg-icons";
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

interface ConnectProps {
  isOpen: boolean;
  onClose: () => void;
}

const SignupModal: React.FC<ConnectProps> = ({
  isOpen,
  onClose,
}) => {
  const connectRef = useRef<HTMLDivElement | null>(null);
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);
  const [usernameValidating, setUsernameValidating] = useState(false);

  const steps = Array.from({ length: 4 }, (_, i) => i + 1);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCountryIso, setSelectedCountryIso] = useState("us");
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);

  // Email verification states
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailCode, setEmailCode] = useState("");
  const [emailCodeLoading, setEmailCodeLoading] = useState(false);

  // Mobile verification states
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mobileVerificationSent, setMobileVerificationSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileCode, setMobileCode] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mobileCodeLoading, setMobileCodeLoading] = useState(false);

  // reCAPTCHA state
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);

  // Terms modal state
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // Age validation state
  const [ageValid, setAgeValid] = useState(false);
  const [selectedDob, setSelectedDob] = useState<Dayjs | null>(null);

  // Security questions
  const securityQuestions = [
    "What is your mother's maiden name?",
    "What is your favorite color?",
    "What is your favorite sport?"
  ];

  // Role options
  const roleOptions = [
    { value: "Super Administrator", label: "Super Administrator" },
    { value: "Casino Owner", label: "Casino Owner" },
    { value: "Internal Functions", label: "Internal Functions" },
    { value: "Country Manager", label: "Country Manager" },
    { value: "Affiliate", label: "Affiliate" },
    { value: "Sub-Affiliate", label: "Sub-Affiliate" },
    { value: "Portal", label: "Portal" }
  ];

  // Currency options
  const currencies = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "CHF", name: "Swiss Franc", symbol: "Fr" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
    { code: "BTC", name: "Bitcoin", symbol: "₿" },
    { code: "ETH", name: "Ethereum", symbol: "Ξ" }
  ];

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

  const stepFields = [
    ["user_id", "email", "role", "security_question", "security_answer"], // Step 1: Account Setup (password fields excluded - validated separately)
    ["first_name", "last_name", "dob", "sex", "email", "phone", "country", "city", "nationality", "accept_age"], // Step 2: Personal Information
    ["street", "house_number", "zipcode", "bankroll_currency", "accept_terms"], // Step 3: Address and Final Details
    [], // Step 4: Review (no validation needed)
  ];

  useEffect(() => {
    // Removed unused countries API call
  }, []);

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

      setSelectedCountryIso(countryCode);

      // If we detected a city, set it in the form
      if (detectedCity) {
        form.setFieldsValue({ city: detectedCity });
        console.log(`Detected city: ${detectedCity}`);
      }

      // Set the detected country in the form
      // Convert country code to country name
      const countryName = getCountryNameFromCode(countryCode);
      if (countryName) {
        form.setFieldsValue({ country: countryName });
        console.log(`Detected country: ${countryName}`);
      }

      console.log(`Detected country code: ${countryCode}`);
    } catch (error) {
      console.error('Error detecting user location:', error);
      setSelectedCountryIso("us"); // Fallback to US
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

  // Scroll to top when step changes
  React.useEffect(() => {
    if (isOpen) {
      scrollToTop();
    }
  }, [currentStep, isOpen]);

  const handleClose = () => {
    // Reset states when closing
    setSelectedCountryIso("us");
    setIsDetectingLocation(true);

    // Reset form and all states
    form.resetFields();
    setCurrentStep(1);
    setEmailVerified(false);
    setMobileVerified(false);
    setRecaptchaToken(null);
    setEmailVerificationSent(false);
    setMobileVerificationSent(false);
    setEmailCode('');
    setMobileCode('');
    setAgeValid(false);
    setSelectedDob(null);
    setUsernameValidating(false);
    setIsTermsModalOpen(false);

    // Clear all messages
    messageApi.destroy();

    onClose();
  };

  const sendEmailVerification = async () => {
    const username = form.getFieldValue("user_id");
    const email = form.getFieldValue("email");

    if (!username) {
      messageApi.error("Please enter your username first");
      return;
    }

    // Validate username length
    if (username.length < 6) {
      messageApi.error("Username must be at least 6 characters long");
      return;
    }

    // Validate username availability
    const usernameValidation = await validateUsername(username);
    if (!usernameValidation.valid) {
      messageApi.error(usernameValidation.message);
      return;
    }

    if (!email) {
      messageApi.error("Please enter your email first");
      return;
    }

    setEmailCodeLoading(true);

    axios.post(`/api/verification/send-email`, {
      email
    }, {
      headers: { 'Content-Type': 'application/json' }
    })
      .then((response) => {
        console.log(response);
        setEmailVerificationSent(true);
        messageApi.success({
          content: "Verification code sent to your email!",
          duration: 6,
        });
      })
      .catch((error: unknown) => {
        let errorMessage = "Failed to send verification code. Please try again.";

        if (error && typeof error === 'object' && 'response' in error &&
          error.response && typeof error.response === 'object' && 'status' in error.response) {
          if (error.response.status === 400) {
            // This could be duplicate email or other validation errors
            const responseData = error.response as { data?: { message?: string } };
            errorMessage = responseData.data?.message || errorMessage;
          }
        }

        messageApi.error({
          content: errorMessage,
          duration: 8,
        });
      })
      .finally(() => {
        setEmailCodeLoading(false);
      });
  };

  const verifyEmailCode = () => {
    const email = form.getFieldValue("email");
    if (!emailCode) {
      messageApi.error("Please enter the verification code");
      return;
    }

    axios.post(`/api/verification/verify-email`, {
      email,
      code: emailCode
    }, {
      headers: { 'Content-Type': 'application/json' }
    })
      .then(() => {
        setEmailVerified(true);
        form.setFieldsValue({ email_verified: true });
        messageApi.success({
          content: "Email verified successfully!",
          duration: 5,
        });
      })
      .catch((error: unknown) => {
        let errorMessage = "Invalid verification code. Please try again.";

        if (error && typeof error === 'object' && 'response' in error &&
          error.response && typeof error.response === 'object' && 'status' in error.response) {
          if (error.response.status === 400) {
            // This could be invalid code or other validation errors
            const responseData = error.response as { data?: { message?: string } };
            errorMessage = responseData.data?.message || errorMessage;
          }
        }

        messageApi.error({
          content: errorMessage,
          duration: 8,
        });
      });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const sendMobileVerification = () => {
    const phone = form.getFieldValue("phone");
    if (!phone) {
      messageApi.error("Please enter your mobile number first");
      return;
    }

    setMobileCodeLoading(true);

    axios.post(`/api/verification/send-mobile`, {
      phone
    }, {
      headers: { 'Content-Type': 'application/json' }
    })
      .then(() => {
        setMobileVerificationSent(true);
        messageApi.success({
          content: "Verification code sent to your mobile! Please check your SMS.",
          duration: 6,
        });
      })
      .catch((error) => {
        const errorMessage = error.response?.data?.message || "Failed to send verification code. Please try again.";
        messageApi.error({
          content: errorMessage,
          duration: 8,
        });
      })
      .finally(() => {
        setMobileCodeLoading(false);
      });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const verifyMobileCode = () => {
    const phone = form.getFieldValue("phone");
    if (!mobileCode) {
      messageApi.error("Please enter the verification code");
      return;
    }

    axios.post(`/api/verification/verify-mobile`, {
      phone,
      code: mobileCode
    }, {
      headers: { 'Content-Type': 'application/json' }
    })
      .then(() => {
        setMobileVerified(true);
        form.setFieldsValue({ mobile_verified: true });
        messageApi.success({
          content: "Mobile number verified successfully! ✅",
          duration: 3,
        });
      })
      .catch((error) => {
        const errorMessage = error.response?.data?.message || "Invalid verification code. Please try again.";
        messageApi.error({
          content: errorMessage,
          duration: 4,
        });
      });
  };

  // Scroll to top function
  const scrollToTop = () => {
    // Try multiple selectors to ensure we scroll the right container
    const formContainer = document.querySelector('.ant-modal-body') ||
      document.querySelector('.ant-modal-content') ||
      document.querySelector('.ant-modal');
    if (formContainer) {
      console.log('Scrolling signup form to top, container:', formContainer);
      // Use requestAnimationFrame for immediate scrolling after DOM update
      requestAnimationFrame(() => {
        formContainer.scrollTo({ top: 0, behavior: 'auto' });
        console.log('Signup form scrolled to top');
      });
    } else {
      console.log('No scrollable container found for signup form');
    }
  };

  const nextStep = () => {
    // Validate all required fields for the current step
    form.validateFields(stepFields[currentStep - 1]).then(() => {
      // Additional validation for Step 1
      if (currentStep === 1) {
        if (!emailVerified) {
          messageApi.error("Please verify your email before proceeding");
          return;
        }

        // Check Role field
        const role = form.getFieldValue("role");
        if (!role) {
          messageApi.error("Please select your role");
          return;
        }

        // Check Security Question field
        const securityQuestion = form.getFieldValue("security_question");
        if (!securityQuestion) {
          messageApi.error("Please select a security question");
          return;
        }

        // Check Security Answer field
        const securityAnswer = form.getFieldValue("security_answer");
        if (!securityAnswer || securityAnswer.trim() === "") {
          messageApi.error("Please enter your security answer");
          return;
        }

        // Check Username length
        const username = form.getFieldValue("user_id");
        if (!username || username.length < 6) {
          messageApi.error("Username must be at least 6 characters long");
          return;
        }

        // Check password fields only if email is verified
        if (emailVerified) {
          const password = form.getFieldValue("password");
          const confirmPassword = form.getFieldValue("confirm_password");

          if (!password) {
            messageApi.error("Please enter a password");
            return;
          }

          if (!confirmPassword) {
            messageApi.error("Please confirm your password");
            return;
          }

          if (password !== confirmPassword) {
            messageApi.error("Passwords do not match");
            return;
          }
        }
      }

      // Additional validation for Step 2
      if (currentStep === 2) {
        const dob = form.getFieldValue("dob");
        const acceptAge = form.getFieldValue("accept_age");

        if (!dob) {
          messageApi.error("Please select your date of birth");
          return;
        }

        if (!acceptAge) {
          messageApi.error("Please confirm that you are over 18 years of age");
          return;
        }
      }

      // Additional validation for Step 3
      if (currentStep === 3) {
        if (!recaptchaToken) {
          messageApi.error("Please complete the reCAPTCHA verification");
          return;
        }
      }

      setCurrentStep(currentStep + 1);

      // Scroll to top immediately after step change
      scrollToTop();
    }).catch((errorInfo) => {
      console.log('Validation failed:', errorInfo);
      messageApi.error("Please fill in all required fields correctly");
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onFinish = (values: any) => {
    console.log("Registration completed:", values);

    // Validate all steps are completed
    if (!emailVerified) {
      messageApi.error("Please verify your email before completing registration");
      return;
    }

    if (!recaptchaToken) {
      messageApi.error("Please complete the reCAPTCHA verification");
      return;
    }

    setLoading(true);
    messageApi.loading({
      content: "Successfully registered!",
      key: "signuploading",
    });

    // Ensure email is properly formatted and preserved
    const email = values.email?.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      messageApi.error("Please enter a valid email address");
      return;
    }

    // Prepare data for backend API matching the backend schema
    const signupData = {
      // Step 1 fields
      user_id: values.user_id,
      email: email, // Use the validated email
      password: values.password,
      role: values.role,
      security_question: values.security_question,
      security_answer: values.security_answer,
      email_verified: emailVerified,

      // Step 2 fields
      first_name: values.first_name,
      last_name: values.last_name,
      dob: values.dob ? values.dob : null,
      sex: values.sex,
      country: values.country,
      city: values.city,
      nationality: values.nationality,
      phone: values.phone,
      accept_age: values.accept_age || false,

      // Step 3 fields
      street: values.street,
      house_number: values.house_number,
      zipcode: values.zipcode,
      bankroll_currency: values.bankroll_currency,
      accept_terms: values.accept_terms || false,
      mobile_verified: mobileVerified,

      // reCAPTCHA token
      recaptchaToken: recaptchaToken
    };

    // Debug: Log the original email value to ensure it's preserved
    console.log('Original email from form:', values.email);
    console.log('Email type:', typeof values.email);
    console.log('Email length:', values.email?.length);
    console.log('Sending signup data:', signupData);
    console.log('API endpoint:', '/api/auth/signup');

    axios.post(`/api/auth/signup`, signupData, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000 // 30 second timeout
    })
      .then(response => {
        const data = response.data;

        if (data.success) {
          // First success message - Registration completed
          messageApi.success({
            content: "Registration completed successfully!",
            duration: 0,
            key: "signuploading",
          });

          // Send welcome email
          if (data.data && data.data.user) {
            console.log('Full registration response data:', data);
            console.log('User data structure:', data.data.user);
            console.log('User data keys:', Object.keys(data.data.user));
            sendWelcomeEmail(data.data.user);
            // Show message that welcome email was sent
            setTimeout(() => {
              messageApi.success({
                content: "📧 Welcome email sent to your inbox!",
                duration: 4,
                key: "welcome-email",
              });
            }, 1000);
          }

          // Show welcome message with user's name (no automatic login)
          // setTimeout(() => {
          //   messageApi.success({
          //     content: `🎯 Welcome ${data.data.user.firstName}! Your account has been created with ${data.data.user.role || 'Portal'} access.`,
          //     duration: 0,
          //     key: "welcome",
          //   });
          // }, 1000);

          // // Show final success message directing to login
          // setTimeout(() => {
          //   messageApi.success({
          //     content: "✨ Account Setup Complete! Please log in to access your account.",
          //     duration: 0,
          //     key: "complete",
          //   });
          // }, 2500);

          // Reset form and close modal
          setTimeout(() => {
            form.resetFields();
            setCurrentStep(1);
            setEmailVerified(false);
            setMobileVerified(false);
            setRecaptchaToken(null);
            setEmailVerificationSent(false);
            setMobileVerificationSent(false);
            setEmailCode('');
            setMobileCode('');

            // Clear all messages
            messageApi.destroy();
            onClose();
          }, 4000);
        } else {
          messageApi.error({
            content: data.message || "Registration failed. Please try again.",
            duration: 8,
            key: "signuploading",
          });
        }
      })
      .catch(error => {
        console.error('Registration error:', error);
        console.error('Error details:', {
          message: error.message,
          response: error.response,
          request: error.request,
          config: error.config
        });

        let errorMessage = "Registration failed. Please try again.";

        if (error.code === 'ECONNABORTED') {
          errorMessage = "Request timeout. Please check your connection and try again.";
        } else if (error.response) {
          // Server responded with error status
          errorMessage = error.response.data?.message ||
            error.response.data?.error ||
            `Server error: ${error.response.status}`;
        } else if (error.request) {
          // Network error - no response received
          errorMessage = "Network error. Please check your connection and try again.";
        }

        messageApi.error({
          content: errorMessage,
          duration: 8,
          key: "signuploading",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Send welcome email after successful registration
  const sendWelcomeEmail = async (userData: Record<string, unknown>) => {
    try {
      // Debug: Log the user data to see what we're working with
      console.log('User data for welcome email:', userData);

      // Map the fields to match backend expectations
      const welcomeEmailData = {
        email: userData.email,
        firstName: userData.first_name || userData.firstName || userData.firstName || '',
        lastName: userData.last_name || userData.lastName || userData.lastName || '',
        username: userData.user_id || userData.username || userData.userId || '',
        role: userData.role || 'Portal'
      };

      console.log('Sending welcome email data:', welcomeEmailData);

      await axios.post('/api/email/send-welcome', welcomeEmailData);
      console.log('Welcome email sent successfully');
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't show error to user as this is not critical
    }
  };

  const handleRecaptchaChange = (token: string | null) => {
    console.log(token);
    setRecaptchaToken(token);
  };

  const handleRecaptchaExpired = () => {
    setRecaptchaToken(null);
    messageApi.warning("reCAPTCHA has expired. Please complete it again.");
  };

  // Calculate age from date of birth
  const calculateAge = (birthDate: Dayjs | moment.Moment | null): number => {
    if (!birthDate) return 0;

    // Convert to moment object for calculation
    let birthMoment: moment.Moment;
    if (dayjs.isDayjs(birthDate)) {
      birthMoment = moment(birthDate.format('YYYY-MM-DD'));
    } else if (moment.isMoment(birthDate)) {
      birthMoment = birthDate;
    } else {
      birthMoment = moment(birthDate);
    }

    const today = moment();

    console.log('Birth date:', birthMoment.format('YYYY-MM-DD'));
    console.log('Today:', today.format('YYYY-MM-DD'));

    const age = today.diff(birthMoment, 'years');
    console.log('Calculated age:', age);

    return age;
  };

  // Handle age checkbox change
  const handleAgeCheckboxChange = (checked: boolean) => {
    if (checked) {
      // Use the selected DOB from state instead of form
      if (!selectedDob) {
        // Set error on the DOB field to show under the checkbox
        form.setFields([{
          name: 'dob',
          errors: ['Please select your date of birth first']
        }]);
        return false;
      }

      console.log('Selected DOB:', selectedDob);
      console.log('DOB type:', typeof selectedDob);
      console.log('Is dayjs object:', dayjs.isDayjs(selectedDob));

      const age = calculateAge(selectedDob);
      console.log('Final age:', age);

      if (age < 18) {
        // Set error on the accept_age field to show under the checkbox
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
    } else {
      setAgeValid(false);
      // Clear errors when unchecking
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

  // Username validation function
  const validateUsername = async (username: string) => {
    if (!username || username.length < 6) {
      return { valid: false, message: "Username must be at least 6 characters long" };
    }

    // Check for valid characters
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      return { valid: false, message: "Username can only contain letters, numbers, and underscores" };
    }

    setUsernameValidating(true);

    try {
      const response = await axios.post(`/api/auth/check-username`, {
        username: username
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      setUsernameValidating(false);
      if (response.data.available) {
        return { valid: true, message: "✅ Username is available!" };
      } else {
        return { valid: false, message: "❌ Username is already taken" };
      }
    } catch (error) {
      setUsernameValidating(false);
      console.error('Username validation error:', error);
      return { valid: false, message: "⚠️ Unable to check username availability" };
    }
  };

  // Handle username change with validation
  const handleUsernameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const username = e.target.value;
    form.setFieldsValue({ user_id: username });
  };

  // Handle nationality change
  const handleNationalityChange = (nationality: string) => {
    const isoCode = countryToIso[nationality];
    if (isoCode) {
      setSelectedCountryIso(isoCode);
      console.log(`Nationality changed to: ${nationality}, ISO code: ${isoCode}`);
    } else {
      console.warn(`No ISO code found for nationality: ${nationality}`);
    }
  };

  return (
    isOpen && (
      <div className="absolute w-full h-[100vh] inset-0 bg-black bg-opacity-50 z-[1000]">
        {contextHolder}
        <div
          ref={connectRef}
          style={{ top: 'max(50%, 350px)' }}
          className="absolute flex justify-center items-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-[25px]"
        >
          <DefaultAnimation>
            <div className="signup-modal flex flex-col rounded-[25px] flex-wrap bg-white w-[350px] sm:w-[600px] lg:w-[700px] max-h-[70vh] overflow-y-auto shadow-custom border-[0.6px] border-gray-light dark:border-gray-default [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-gray-400">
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
                      <p className="w-full text-[20px] font-bold leading-[23.41px] text-black dark:text-black py-2">Sign Up</p>
                    </div>

                    <div className="flex items-center justify-between w-full max-w-3xl mx-auto mb-8">
                      {steps.map((label, index) => {
                        const isActive = index + 1 === currentStep;
                        const isCompleted = index + 1 < currentStep;

                        return (
                          <div key={index} className={"flex items-center relative " + (index === steps.length - 1 ? "" : "w-full")}>
                            {/* Circle */}
                            <div className="flex flex-col items-center">
                              <div
                                className={`flex items-center justify-center w-10 h-10 rounded-full text-white font-semibold ${isCompleted
                                  ? "bg-green-500"
                                  : isActive
                                    ? "bg-green-500"
                                    : "bg-gray-300 text-gray-600"
                                  }`}
                              >
                                {label}
                              </div>
                            </div>

                            {/* Connector line */}
                            {index < steps.length - 1 && (
                              <div className="flex-1 h-1 bg-gray-300">
                                <div
                                  className={`h-1 ${isCompleted ? "bg-green-500" : ""
                                    }`}
                                  style={{ width: "100%" }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <Form
                      form={form}
                      layout="vertical"
                      onFinish={(values) => {
                        // Validate all fields across all steps before submission
                        form.validateFields().then(() => {
                          onFinish(values);
                        }).catch(() => {
                          // Silent validation - no error message
                        });
                      }}
                      scrollToFirstError
                    >
                      {/* Step 1: Account Setup */}
                      <div style={{ display: currentStep === 1 ? "block" : "none" }}>
                        <div className="flex flex-col w-full font-[400]">
                          <Form.Item
                            label={"Username"}
                            name="user_id"
                            className="mb-[16px]"
                          >
                            <Input
                              className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                              placeholder="Enter a unique username"
                              onChange={handleUsernameChange}
                              suffix={usernameValidating ? <span className="text-blue-500">Checking...</span> : null}
                            />
                          </Form.Item>

                          <Form.Item
                            name="email"
                            label="Email"
                            className="mb-[16px]"
                            rules={[
                              { required: true, message: "Please enter your email" },
                              { type: "email", message: "Please enter a valid email address" }
                            ]}
                          >
                            <Input
                              placeholder="example@example.com"
                              className={`w-full h-[40px] px-3 py-2 rounded-lg border focus:ring-1 focus:ring-blue-500 ${emailVerificationSent
                                ? 'border-gray-300 bg-gray-100 cursor-not-allowed'
                                : 'border-gray-300 focus:border-blue-500'
                                }`}
                              disabled={emailVerificationSent}
                            />
                          </Form.Item>

                          {/* Email Verification */}
                          <div className="mb-[16px]">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-2">
                              <Button
                                onClick={sendEmailVerification}
                                loading={emailCodeLoading}
                                disabled={emailVerified}
                                className="bg-blue-500 text-white hover:bg-blue-600 w-full sm:w-auto"
                              >
                                {emailVerificationSent ? 'Resend Code' : 'Send Verification Code'}
                              </Button>
                              {emailVerified && (
                                <FontAwesomeIcon icon={faCheck} className="text-green-500 text-lg" />
                              )}
                            </div>

                            {emailVerificationSent && !emailVerified && (
                              <div className="flex flex-col sm:flex-row items-center gap-2">
                                <Input
                                  placeholder="Enter verification code"
                                  value={emailCode}
                                  onChange={(e) => setEmailCode(e.target.value)}
                                  className="flex-1 w-full"
                                />
                                <Button onClick={verifyEmailCode} className="bg-green-500 text-white hover:bg-green-600 w-full sm:w-auto">
                                  Verify
                                </Button>
                              </div>
                            )}
                          </div>

                          {/* Password Fields Lock Notice */}
                          {!emailVerified && (
                            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <div className="flex-shrink-0">
                                  <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <div className="text-sm text-yellow-800">
                                  <p className="font-medium">Password Fields Locked</p>
                                  <p>Please verify your email address to unlock password fields and continue with registration.</p>
                                </div>
                              </div>
                            </div>
                          )}

                          <Form.Item
                            name="password"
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
                            className="mb-[16px]"
                            rules={[
                              {
                                required: true,
                                message: "Please enter a password",
                              },
                              {
                                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]{}])[A-Za-z\d@$!%*?&#^()[\]{}]{8,}$/,
                                message:
                                  "Password must be at least 8 characters, include uppercase, lowercase, special character and a number",
                              },
                            ]}
                            hasFeedback
                          >
                            <Input.Password
                              placeholder={emailVerified ? "Enter a secure password" : "Verify email to set password"}
                              disabled={!emailVerified}
                              className={`w-full h-[40px] px-3 py-2 rounded-lg border focus:ring-1 focus:ring-blue-500 ${emailVerified
                                ? 'border-gray-300 focus:border-blue-500'
                                : 'border-gray-300 bg-gray-100 cursor-not-allowed'
                                }`}
                            />
                          </Form.Item>

                          <Form.Item
                            name="confirm_password"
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
                            className="mb-[16px]"
                            dependencies={['password']}
                            rules={[
                              {
                                required: true,
                                message: "Please confirm your password",
                              },
                              ({ getFieldValue }) => ({
                                validator(_, value) {
                                  if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                  }
                                  return Promise.reject(new Error('The two passwords that you entered do not match!'));
                                },
                              }),
                            ]}
                            hasFeedback
                          >
                            <Input.Password
                              placeholder={emailVerified ? "Confirm your password" : "Verify email to confirm password"}
                              disabled={!emailVerified}
                              className={`w-full h-[40px] px-3 py-2 rounded-lg border focus:ring-1 focus:ring-blue-500 ${emailVerified
                                ? 'border-gray-300 focus:border-blue-500'
                                : 'border-gray-300 bg-gray-100 cursor-not-allowed'
                                }`}
                            />
                          </Form.Item>

                          <Form.Item
                            name="role"
                            label="Role"
                            className="mb-[16px]"
                          >
                            <Select placeholder="Select your role" className="w-full h-[40px] rounded-lg">
                              {roleOptions.map((role) => (
                                <Select.Option key={role.value} value={role.value}>
                                  {role.label}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>

                          <Form.Item
                            name="security_question"
                            label="Security Question"
                            className="mb-[16px]"
                          >
                            <Select placeholder="Choose a security question" className="w-full h-[40px] rounded-lg">
                              {securityQuestions.map((question, index) => (
                                <Select.Option key={index} value={question}>
                                  {question}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>

                          <Form.Item
                            name="security_answer"
                            label="Security Answer"
                            className="mb-[16px]"
                          >
                            <Input placeholder="Enter your answer" className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                          </Form.Item>

                          {/* Hidden field to track email verification */}
                          <Form.Item name="email_verified" hidden>
                            <Input type="hidden" />
                          </Form.Item>
                        </div>

                        <div className="flex justify-center mt-3">
                          <button
                            type="button"
                            className="hover:scale-105 bg-secondary-default font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                            onClick={() => nextStep()}
                          >
                            Next
                          </button>
                        </div>
                      </div>

                      {/* Step 2: Personal Information */}
                      <div style={{ display: currentStep === 2 ? "block" : "none" }}>
                        <div className="flex flex-col w-full font-[400]">
                          {/* First Name and Last Name - Responsive */}
                          <div className="flex flex-col sm:flex-row gap-4 mb-[16px]">
                            <Form.Item
                              label={"First Name"}
                              name="first_name"
                              className="flex-1 mb-0"
                              rules={[
                                {
                                  required: true,
                                  message: "Please enter First Name",
                                },
                              ]}
                            >
                              <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                            </Form.Item>

                            <Form.Item
                              label={"Last Name"}
                              name="last_name"
                              className="flex-1 mb-0"
                              rules={[
                                {
                                  required: true,
                                  message: "Please enter Last Name",
                                },
                              ]}
                            >
                              <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:ring-1 focus:ring-blue-500" />
                            </Form.Item>
                          </div>



                          <Form.Item
                            name="email"
                            label="Email"
                            className="mb-[16px]"
                          >
                            <Input
                              placeholder="Email from Step 1"
                              className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 bg-gray-100 cursor-not-allowed"
                              disabled
                              value={form.getFieldValue("email")}
                            />
                          </Form.Item>

                          <Form.Item
                            name="country"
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
                            className="mb-[16px]"
                            rules={[{ required: true, message: "Please enter your country of residence" }]}
                          >
                            <Input
                              placeholder={isDetectingLocation ? "Detecting your country..." : "Enter your country of residence"}
                              className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                              disabled={isDetectingLocation}
                            />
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
                            className="mb-[16px]"
                            rules={[
                              {
                                required: true,
                                message: "Please enter City",
                              },
                            ]}
                          >
                            <Input
                              className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                              placeholder={isDetectingLocation ? "Detecting your city..." : "Enter your city"}
                              disabled={isDetectingLocation}
                            />
                          </Form.Item>

                          <Form.Item
                            name="nationality"
                            label="Nationality"
                            className="mb-[16px]"
                            rules={[
                              { required: true, message: "Please enter your nationality" },
                              {
                                validator: (_, value) => {
                                  if (!value) return Promise.resolve();

                                  // Check if the entered value matches any nationality in our list
                                  const normalizedValue = value.trim().toLowerCase();
                                  const isNationalityValid = nationalities.some(nationality =>
                                    nationality.toLowerCase() === normalizedValue
                                  );

                                  if (isNationalityValid) {
                                    return Promise.resolve();
                                  } else {
                                    return Promise.reject(new Error("Please enter a valid nationality"));
                                  }
                                }
                              }
                            ]}
                          >
                            <Select
                              showSearch
                              placeholder="Select your nationality"
                              className="w-full h-[40px] rounded-lg"
                              filterOption={(input, option) =>
                                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                              }
                              optionFilterProp="children"
                              onChange={handleNationalityChange}
                            >
                              {nationalities.map((nationality) => (
                                <Select.Option key={nationality} value={nationality}>
                                  {nationality}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>

                          <Form.Item
                            label={
                              <div className="flex items-center space-x-2">
                                <span>Telephone</span>
                                {isDetectingLocation && (
                                  <div className="flex items-center text-xs text-blue-600">
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                                    <span>Detecting location...</span>
                                  </div>
                                )}
                              </div>
                            }
                            name="phone"
                            className="mb-[16px]"
                            rules={[
                              { required: true, message: "Please enter your telephone number" },
                              {
                                pattern: /^[0-9]{6,}$/,
                                message: "Invalid phone number",
                              },
                            ]}
                          >
                            <PhoneInput
                              country={selectedCountryIso}
                              value={form.getFieldValue("phone")}
                              onChange={(value) => form.setFieldsValue({ phone: value })}
                              inputStyle={{ width: "100%", height: "40px" }}
                              enableSearch
                              disabled={isDetectingLocation}
                              inputProps={{
                                name: "phone",
                                required: true,
                                autoFocus: false,
                              }}
                            />
                          </Form.Item>

                          <Form.Item
                            name="dob"
                            label="Date of Birth"
                            className="mb-[16px]"
                            rules={[
                              { required: true, message: "Please select date of birth" },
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
                          >
                            <Input
                              type="date"
                              className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                              max={moment().format('YYYY-MM-DD')}
                              onChange={(e) => {
                                const dateValue = e.target.value;
                                console.log('Date input onChange - Selected date:', dateValue);
                                if (dateValue) {
                                  const date = dayjs(dateValue);
                                  console.log('Date input onChange - Formatted date:', date.format('YYYY-MM-DD'));
                                  setSelectedDob(date);
                                } else {
                                  setSelectedDob(null);
                                }
                              }}
                            />
                          </Form.Item>

                          <Form.Item
                            name="sex"
                            label="Sex"
                            className="mb-[16px]"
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
                            name="accept_age"
                            valuePropName="checked"
                            className="mb-[0px]"
                            rules={[
                              {
                                validator: (_, value) => {
                                  if (!value) {
                                    return Promise.reject(new Error("You must confirm your age"));
                                  }

                                  // Check if DOB is selected first
                                  if (!selectedDob) {
                                    return Promise.reject(new Error("Please select your date of birth first"));
                                  }

                                  // Check if age is actually valid based on DOB
                                  if (!ageValid) {
                                    return Promise.reject(new Error("You must be at least 18 years old based on your date of birth"));
                                  }

                                  return Promise.resolve();
                                },
                              },
                            ]}
                          >
                            <Checkbox
                              onChange={(e) => {
                                const isValid = handleAgeCheckboxChange(e.target.checked);
                                if (!isValid) {
                                  // Uncheck the checkbox if validation fails
                                  form.setFieldsValue({ accept_age: false });
                                }
                              }}
                            >
                              I&apos;m over 18 years of age
                            </Checkbox>
                          </Form.Item>
                        </div>
                        <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-3">
                          <button
                            type="button"
                            className="hover:scale-105 bg-gray-500 font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                            onClick={() => {
                              setCurrentStep(currentStep - 1);
                              // Scroll to top immediately after step change
                              scrollToTop();
                            }}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            className="hover:scale-105 bg-secondary-default font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                            onClick={() => nextStep()}
                          >
                            Next
                          </button>
                        </div>
                      </div>

                      {/* Step 3: Address and Final Details */}
                      <div style={{ display: currentStep === 3 ? "block" : "none" }}>
                        <div className="flex flex-col w-full font-[400]">
                          <Form.Item
                            label={"Street"}
                            name="street"
                            className="mb-[16px]"
                            rules={[
                              {
                                required: true,
                                message: "Please enter Street",
                              },
                            ]}
                          >
                            <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                          </Form.Item>

                          <Form.Item
                            label={"House Number"}
                            name="house_number"
                            className="mb-[16px]"
                            rules={[
                              {
                                required: true,
                                message: "Please enter House Number",
                              },
                            ]}
                          >
                            <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                          </Form.Item>

                          <Form.Item
                            label={"Postal Code"}
                            name="zipcode"
                            className="mb-[16px]"
                            rules={[
                              {
                                required: true,
                                message: "Please enter Postal Code",
                              },
                              {
                                pattern: /^[A-Za-z0-9\s\-]{4,10}$/,
                                message: "Invalid postal code format",
                              },
                            ]}
                          >
                            <Input className="w-full h-[40px] px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                          </Form.Item>

                          <Form.Item
                            name="bankroll_currency"
                            label="Bankroll Currency"
                            className="mb-[16px]"
                            rules={[{ required: true, message: "Please select a currency" }]}
                          >
                            <Select placeholder="Select your preferred currency" className="w-full h-[40px] rounded-lg">
                              {currencies.map((currency) => (
                                <Select.Option key={currency.code} value={currency.code}>
                                  <span className="flex items-center">
                                    <span className="mr-2 font-bold">{currency.symbol}</span>
                                    <span>{currency.name} ({currency.code})</span>
                                  </span>
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>

                          <Form.Item
                            name="accept_terms"
                            valuePropName="checked"
                            className="mb-[16px]"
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
                                checked={form.getFieldValue("accept_terms") || false}
                                disabled
                              />
                              <span className="ml-2 text-sm">
                                I accept these {" "}
                                <button
                                  type="button"
                                  className="text-blue-500 underline"
                                  onClick={() => setIsTermsModalOpen(true)}
                                >
                                  Terms and Conditions
                                </button>{" "}
                                and {" "}
                                <button
                                  type="button"
                                  className="text-blue-500 underline"
                                  onClick={() => setIsTermsModalOpen(true)}
                                >
                                  Privacy Policy
                                </button>
                              </span>
                            </div>
                          </Form.Item>

                          {/* Hidden field to track mobile verification */}
                          <Form.Item name="mobile_verified" hidden>
                            <Input type="hidden" />
                          </Form.Item>
                        </div>

                        {/* reCAPTCHA */}
                        <div className="flex justify-center mb-4">
                          {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? (
                            <ReCAPTCHA
                              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                              onChange={handleRecaptchaChange}
                              onExpired={handleRecaptchaExpired}
                            />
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

                        <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-3">
                          <button
                            type="button"
                            className="hover:scale-105 bg-gray-500 font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                            onClick={() => {
                              setCurrentStep(currentStep - 1);
                              // Scroll to top immediately after step change
                              scrollToTop();
                            }}
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={!recaptchaToken}
                            className="hover:scale-105 bg-secondary-default font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => nextStep()}
                          >
                            {!recaptchaToken ? "Complete reCAPTCHA" : "Next"}
                          </button>
                        </div>
                      </div>

                      {/* Step 4: Review Information */}
                      <div style={{ display: currentStep === 4 ? "block" : "none" }}>
                        <div className="flex flex-col w-full font-[400]">
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Review Your Information</h3>
                            <p className="text-sm text-gray-600 mb-4">Please review all the information you&apos;ve provided before creating your account.</p>
                          </div>

                          {/* Account Information Section */}
                          <div className="mb-6">
                            <h4 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Account Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Form.Item label="Username" className="mb-2">
                                <Input
                                  value={form.getFieldValue("user_id")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Email" className="mb-2">
                                <Input
                                  value={form.getFieldValue("email")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Role" className="mb-2">
                                <Input
                                  value={form.getFieldValue("role")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Security Question" className="mb-2">
                                <Input
                                  value={form.getFieldValue("security_question")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                            </div>
                          </div>

                          {/* Personal Information Section */}
                          <div className="mb-6">
                            <h4 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Personal Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Form.Item label="First Name" className="mb-2">
                                <Input
                                  value={form.getFieldValue("first_name")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Last Name" className="mb-2">
                                <Input
                                  value={form.getFieldValue("last_name")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Date of Birth" className="mb-2">
                                <Input
                                  value={form.getFieldValue("dob")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Sex" className="mb-2">
                                <Input
                                  value={form.getFieldValue("sex") ? form.getFieldValue("sex").charAt(0).toUpperCase() + form.getFieldValue("sex").slice(1) : ''}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Phone" className="mb-2">
                                <Input
                                  value={form.getFieldValue("phone")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Country" className="mb-2">
                                <Input
                                  value={form.getFieldValue("country")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="City" className="mb-2">
                                <Input
                                  value={form.getFieldValue("city")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Nationality" className="mb-2">
                                <Input
                                  value={form.getFieldValue("nationality")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                            </div>
                          </div>

                          {/* Address Information Section */}
                          <div className="mb-6">
                            <h4 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Address Information</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Form.Item label="Street" className="mb-2">
                                <Input
                                  value={form.getFieldValue("street")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="House Number" className="mb-2">
                                <Input
                                  value={form.getFieldValue("house_number")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Postal Code" className="mb-2">
                                <Input
                                  value={form.getFieldValue("zipcode")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                              <Form.Item label="Bankroll Currency" className="mb-2">
                                <Input
                                  value={form.getFieldValue("bankroll_currency")}
                                  disabled
                                  className="bg-gray-50"
                                />
                              </Form.Item>
                            </div>
                          </div>

                          {/* Verification Status Section */}
                          <div className="mb-6">
                            <h4 className="text-md font-semibold text-gray-700 mb-3 border-b pb-2">Verification Status</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">Email Verification:</span>
                                {emailVerified ? (
                                  <span className="text-green-600 flex items-center">
                                    <FontAwesomeIcon icon={faCheck} className="mr-1" />
                                    Verified
                                  </span>
                                ) : (
                                  <span className="text-red-600">Not Verified</span>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">Age Confirmation:</span>
                                {form.getFieldValue("accept_age") ? (
                                  <span className="text-green-600 flex items-center">
                                    <FontAwesomeIcon icon={faCheck} className="mr-1" />
                                    Confirmed
                                  </span>
                                ) : (
                                  <span className="text-red-600">Not Confirmed</span>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">Terms Acceptance:</span>
                                {form.getFieldValue("accept_terms") ? (
                                  <span className="text-green-600 flex items-center">
                                    <FontAwesomeIcon icon={faCheck} className="mr-1" />
                                    Accepted
                                  </span>
                                ) : (
                                  <span className="text-red-600">Not Accepted</span>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium">reCAPTCHA:</span>
                                {recaptchaToken ? (
                                  <span className="text-green-600 flex items-center">
                                    <FontAwesomeIcon icon={faCheck} className="mr-1" />
                                    Completed
                                  </span>
                                ) : (
                                  <span className="text-red-600">Not Completed</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-3">
                          <button
                            type="button"
                            className="hover:scale-105 bg-gray-500 font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                            onClick={() => {
                              setCurrentStep(currentStep - 1);
                              // Scroll to top immediately after step change
                              scrollToTop();
                            }}
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            disabled={loading}
                            className="hover:scale-105 bg-[#16153D] font-[500] text-[16px] sm:text-[18px] w-full sm:w-[30%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {loading ? "Creating Account..." : "Register"}
                          </button>
                        </div>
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

export default SignupModal;