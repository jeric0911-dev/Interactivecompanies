"use client"; // Add this line
import React, { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClose } from '@fortawesome/free-solid-svg-icons';
// import { usePathname } from "next/navigation";
// import Link from 'next/link';
import Image from 'next/image';


interface User {
    user_id: string;
    [key: string]: string | number | boolean | undefined;
}

interface ConnectProps {
    isOpen: boolean;
    onClose: () => void;
    openConnect: () => void;
    openLogin: () => void;
    openSignup: () => void;
    openCompanyForm: (selectedType: string) => void;
    user?: User | null;
    logout?: () => void;
    timeRemaining?: string;
    isWarningActive?: boolean;
    // handeConnected: (value: number) => void;
}

const SideBar: React.FC<ConnectProps> = ({ isOpen, onClose, openLogin, openSignup, openCompanyForm, user, logout, timeRemaining, isWarningActive }) => {

    // const pathname = usePathname()
    const connectRef = useRef<HTMLDivElement | null>(null);
    const [showSignupDropdown, setShowSignupDropdown] = useState<boolean>(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (connectRef.current && !connectRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    useEffect(() => {
        const handleClickOutsideDropdown = (event: MouseEvent) => {
            const target = event.target as Node;
            const dropdown = document.querySelector('.signup-dropdown');
            const signupButton = document.querySelector('.signup-button');

            if (dropdown && !dropdown.contains(target) && signupButton && !signupButton.contains(target)) {
                setShowSignupDropdown(false);
            }
        };

        if (showSignupDropdown) {
            document.addEventListener('mousedown', handleClickOutsideDropdown);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutsideDropdown);
        };
    }, [showSignupDropdown]);



    const handleSignupClick = () => {
        setShowSignupDropdown(!showSignupDropdown);
    };

    const handleSignupOptionClick = (option: string) => {
        setShowSignupDropdown(false);

        if (option === 'Partner' || option === 'Partner Portal') {
            openCompanyForm(option);
        } else {
            openSignup();
        }
        onClose();
    };

    return (
        <>
            {isOpen &&
                (<div className={`absolute w-full h-[100vh] inset-0 bg-black bg-opacity-50 z-50`}>
                    <div ref={connectRef} className={`absolute h-full w-[320px] bg-[#16153D] flex flex-col top-0 left-0 py-[15px] px-[18px] space-y-3 overflow-auto`}>
                        <div className="flex justify-between items-center">
                            <div className={``}>
                                <Image src="/assets/image/i-logo-f.png" alt="User" className="w-[150px]" width={150} height={75} />
                            </div>
                            <div className="flex justify-end">
                                <button onClick={onClose}>
                                    <FontAwesomeIcon
                                        icon={faClose}
                                        className="text-[28px] font-extrabold text-black dark:text-white"
                                    />
                                </button>
                            </div>
                        </div>
                        <div className="flex justify-center items-center gap-4 ">
                            {user ? (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="text-white text-sm font-normal">{user.user_id}</div>
                                    <button
                                        className={`hover:scale-105 bg-secondary-default text-white font-bold text-sm py-2 px-4 rounded-lg hover:bg-secondary-default hover:text-white transition duration-200 ${isWarningActive ? 'animate-pulse' : ''}`}
                                        onClick={() => {
                                            logout?.();
                                            onClose();
                                        }}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className="flex items-center gap-2">
                                                <Image src="/assets/image/i-user.png" alt="User" className="user-icon" width={16} height={16} style={{ marginBottom: '-20px' }} />

                                                <span className="text-white font-bold">Logout</span>
                                            </div>
                                            {timeRemaining && (
                                                <div className={`text-xs font-mono mt-1 ${isWarningActive ? 'text-white animate-pulse' : 'text-white'}`} style={{ marginLeft: '21px', fontSize: '16px' }}>
                                                    {isWarningActive && '⚠️ '}{timeRemaining}
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <button
                                        className='hover:scale-105 sidebar-btn text-green-default font-[500] text-[18px] leading-[24px] py-[5px] px-[10px] rounded-[10px] w-[120px] hover:bg-green-default hover:text-white transition duration-200'
                                        onClick={() => {
                                            openLogin();
                                            onClose();
                                        }}
                                    >
                                        Login
                                    </button>
                                    <div className="relative">
                                        <button
                                            className='signup-button hover:scale-105 text-center border sidebar-btn text-white dark:text-black  font-[500] text-[18px] leading-[24px] py-[5px] px-[10px] rounded-[10px] w-[120px] hover:text-green-default dark:hover:text-white hover:bg-opacity-0 transition duration-200'
                                            onClick={handleSignupClick}
                                        >
                                            Sign Up
                                        </button>
                                        {showSignupDropdown && (
                                            <div className="signup-dropdown absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50 min-w-[160px]">
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => handleSignupOptionClick('Partner')}
                                                >
                                                    Partner
                                                </div>
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => handleSignupOptionClick('Country Manager')}
                                                >
                                                    Country Manager
                                                </div>
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => handleSignupOptionClick('Affiliate')}
                                                >
                                                    Affiliate
                                                </div>
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => handleSignupOptionClick('sub-affiliate')}
                                                >
                                                    Sub-Affiliate
                                                </div>
                                                <div
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => handleSignupOptionClick('Partner Portal')}
                                                >
                                                    Partner Portal
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                        {/* <div className="flex flex-col gap-1">
                            <Link onClick={onClose} href="/partner" className={`flex p-2 px-5 font-semibold text-lg rounded-lg dark:text-white  ${pathname === "/partner" ? "bg-light-light dark:bg-gray-default" : ""}`}>Partner</Link>
                            <Link onClick={onClose} href="/portals" className={`flex p-2 px-5  font-semibold text-lg rounded-lg dark:text-white  ${pathname === "/portals" ? "bg-light-light dark:bg-gray-default" : ""}`}>Portal</Link>
                            <Link onClick={onClose} href="/" className={`flex p-2 px-5  font-semibold text-lg rounded-lg dark:text-white ${pathname === "/" ? "bg-light-light dark:bg-gray-default" : ""}`}>Affiliate</Link>

                            <Link onClick={onClose} href="/info" className={`flex p-2 px-5  font-semibold text-lg rounded-lg dark:text-white  ${pathname === "/info" ? "bg-light-light dark:bg-gray-default" : ""}`}>Who we are</Link>
                            <Link onClick={onClose} href="/service" className={`flex p-2 px-5  font-semibold text-lg rounded-lg dark:text-white  ${pathname === "/service" ? "bg-light-light dark:bg-gray-default" : ""}`}>Our Services</Link>
                        </div> */}
                        <div className="h-full"></div>
                    </div>
                </div>)}
        </>
    );
};

export default SideBar;