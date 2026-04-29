"use client";
import React, { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import DefaultAnimation from "./layout/DefaultAnimation";
// import { useRecaptchaV3 } from "../hook/useRecaptchaV3";
import {
  Form,
  Input,
  message
} from "antd";
import TailwindAlert from "./TailwindAlert";
import axios from "axios";
import Image from "next/image";

interface ConnectProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LoginFormValues {
  emailOrUsername: string;
  password: string;
}

interface EmailFormValues {
  email: string;
}

interface VerificationFormValues {
  verificationCode: string;
}

interface NewPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

type ResetStep = 'login' | 'forgot-email' | 'verification' | 'new-password' | 'success';

const LoginModal: React.FC<ConnectProps> = ({
  isOpen,
  onClose,
}) => {
  const connectRef = useRef<HTMLDivElement | null>(null);
  const [form] = Form.useForm();
  const [resetForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [alert, setAlert] = useState<{ msg: string, type: "error" | "success" } | null>(null);

  // Reset password states
  const [resetStep, setResetStep] = useState<ResetStep>('login');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleClose = () => {
    // Reset all states when closing
    setResetStep('login');
    setResetEmail('');
    setResetToken('');
    setLoading(false);
    setResendLoading(false);
    setResendCooldown(0);
    form.resetFields();
    resetForm.resetFields();
    onClose();
  };

  // useEffect(() => {
  //   const handleClickOutside = (event: MouseEvent) => {
  //     if (connectRef.current && !connectRef.current.contains(event.target as Node)) {
  //       handleClose();
  //     }
  //   };
  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => {
  //     document.removeEventListener("mousedown", handleClickOutside);
  //   };
  // }, [onClose]);

  // const handleCaptchaChange = (value: string | null) => {
  //   setIsVerified(!!value);
  // };
  const onFinish = (values: LoginFormValues) => {
    form.validateFields().then(async () => {
      try {
        const response = await axios.post(`/api/auth/login`, {
          emailOrUsername: values.emailOrUsername,
          password: values.password
        });

        const responseData = response.data;

        if (responseData.success && responseData.data) {
          // Store JWT securely (consider HttpOnly cookie for production)
          localStorage.setItem('token', responseData.data.token);
          localStorage.setItem('user', JSON.stringify(responseData.data.user));
          localStorage.setItem('deviceId', responseData.data.deviceId);

          // Set login timestamp for auto-logout functionality
          const loginTime = Date.now();
          const sessionDuration = 4 * 60 * 1000; // 4 minutes in milliseconds
          const expiryTime = loginTime + sessionDuration;

          localStorage.setItem('loginTimestamp', loginTime.toString());
          localStorage.setItem('sessionExpiryTimestamp', expiryTime.toString());

          // If there was a previous session, continue the timer from that session
          if (responseData.data.previousSessionExpiry) {
            const previousExpiry = new Date(responseData.data.previousSessionExpiry).getTime();
            const currentTime = Date.now();

            // If the previous session would have expired after current time, use that expiry
            if (previousExpiry > currentTime) {
              localStorage.setItem('sessionExpiryTimestamp', previousExpiry.toString());
            }
          }

          // Simple success message
          messageApi.success({
            content: "Login successful! Welcome back!",
            duration: 3,
          });

          // Close modal and redirect
          setTimeout(() => {
            handleClose();
            window.location.href = '/';
          }, 1000);

          return;
        } else {
          setAlert({ msg: responseData.message || "Login failed", type: 'error' });
          setTimeout(() => setAlert(null), 3000);
          return;
        }
      } catch (error: unknown) {
        console.log(error);
        console.error('Login error:', error);
        const apiError = error as ApiError;
        const errorMessage = apiError.response?.data?.message || "Network error. Please try again.";
        setAlert({ msg: errorMessage, type: 'error' });
        setTimeout(() => setAlert(null), 3000);
        return;
      }
    })
  };

  // Request password reset
  const handleRequestReset = async (values: EmailFormValues) => {
    setLoading(true);

    try {
      const response = await axios.post(`/api/password-reset/request-password-reset`, {
        email: values.email
      });

      const data = response.data;

      if (data.success) {
        setResetEmail(values.email);
        setResetStep('verification');
        setAlert({ msg: 'Password reset code sent to your email!', type: 'success' });
        setTimeout(() => setAlert(null), 3000);
      } else {
        setAlert({ msg: data.message || 'Failed to send reset code', type: 'error' });
        setTimeout(() => setAlert(null), 3000);
      }
    } catch (error: unknown) {
      console.error('Request reset error:', error);
      const apiError = error as ApiError;
      const errorMessage = apiError.response?.data?.message || 'Network error. Please try again.';
      setAlert({ msg: errorMessage, type: 'error' });
      setTimeout(() => setAlert(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Verify reset code
  const handleVerifyCode = async (values: VerificationFormValues) => {
    setLoading(true);

    try {
      const response = await axios.post(`/api/password-reset/verify-reset-code`, {
        email: resetEmail,
        verificationCode: values.verificationCode
      });

      const data = response.data;
      console.log(data);

      if (data.success) {
        setResetToken(data.data.resetToken);
        setResetStep('new-password');
        setAlert({ msg: 'Code verified! Please enter your new password.', type: 'success' });
        setTimeout(() => setAlert(null), 3000);
      } else {
        setAlert({ msg: data.message || 'Invalid verification code', type: 'error' });
        setTimeout(() => setAlert(null), 3000);
      }
    } catch (error: unknown) {
      console.error('Verify code error:', error);
      const apiError = error as ApiError;
      const errorMessage = apiError.response?.data?.message || 'Network error. Please try again.';
      setAlert({ msg: errorMessage, type: 'error' });
      setTimeout(() => setAlert(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Resend verification code
  const handleResendCode = async () => {
    if (resendCooldown > 0) return;

    setResendLoading(true);

    try {
      const response = await axios.post(`/api/password-reset/request-password-reset`, {
        email: resetEmail
      });

      const data = response.data;

      if (data.success) {
        setAlert({ msg: 'New verification code sent to your email!', type: 'success' });
        setTimeout(() => setAlert(null), 3000);

        // Start cooldown timer (60 seconds)
        setResendCooldown(60);
        const timer = setInterval(() => {
          setResendCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setAlert({ msg: data.message || 'Failed to send new code', type: 'error' });
        setTimeout(() => setAlert(null), 3000);
      }
    } catch (error: unknown) {
      console.error('Resend code error:', error);
      const apiError = error as ApiError;
      const errorMessage = apiError.response?.data?.message || 'Network error. Please try again.';
      setAlert({ msg: errorMessage, type: 'error' });
      setTimeout(() => setAlert(null), 3000);
    } finally {
      setResendLoading(false);
    }
  };

  // Reset password
  const handleResetPassword = async (values: NewPasswordFormValues) => {
    setLoading(true);

    try {
      const response = await axios.post(`/api/password-reset/reset-password`, {
        resetToken: resetToken,
        newPassword: values.newPassword
      });

      const data = response.data;

      if (data.success) {
        setResetStep('success');
        setAlert({ msg: 'Password reset successfully!', type: 'success' });
        setTimeout(() => setAlert(null), 3000);
      } else {
        setAlert({ msg: data.message || 'Failed to reset password', type: 'error' });
        setTimeout(() => setAlert(null), 3000);
      }
    } catch (error: unknown) {
      console.error('Reset password error:', error);
      const apiError = error as ApiError;
      const errorMessage = apiError.response?.data?.message || 'Network error. Please try again.';
      setAlert({ msg: errorMessage, type: 'error' });
      setTimeout(() => setAlert(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const renderBackButton = () => (
    <button
      onClick={() => {
        if (resetStep === 'verification') {
          setResetStep('forgot-email');
          resetForm.resetFields();
        } else if (resetStep === 'new-password') {
          setResetStep('verification');
          resetForm.resetFields();
        }
      }}
      className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
    >
      <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
      Back
    </button>
  );

  const renderStepContent = () => {
    switch (resetStep) {
      case 'login':
        return (
          <>
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              scrollToFirstError
            >
              <Form.Item
                name="emailOrUsername"
                label="Email or Username"
                className="mb-[16px]"
                rules={[
                  {
                    validator: (_, value) => {
                      if (!value) {
                        return Promise.reject(new Error('Please enter your email address or username'));
                      }
                      // Check if it's a valid email format
                      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                      // Check if it's a valid username format (alphanumeric, 3-20 characters)
                      const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

                      if (emailRegex.test(value) || usernameRegex.test(value)) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Please enter a valid email address or username (3-20 characters, alphanumeric and underscore only)'));
                    }
                  }
                ]}
              >
                <Input placeholder="Enter your email or username" className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black" />
              </Form.Item>
              <Form.Item
                name="password"
                label="Password"
                className="mb-[16px]"
                rules={[{ required: true, message: 'Password is required' }]}
              >
                <Input.Password placeholder="Enter a secure password" className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black" />
              </Form.Item>

              <div className="flex justify-between items-center mb-4">
                <button
                  type="button"
                  onClick={() => setResetStep('forgot-email')}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="flex justify-center">
                <button
                  type="submit"
                  className="hover:scale-105 bg-[#16153D] font-[500] text-[18px] w-[100%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
                >
                  Login
                </button>
              </div>
            </Form>
          </>
        );

      case 'forgot-email':
        return (
          <>
            {renderBackButton()}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Reset Password</h3>
              <p className="text-gray-600 text-sm">Enter your email address to receive a reset code</p>
            </div>
            <Form
              form={resetForm}
              layout="vertical"
              onFinish={handleRequestReset}
              scrollToFirstError
            >
              <Form.Item
                name="email"
                label="Email"
                className="mb-[16px]"
                rules={[
                  { required: true, message: "Please enter your email address" },
                  { type: "email", message: "Please enter a valid email address (e.g., user@example.com)" },
                ]}
              >
                <Input placeholder="example@example.com" className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black" />
              </Form.Item>

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="hover:scale-105 bg-[#16153D] font-[500] text-[18px] w-[100%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send Reset Code'}
                </button>
              </div>
            </Form>
          </>
        );

      case 'verification':
        return (
          <>
            {renderBackButton()}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Enter Verification Code</h3>
              <p className="text-gray-600 text-sm">We&apos;ve sent a 6-digit code to {resetEmail}</p>
            </div>
            <Form
              form={resetForm}
              layout="vertical"
              onFinish={handleVerifyCode}
              scrollToFirstError
            >
              <Form.Item
                name="verificationCode"
                label="Verification Code"
                className="mb-[16px]"
                rules={[
                  { required: true, message: "Please enter the verification code" },
                  { len: 6, message: "Code must be 6 digits" },
                  { pattern: /^\d+$/, message: "Code must contain only numbers" }
                ]}
              >
                <Input
                  placeholder="123456"
                  maxLength={6}
                  className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black text-center text-lg tracking-widest"
                />
              </Form.Item>

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="hover:scale-105 bg-[#16153D] font-[500] text-[18px] w-[100%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify Code'}
                </button>

                <div className="flex items-center justify-center">
                  <span className="text-gray-500 text-sm mr-2">Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendLoading || resendCooldown > 0}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    {resendLoading ? 'Sending...' :
                      resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                  </button>
                </div>
              </div>
            </Form>
          </>
        );

      case 'new-password':
        return (
          <>
            {renderBackButton()}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Set New Password</h3>
              <p className="text-gray-600 text-sm">Enter your new password</p>
            </div>
            <Form
              form={resetForm}
              layout="vertical"
              onFinish={handleResetPassword}
              scrollToFirstError
            >
              <Form.Item
                name="newPassword"
                label="New Password"
                className="mb-[16px]"
                rules={[
                  { required: true, message: "Please enter your new password" },
                  {
                    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]{}])[A-Za-z\d@$!%*?&#^()[\]{}]{8,}$/,
                    message: "Password must be at least 8 characters, include uppercase, lowercase, special character and a number"
                  }
                ]}
              >
                <Input.Password placeholder="Enter new password" className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                className="mb-[16px]"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: "Please confirm your password" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirm new password" className="w-full p-[12px] rounded-lg bg-[#ffffff] dark:bg-[#ffffff] text-black" />
              </Form.Item>

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="hover:scale-105 bg-[#16153D] font-[500] text-[18px] w-[100%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white disabled:opacity-50"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </Form>
          </>
        );

      case 'success':
        return (
          <>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Password Reset Successful!</h3>
              <p className="text-gray-600 text-sm">Your password has been reset successfully. You can now login with your new password.</p>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => {
                  setResetStep('login');
                  form.resetFields();
                  resetForm.resetFields();
                }}
                className="hover:scale-105 bg-[#16153D] font-[500] text-[18px] w-[100%] leading-[24px] py-[9px] px-[21px] rounded-[5px] text-white"
              >
                Back to Login
              </button>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    isOpen && (
      <div className="absolute w-full h-[100vh] inset-0 bg-black bg-opacity-50 z-[1000]">
        <div
          ref={connectRef}
          className="absolute flex justify-center items-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-[25px]"
        >
          <DefaultAnimation>
            <div className="flex flex-col rounded-[15px] flex-wrap w-[280px] sm:w-[490px] h-fit bg-white shadow-custom border-[0.6px] border-gray-light dark:border-gray-default">
              {/* Navbar-style Header */}
              <div className="bg-[#16153D] h-[80px] main-header relative rounded-t-[15px] flex items-center justify-center">
                <Image
                  src="/assets/image/i-logo-f.png"
                  alt="Interactive Companies Logo"
                  width={72}
                  height={72}
                  className="h-[4.5rem] w-auto"
                />
                <button onClick={handleClose} className="absolute top-4 right-4">
                  <FontAwesomeIcon
                    icon={faClose}
                    className="hover:scale-105 text-[18px] font-bold text-white"
                  />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-[20px] sm:p-[35px]">
                <div className="flex flex-col gap-6 w-full">
                  <div className="flex w-full relative">
                    <p className="w-full text-[20px] font-bold leading-[23.41px] text-black dark:text-black py-2">
                      {resetStep === 'login' ? 'Login' :
                        resetStep === 'forgot-email' ? 'Reset Password' :
                          resetStep === 'verification' ? 'Verify Code' :
                            resetStep === 'new-password' ? 'Set New Password' :
                              'Success'}
                    </p>
                  </div>
                  {alert && <TailwindAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}
                  {contextHolder}
                  {renderStepContent()}
                </div>
              </div>
            </div>
          </DefaultAnimation>
        </div>
      </div>
    )
  );
};

export default LoginModal;
