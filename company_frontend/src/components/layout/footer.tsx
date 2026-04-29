import { faClose } from '@fortawesome/free-solid-svg-icons/faClose';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import Image from 'next/image';

const Footer: React.FC = () => {
    const [showPrivacy, setShowPrivacy] = useState(false);
    const [showCookies, setShowCookies] = useState(false);

    return (
        <>


            <div className="w-full  p-1 footer-wrapper h-[350px] xl:h-[100px]">
                <div className="mx-auto flex flex-col xl:flex-row xl:flex-wrap py-1 align-center">
                    <div className="w-full xl:w-[30%] px-4 py-1 copy-sec">
                        <Image src="/assets/image/i-logo-f.png" alt="payment" className="footer-logo" width={100} height={50} />
                        <p>128, City Road, London, EC1V 2NX, UNITED
                            KINGDOM
                            <small>Company Number: 16357095</small></p>
                    </div>

                    <div className="w-full xl:w-[30%] px-4 py-1 copyright">
                        <span>© 2025 Interactive companies limited <br></br>All rights reserved</span>

                    </div>

                    <div className="w-full xl:w-[20%] px-4 py-1 follow">
                        <div className='social-icons'>
                            <span>Follow Us</span>
                            <div className='icon-wrap'>
                                <Image src="/assets/image/linkedin.png" alt="linkedin" className="social-icon" width={24} height={24} />
                                <Image src="/assets/image/facebook.png" alt="facebook" className="social-icon" width={24} height={24} />
                                <Image src="/assets/image/insta.png" alt="insta" className="social-icon" width={24} height={24} />
                            </div>
                        </div>

                        <div className='contact-info'>
                            {/* <a href='tel:+1234567890'><Image src="/assets/image/i--phone.png" alt="User" className="Logo" width={16} height={16} /> +1234567890</a> */}
                            <a href='mailto:info@interactivecompanies.co.uk'><Image src="/assets/image/i-mail.png" alt="User" className="Logo" width={16} height={16} /> info@interactivecompanies.co.uk</a>
                        </div>

                    </div>

                    <div className="w-full xl:w-[20%] px-4 py-1">
                        <div className='footer-menu'>

                            <div className='payment-icons'>
                                <a href="https://www.mastercard.us/en-us.html" target="_blank" rel="noopener noreferrer">
                                    <Image src="/assets/image/mastercard.png" alt="Mastercard" className="payment-icon" width={40} height={25} />
                                </a>
                                <a href="https://stripe.com/" target="_blank" rel="noopener noreferrer">
                                    <Image src="/assets/image/stripe.png" alt="Stripe" className="payment-icon" width={40} height={25} />
                                </a>
                                <a href="https://usa.visa.com/" target="_blank" rel="noopener noreferrer">
                                    <Image src="/assets/image/visa.png" alt="Visa" className="payment-icon" width={40} height={25} />
                                </a>
                                <a href="#" target="_blank" rel="noopener noreferrer">
                                    <Image src="/assets/image/chat.png" alt="Visa" className="payment-icon chat" width={40} height={25} />
                                </a>
                            </div>
                            <div className='footer-links'>
                                <button onClick={() => setShowCookies(true)}>Cookies Policy</button>
                                <button onClick={() => setShowPrivacy(true)}>Privacy Policy</button>
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            {/* Privacy Modal */}
            {showPrivacy && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 cookies-popup p-4">
                    <div className="bg-white p-6 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className='flex flex-col gap-4'>
                            <div className='flex justify-between items-center sticky top-0 bg-white pb-4 border-b'>
                                <h2 className="text-2xl font-bold">Privacy Policy</h2>
                                <button onClick={() => setShowPrivacy(false)}>
                                    <FontAwesomeIcon
                                        icon={faClose}
                                        className="text-[28px] font-extrabold text-black dark:text-white"
                                    />
                                </button>
                            </div>

                            <div className="text-sm text-black space-y-4 leading-relaxed">
                                <div className="text-center font-semibold">
                                    <p className="text-lg font-bold mb-2">Interactive Companies Limited</p>
                                    <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                                    <p>Company Number: 16357095</p>
                                    <p>Email: info@interactivecompanies.co.uk</p>
                                </div>

                                <div className="text-center italic">
                                    <p>Effective Date: [Insert Date]</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">1. Introduction</h3>
                                    <p className="mb-2">Interactive Companies Limited (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) respects your privacy and is committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, and protect your information when you interact with our services, website, and platforms.</p>
                                    <p>We comply with the UK General Data Protection Regulation (UK GDPR), the EU General Data Protection Regulation (EU GDPR), and other applicable data protection laws.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">2. Data We Collect</h3>
                                    <p className="mb-2">We may collect the following types of personal data:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li><strong>Identification Data:</strong> Name, date of birth, identification documents.</li>
                                        <li><strong>Contact Data:</strong> Email address, telephone number, postal address.</li>
                                        <li><strong>Account Data:</strong> Username, password, preferences.</li>
                                        <li><strong>Financial Data:</strong> Payment details, transaction history (where applicable).</li>
                                        <li><strong>Technical Data:</strong> IP address, browser type, operating system, cookies, and usage logs.</li>
                                        <li><strong>Marketing Data:</strong> Communication preferences and feedback.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">3. How We Collect Your Data</h3>
                                    <p className="mb-2">We collect your personal data in the following ways:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Directly from you when you register, contact us, or use our services.</li>
                                        <li>Automatically through cookies and analytics tools when you visit our website.</li>
                                        <li>From third parties such as payment providers, partners, or public databases.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">4. How We Use Your Data</h3>
                                    <p className="mb-2">We use your data for:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Providing and managing our services.</li>
                                        <li>Processing payments and transactions.</li>
                                        <li>Responding to inquiries and customer support.</li>
                                        <li>Complying with legal and regulatory obligations.</li>
                                        <li>Improving our website and services.</li>
                                        <li>Sending marketing communications (with your consent).</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">5. Legal Basis for Processing</h3>
                                    <p className="mb-2">We process your data based on one or more of the following legal grounds:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Performance of a contract with you.</li>
                                        <li>Compliance with legal obligations.</li>
                                        <li>Legitimate interests pursued by us or a third party.</li>
                                        <li>Your consent, when required.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">6. Sharing Your Data</h3>
                                    <p className="mb-2">We may share your personal data with:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Service providers (e.g., IT, hosting, payment processors).</li>
                                        <li>Regulatory authorities and law enforcement agencies.</li>
                                        <li>Business partners (with your consent, where required).</li>
                                    </ul>
                                    <p className="mt-2">We ensure all third parties respect your data privacy and security.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">7. International Data Transfers</h3>
                                    <p>Your data may be transferred to and processed in countries outside the UK/EEA. Where such transfers occur, we implement appropriate safeguards such as standard contractual clauses.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">8. Data Retention</h3>
                                    <p>We retain your personal data only for as long as necessary to fulfil the purposes for which it was collected, or as required by law.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">9. Your Rights</h3>
                                    <p className="mb-2">Under applicable data protection laws, you have the right to:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Access, rectify, or erase your personal data.</li>
                                        <li>Restrict or object to processing.</li>
                                        <li>Data portability.</li>
                                        <li>Withdraw consent at any time (where processing is based on consent).</li>
                                        <li>Lodge a complaint with a supervisory authority.</li>
                                    </ul>
                                    <p className="mt-2">To exercise your rights, contact us at info@interactivecompanies.co.uk.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">10. Security Measures</h3>
                                    <p>We use technical and organisational measures to protect your personal data from unauthorised access, loss, misuse, or disclosure.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">11. Cookies Policy</h3>
                                    <p>We use cookies to enhance your browsing experience, analyse traffic, and deliver personalised content. You can manage your cookie preferences via your browser settings.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">12. Changes to This Policy</h3>
                                    <p>We may update this Privacy Policy from time to time. Any changes will be posted on our website with an updated effective date.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">13. Contact Us</h3>
                                    <p className="mb-2">For any questions or concerns regarding this Privacy Policy or our data practices, please contact:</p>
                                    <div className="text-center">
                                        <p className="font-semibold">Interactive Companies Limited</p>
                                        <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                                        <p>Email: info@interactivecompanies.co.uk</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setShowPrivacy(false)}
                                className="bg-primary-default text-white py-2 px-6 rounded hover:bg-secondary-default"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cookies Modal */}
            {showCookies && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 cookies-popup p-4">
                    <div className="bg-white p-6 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className='flex flex-col gap-4'>
                            <div className='flex justify-between items-center sticky top-0 bg-white pb-4 border-b'>
                                <h2 className="text-2xl font-bold">Cookies Policy</h2>
                                <button onClick={() => setShowCookies(false)}>
                                    <FontAwesomeIcon
                                        icon={faClose}
                                        className="text-[28px] font-extrabold text-black dark:text-white"
                                    />
                                </button>
                            </div>

                            <div className="text-sm text-black space-y-4 leading-relaxed">
                                <div className="text-center font-semibold">
                                    <p className="text-lg font-bold mb-2">Interactive Companies Limited</p>
                                    <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                                    <p>Company Number: 16357095</p>
                                    <p>Email: info@interactivecompanies.co.uk</p>
                                </div>

                                <div className="text-center italic">
                                    <p>Effective Date: 10 August 2025</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">1. Introduction</h3>
                                    <p>This Cookies Policy explains how Interactive Companies Limited (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) uses cookies and similar technologies on our website and platforms. It should be read in conjunction with our Privacy Policy.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">2. What are cookies?</h3>
                                    <p>Cookies are small text files placed on your device when you visit a website. They are widely used to make websites work more efficiently and to provide information to website owners.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">3. Types of cookies we use</h3>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li><strong>Strictly Necessary Cookies:</strong> Essential for the operation of our website, such as enabling navigation and access to secure areas.</li>
                                        <li><strong>Performance Cookies:</strong> Collect anonymous information on how visitors use our website, helping us improve its functionality.</li>
                                        <li><strong>Functionality Cookies:</strong> Remember your preferences and personalise your experience.</li>
                                        <li><strong>Targeting/Advertising Cookies:</strong> Track your browsing habits to deliver relevant advertising (only with your consent).</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">4. How we use cookies</h3>
                                    <p className="mb-2">We use cookies to:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li>Enable core website functions.</li>
                                        <li>Analyse website traffic and usage.</li>
                                        <li>Improve user experience.</li>
                                        <li>Provide personalised content and marketing (where consent is given).</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">5. Third-party cookies</h3>
                                    <p>Some cookies on our website are placed by third parties such as analytics providers or advertising networks. These third parties may use cookies to collect information about your online activities over time and across different websites.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">6. Consent and managing cookies</h3>
                                    <p>When you first visit our website, we will ask for your consent to use non-essential cookies. You can manage or withdraw your consent at any time by visiting our Cookie Settings page or by adjusting your browser settings.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">7. How to control cookies through your browser</h3>
                                    <p className="mb-2">Most browsers allow you to block or delete cookies through their settings. However, blocking essential cookies may impact the functionality of our website. For more information on how to manage cookies in popular browsers, visit:</p>
                                    <ul className="list-disc pl-6 space-y-1">
                                        <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Chrome</a></li>
                                        <li><a href="https://support.mozilla.org/en-US/kb/enable-and-disable-cookies-website-preferences" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Mozilla Firefox</a></li>
                                        <li><a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Safari</a></li>
                                        <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Microsoft Edge</a></li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">8. Changes to this Cookies Policy</h3>
                                    <p>We may update this Cookies Policy from time to time. Updates will be posted on this page with the updated effective date.</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-2">9. Contact Us</h3>
                                    <p className="mb-2">For any questions or concerns regarding this Cookies Policy, please contact:</p>
                                    <div className="text-center">
                                        <p className="font-semibold">Interactive Companies Limited</p>
                                        <p>28, City Road, London, EC1V 2NX, United Kingdom</p>
                                        <p>Company Number: 16357095</p>
                                        <p>Email: info@interactivecompanies.co.uk</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setShowCookies(false)}
                                className="bg-primary-default text-white py-2 px-6 rounded hover:bg-secondary-default"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/*  <div className='w-full bg-white dark:bg-[#16153D] shadow-custom-green px-4 py-2 md:px-16 md:py-4 h-[20vh] md:h-[15vh]'>
           <div className='flex flex-col md:flex-row justify-between items-center space-y-1 relative'>
                <div className='flex flex-col gap-2 w-full items-center md:items-start justify-center'>
                    <p className="text-[14px] font-bold leading-[16.41px] text-white">
                        INTERACTIVE COMPANIES LIMITED
                    </p>
                    <p className="text-[12px] font-normal leading-[16.41px] text-gray-light text-start">
                        128, City Road, London, EC1V 2NX, UNITED KINGDOM
                    </p>
                    <p className="text-[12px] font-normal leading-[16.41px] text-gray-light">
                        Company Number: 16357095
                    </p>
                </div>

                <p className="flex w-full font-semibold justify-center text-[14px] text-center font-[300] leading-[30px] text-gray-light dark:text-white">
                    © 2025 Our Company
                </p>

                <div className='hidden md:flex flex-row w-full'>
                    <div className="flex w-full items-center gap-4 justify-end">
                        <a href="https://www.mastercard.us/en-us.html" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/image/mastercard.png" alt="Mastercard" className="w-[30px] h-[20px]" />
                        </a>
                        <a href="https://stripe.com/" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/image/stripe.png" alt="Stripe" className="w-[30px] h-[20px]" />
                        </a>
                        <a href="https://usa.visa.com/" target="_blank" rel="noopener noreferrer">
                            <img src="/assets/image/visa.png" alt="Visa" className="w-[30px] h-[20px]" />
                        </a>
                    </div>
                    <div className="flex flex-col gap-2 w-full items-center md:items-end justify-end">
                        <button
                            onClick={() => setShowPrivacy(true)}
                            className="text-[14px] font-normal leading-[16.41px] text-gray-light hover:font-bold hover:text-white"
                        >
                            Privacy
                        </button>
                        <button
                            onClick={() => setShowCookies(true)}
                            className="text-[14px] font-normal leading-[16.41px] text-gray-light hover:font-bold hover:text-white"
                        >
                            Cookies
                        </button>
                    </div>
                </div>
            </div> 

           
        </div>*/}
        </>
    );
};

export default Footer;
