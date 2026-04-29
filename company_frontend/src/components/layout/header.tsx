"use client";
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from "next/navigation";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { message, Select } from 'antd';

import Connect from '../connect';
import SideBar from '../sidebar';
import ConnectedWallet from '../connectedWallet';
import LoginModal from '../loginModal';
import SignupModal from '../signupModal';
import CompanyFormModal from '../companyFormModal';
import UserAccountPanel from '../userAccountPanel';
import useAuth from "../../hook/useAuth";
import sessionMonitor from "../../services/sessionMonitor";

const Header: React.FC = () => {
    const user = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [messageApi, contextHolder] = message.useMessage();

    const [isSideBar, setSideBar] = useState(false);
    const [isConnectedStatus, setIsConnectedStatus] = useState(0);
    // const [isLoggedIn] = useState<boolean>(false);
    const [isConnectOpen, setIsConnectOpen] = useState<boolean>(false);
    const [openLogin, setOpenLogin] = useState<boolean>(false);
    const [openSignup, setOpenSignup] = useState<boolean>(false);
    const [openCompanyForm, setOpenCompanyForm] = useState<boolean>(false);
    const [refresh, setRefresh] = useState(false);
    const [selectedSignupType, setSelectedSignupType] = useState<string>('');
    const [timeRemaining, setTimeRemaining] = useState<string>('');
    const [isWarningActive, setIsWarningActive] = useState<boolean>(false);

    const handleHome = () => router.push("/");
    // const handeConnected = (value: number) => setIsConnectedStatus(value);
    const handeCloseConnected = () => setIsConnectedStatus(0);
    const handleSideBar = () => setSideBar(prev => !prev);
    const closeSideBr = () => setSideBar(false);
    const openConnect = () => setIsConnectOpen(true);
    const closeConnect = () => setIsConnectOpen(false);

    const handleSignupTypeChange = (value: string) => {
        setSelectedSignupType(value);
        if (value === 'Partner' || value === 'Partner Portal') {
            setOpenCompanyForm(true);
        } else {
            setOpenSignup(true);
        }
    };

    const handleSignupClick = () => {
        setSelectedSignupType(''); // Reset the selected signup type
        setOpenSignup(true);
    };



    const logout = useCallback(() => {
        // Show loading message
        messageApi.loading({
            content: "Logging out...",
            key: "logoutloading",
        });

        // Stop session monitoring
        sessionMonitor.stopMonitoring();

        // Clear all authentication data
        localStorage.removeItem('authToken');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('deviceId');
        localStorage.removeItem('loginTimestamp');
        localStorage.removeItem('sessionExpiryTimestamp');

        // Update state
        setRefresh(!refresh);

        // Show success message
        messageApi.success({
            content: "Logged out successfully!",
            duration: 2,
            key: "logoutloading",
        });

        // Redirect after a short delay
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    }, [messageApi, refresh]);

    useEffect(() => {
        if (isSideBar) document.body.classList.add('overflow-hidden');
        else document.body.classList.remove('overflow-hidden');
        return () => document.body.classList.remove('overflow-hidden');
    }, [isSideBar]);

    // Session monitoring effect - works with sessionMonitor service
    useEffect(() => {
        if (!user) {
            setTimeRemaining('');
            setIsWarningActive(false);
            return;
        }

        let warningShown = false;
        let warningTimeoutId: NodeJS.Timeout | null = null;

        const updateTimer = () => {
            const sessionExpiryTimestamp = localStorage.getItem('sessionExpiryTimestamp');

            if (!sessionExpiryTimestamp) {
                console.log('No session expiry timestamp found');
                return;
            }

            const expiryTime = parseInt(sessionExpiryTimestamp);
            const currentTime = Date.now();
            const timeLeft = expiryTime - currentTime;

            if (timeLeft <= 0) {
                // Session expired, logout automatically with warning message
                console.log('Session expired, logging out automatically');
                messageApi.warning({
                    content: "Account has been logged in on the other device",
                    duration: 3,
                    key: "sessionExpired",
                });

                // Stop session monitoring
                sessionMonitor.stopMonitoring();

                // Clear all authentication data
                localStorage.removeItem('authToken');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('deviceId');
                localStorage.removeItem('loginTimestamp');
                localStorage.removeItem('sessionExpiryTimestamp');

                // Update state
                setRefresh(!refresh);

                // Redirect after a short delay
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
                return;
            }

            // Show warning notification 3 minutes before logout
            const warningTime = 3 * 60 * 1000; // 3 minutes in milliseconds
            if (timeLeft <= warningTime && !warningShown) {
                warningShown = true;
                setIsWarningActive(true);

                // Convert to minutes and seconds for the warning message
                const warningMinutes = Math.floor(timeLeft / (1000 * 60));
                const warningSeconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
                const warningTimeString = `${warningMinutes} minutes: ${warningSeconds.toString().padStart(2, '0')}`;

                messageApi.warning({
                    content: `Your session will expire in ${warningTimeString}. You will be automatically logged out in 1 minute. Please save your work.`,
                    duration: 10,
                    key: "sessionWarning",
                });
                console.log('Warning notification shown - 3 minutes remaining');

                // Set up automatic logout after warning period (1 minute after warning)
                const autoLogoutDelay = 1 * 60 * 1000; // 1 minute after warning
                warningTimeoutId = setTimeout(() => {
                    console.log('Automatic logout after warning period');
                    messageApi.warning({
                        content: "Account has been logged in on the other device",
                        duration: 3,
                        key: "autoLogout",
                    });

                    // Stop session monitoring
                    sessionMonitor.stopMonitoring();

                    // Clear all authentication data
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    localStorage.removeItem('deviceId');
                    localStorage.removeItem('loginTimestamp');
                    localStorage.removeItem('sessionExpiryTimestamp');

                    // Update state
                    setRefresh(!refresh);

                    // Redirect after a short delay
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                }, autoLogoutDelay);
            }

            // Update warning state
            setIsWarningActive(timeLeft <= warningTime);

            // Convert to minutes and seconds
            const minutes = Math.floor(timeLeft / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            setTimeRemaining(timeString);
        };

        // Update immediately
        updateTimer();

        // Update every second
        const interval = setInterval(updateTimer, 1000);

        // Listen for session expired events from sessionMonitor
        const handleSessionExpired = (event: CustomEvent) => {
            console.log('Session expired event received from sessionMonitor:', event.detail);
            if (event.detail.immediate) {
                // Immediate logout from sessionMonitor with warning message
                messageApi.warning({
                    content: "Account has been logged in on the other device",
                    duration: 3,
                    key: "sessionMonitorExpired",
                });

                // Stop session monitoring
                sessionMonitor.stopMonitoring();

                // Clear all authentication data
                localStorage.removeItem('authToken');
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('deviceId');
                localStorage.removeItem('loginTimestamp');
                localStorage.removeItem('sessionExpiryTimestamp');

                // Update state
                setRefresh(!refresh);

                // Redirect after a short delay
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            }
        };

        // Listen for session notification events from useAuth
        const handleSessionNotification = (event: CustomEvent) => {
            console.log('Session notification event received:', event.detail);
            if (event.detail.type === 'warning') {
                setIsWarningActive(true);
            }
        };

        // Add event listeners
        window.addEventListener('sessionExpired', handleSessionExpired as EventListener);
        window.addEventListener('sessionNotification', handleSessionNotification as EventListener);

        return () => {
            clearInterval(interval);
            if (warningTimeoutId) {
                clearTimeout(warningTimeoutId);
            }
            window.removeEventListener('sessionExpired', handleSessionExpired as EventListener);
            window.removeEventListener('sessionNotification', handleSessionNotification as EventListener);
        };
    }, [user, logout, messageApi]);

    // const handleUserClick = () => {
    //     if (isLoggedIn) {
    //         router.push("/user");
    //     } else {
    //         handeConnected(1);
    //     }
    // };

    return (
        <>
            {contextHolder}
            <div className='w-full flex items-center justify-between px-4 py-2 xl:px-4 xl:py-2 h-[120px] xl:h-[120px] light:bg-[#16153D] main-header'>
                <div className='flex flex-col items-start xl:items-center justify-start logo-wrap'>
                    <button onClick={handleHome}>
                        <div className='text-black dark:text-white flex items-center justify-center font-bold logo'>
                            <Image src="/assets/image/i-logo-f.png" alt="User" className="Logo" width={180} height={90} />
                        </div>
                    </button>
                    {/* <div className='text-white text-base xl:text-xl font-semibold hidden xl:block'>
                        Interactive Companies Ltd
                    </div> */}
                </div>

                <div className="hidden md:flex  menu-wrap">
                    <div className="flex items-center  space-x-6">
                        <div className='hidden xl:flex space-x-6'>
                            <Link href="/info" className={`text-sm xl:text-base font-semibold ${pathname === "/info" ? "text-black-default font-bold" : "text-black dark:text-white font-normal"}`}>
                                Who we are
                            </Link>
                            <Link href="/service" className={`text-sm xl:text-base font-semibold ${pathname === "/service" ? "text-black-default font-bold" : "text-black dark:text-white font-normal"}`}>
                                Our Services
                            </Link>
                        </div>
                    </div>
                    <div className='!hidden xl:!flex header-btns'>
                        {user ? (
                            <div className="flex items-center gap-4">
                                <Link
                                    href="/dashboard"
                                    className={`text-sm xl:text-base font-semibold ${pathname === "/dashboard" ? "text-black-default font-bold" : "text-black dark:text-white font-normal"}`}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/user"
                                    className={`text-sm xl:text-base font-semibold ${pathname === "/user" ? "text-black-default font-bold" : "text-black dark:text-white font-normal"}`}
                                >
                                    Profile
                                </Link>
                                <UserAccountPanel
                                    userName={user.user_id || 'User'}
                                    realMoney={0}
                                    bonus={0}
                                    wagerRemaining={0}
                                    onAccountClick={() => {
                                        // Handle account button click - could navigate to account page
                                        console.log('Account clicked');
                                    }}
                                />
                                <button
                                    className={`hover:scale-105 hidden xl:block border border-secondary-default bg-secondary-default d-flex image-btn text-dark-default font-bold text-sm xl:text-base px-4 py-2 rounded-lg h-auto hover:bg-secondary-default hover:text-white transition ${isWarningActive ? 'animate-pulse' : ''}`}
                                    onClick={() => logout()}
                                >
                                    <div className="flex flex-col items-center">
                                        <div className="flex items-center gap-2">
                                            <Image src="/assets/image/i-user.png" alt="User" className="user-icon" width={16} height={16} style={{ marginBottom: '-20px' }} />
                                            <span className="text-dark-default font-bold">Logout</span>
                                        </div>
                                        {timeRemaining && (
                                            <div className={`text-xs font-mono mt-1 ${isWarningActive ? 'text-dark-default animate-pulse' : 'text-dark-default'}`} style={{ marginLeft: '21px', fontSize: '16px' }}>
                                                {isWarningActive && '⚠️ '}{timeRemaining}
                                            </div>
                                        )}
                                    </div>
                                </button>
                            </div>
                        ) : (
                            <>
                                <button
                                    className='hover:scale-105 hidden xl:block border border-secondary-default bg-secondary-default d-flex image-btn text-dark-default font-regular text-sm xl:text-base px-3 rounded-[5px] h-[38px] hover:bg-secondary-default hover:text-white transition'
                                    onClick={() => setOpenLogin(true)}
                                >
                                    <Image src="/assets/image/i-user.png" alt="User" className="user-icon" width={16} height={16} /> Login
                                </button>
                                <div className="relative">
                                    <button
                                        className='hover:scale-105 hidden xl:block bg-secondary-default d-flex justify-center items-center font-regular text-sm xl:text-base px-3 rounded-[5px] h-[38px] hover:bg-secondary-default hover:text-white transition'
                                        onClick={handleSignupClick}
                                    >
                                        Sign Up
                                    </button>
                                    <Select
                                        value={selectedSignupType}
                                        onChange={handleSignupTypeChange}
                                        className='absolute top-0 left-0 opacity-0 w-full h-full cursor-pointer'
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            border: 'none',
                                            outline: 'none',
                                            background: 'transparent'
                                        }}
                                        dropdownStyle={{
                                            backgroundColor: 'white',
                                            border: '1px solid var(--secondary-default)',
                                            borderRadius: '5px',
                                            minWidth: '160px',
                                            width: 'fit-content'
                                        }}
                                        suffixIcon={null}
                                        options={[
                                            { value: 'Partner', label: 'Partner' },
                                            { value: 'Country Manager', label: 'Country Manager' },
                                            { value: 'Affiliate', label: 'Affiliate' },
                                            { value: 'sub-affiliate', label: 'Sub-Affiliate' },
                                            { value: 'Partner Portal', label: 'Partner Portal' },
                                        ]}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile User Account Panel */}
                {user && (
                    <div className="xl:hidden flex items-center">
                        <UserAccountPanel
                            userName={user.user_id || 'User'}
                            realMoney={0}
                            bonus={0}
                            wagerRemaining={0}
                            onAccountClick={() => {
                                // Handle account button click - could navigate to account page
                                console.log('Account clicked');
                            }}
                        />
                    </div>
                )}

            </div>

            {/* Mobile Menu Button - Below Header */}
            <button onClick={handleSideBar} className='hover:scale-105 xl:hidden flex items-center justify-center mobile-menu w-full py-2 bg-[#16153D] border-t border-gray-600'>
                <FontAwesomeIcon icon={faBars} className="text-2xl text-black dark:text-white" />
            </button>

            <Connect isOpen={isConnectOpen} onClose={closeConnect} />
            <LoginModal
                isOpen={openLogin}
                onClose={() => { setOpenLogin(false); }}
            />
            <SignupModal
                isOpen={openSignup}
                onClose={() => {
                    setOpenSignup(false);
                    setSelectedSignupType(''); // Reset the selected signup type when modal is closed
                }}
            />
            <CompanyFormModal
                isOpen={openCompanyForm}
                onClose={() => {
                    setOpenCompanyForm(false);
                    setSelectedSignupType(''); // Reset the selected signup type when modal is closed
                }}
                selectedType={selectedSignupType}
            />
            <ConnectedWallet
                isOpen={isConnectedStatus === 1 || isConnectedStatus === 2}
                isStatus={isConnectedStatus}
                onClose={handeCloseConnected}
            />
            <SideBar
                isOpen={isSideBar}
                onClose={closeSideBr}
                openConnect={openConnect}
                openLogin={() => setOpenLogin(true)}
                openSignup={() => {
                    setSelectedSignupType(''); // Reset the selected signup type
                    setOpenSignup(true);
                }}
                openCompanyForm={(selectedType: string) => {
                    setSelectedSignupType(selectedType);
                    setOpenCompanyForm(true);
                }}
                user={user}
                logout={logout}
                timeRemaining={timeRemaining}
                isWarningActive={isWarningActive}
            // handeConnected={handeConnected}
            />
        </>
    );
};

export default Header;
