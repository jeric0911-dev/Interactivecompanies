// Email templates for various system emails

export const getWelcomeEmailTemplate = (userData: {
  firstName: string;
  lastName: string;
  username: string;
  role: string;
}) => {
  return {
    subject: `Welcome to Interactive Companies, ${userData.firstName}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Interactive Companies</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #16153D; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #16153D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Interactive Companies!</h1>
          </div>
          <div class="content">
            <h2>Hello ${userData.firstName} ${userData.lastName},</h2>
            
            <p>Welcome to Interactive Companies! We're thrilled to have you on board.</p>
            
            <p><strong>Your Account Details:</strong></p>
            <ul>
              <li><strong>Username:</strong> ${userData.username}</li>
              <li><strong>Role:</strong> ${userData.role}</li>
            </ul>
            
            <p>Your account has been successfully created and you can now:</p>
            <ul>
              <li>Access our platform with your credentials</li>
              <li>Explore our services and features</li>
              <li>Connect with our team and community</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://interactivecompanies.co.uk'}/login" class="button">
                Login to Your Account
              </a>
            </div>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our support team at <a href="mailto:support@interactivecompanies.co.uk">support@interactivecompanies.co.uk</a>.</p>
            
            <p>Best regards,<br>
            The Interactive Companies Team</p>
          </div>
          <div class="footer">
            <p>Interactive Companies Limited<br>
            28, City Road, London, EC1V 2NX, United Kingdom</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Interactive Companies, ${userData.firstName}!

Hello ${userData.firstName} ${userData.lastName},

Welcome to Interactive Companies! We're thrilled to have you on board.

Your Account Details:
- Username: ${userData.username}
- Role: ${userData.role}

Your account has been successfully created and you can now:
- Access our platform with your credentials
- Explore our services and features
- Connect with our team and community

Login to your account: ${process.env.NEXT_PUBLIC_APP_URL || 'https://interactivecompanies.co.uk'}/login

If you have any questions or need assistance, please don't hesitate to contact our support team at support@interactivecompanies.co.uk.

Best regards,
The Interactive Companies Team

Interactive Companies Limited
28, City Road, London, EC1V 2NX, United Kingdom
    `
  };
};

export const getCompanyWelcomeEmailTemplate = (companyData: {
  firstName: string;
  lastName: string;
  companyName: string;
  role: string;
  formType: string;
}) => {
  return {
    subject: `Welcome to Interactive Companies, ${companyData.firstName}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Interactive Companies</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #16153D; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #16153D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .highlight { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏢 Welcome to Interactive Companies!</h1>
          </div>
          <div class="content">
            <h2>Hello ${companyData.firstName} ${companyData.lastName},</h2>
            
            <p>Welcome to Interactive Companies! We're excited to have your company join our platform.</p>
            
            <div class="highlight">
              <p><strong>Company Registration Details:</strong></p>
              <ul>
                <li><strong>Company Name:</strong> ${companyData.companyName}</li>
                <li><strong>Your Role:</strong> ${companyData.role}</li>
                <li><strong>Registration Type:</strong> ${companyData.formType}</li>
              </ul>
            </div>
            
            <p>Your company account has been successfully created and you can now:</p>
            <ul>
              <li>Access our business platform with your credentials</li>
              <li>Explore our corporate services and features</li>
              <li>Connect with our business development team</li>
              <li>Access exclusive business resources and tools</li>
            </ul>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://interactivecompanies.co.uk'}/login" class="button">
                Access Your Company Account
              </a>
            </div>
            
            <p>Our business development team will be in touch with you shortly to discuss how we can best serve your company's needs.</p>
            
            <p>If you have any questions or need immediate assistance, please contact our business support team at <a href="mailto:business@interactivecompanies.co.uk">business@interactivecompanies.co.uk</a>.</p>
            
            <p>Best regards,<br>
            The Interactive Companies Business Team</p>
          </div>
          <div class="footer">
            <p>Interactive Companies Limited<br>
            28, City Road, London, EC1V 2NX, United Kingdom</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Interactive Companies, ${companyData.firstName}!

Hello ${companyData.firstName} ${companyData.lastName},

Welcome to Interactive Companies! We're excited to have your company join our platform.

Company Registration Details:
- Company Name: ${companyData.companyName}
- Your Role: ${companyData.role}
- Registration Type: ${companyData.formType}

Your company account has been successfully created and you can now:
- Access our business platform with your credentials
- Explore our corporate services and features
- Connect with our business development team
- Access exclusive business resources and tools

Access your company account: ${process.env.NEXT_PUBLIC_APP_URL || 'https://interactivecompanies.co.uk'}/login

Our business development team will be in touch with you shortly to discuss how we can best serve your company's needs.

If you have any questions or need immediate assistance, please contact our business support team at business@interactivecompanies.co.uk.

Best regards,
The Interactive Companies Business Team

Interactive Companies Limited
28, City Road, London, EC1V 2NX, United Kingdom
    `
  };
};
