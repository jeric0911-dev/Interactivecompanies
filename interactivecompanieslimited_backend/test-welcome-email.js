const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// Test data for individual user welcome email
const userTestData = {
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  username: 'johndoe123',
  role: 'Portal'
};

// Test data for company welcome email
const companyTestData = {
  email: 'contact@company.com',
  firstName: 'Jane',
  lastName: 'Smith',
  companyName: 'ABC Corporation',
  role: 'Director',
  formType: 'Partner'
};

async function testWelcomeEmail() {
  try {
    console.log('🧪 Testing Welcome Email Endpoints...\n');

    // Test individual user welcome email
    console.log('📧 Testing /api/email/send-welcome...');
    const userResponse = await axios.post(`${BASE_URL}/api/email/send-welcome`, userTestData);
    console.log('✅ User welcome email response:', userResponse.data);
    console.log('');

    // Test company welcome email
    console.log('🏢 Testing /api/email/send-company-welcome...');
    const companyResponse = await axios.post(`${BASE_URL}/api/email/send-company-welcome`, companyTestData);
    console.log('✅ Company welcome email response:', companyResponse.data);
    console.log('');

    console.log('🎉 All tests passed! Welcome email endpoints are working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);

    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testWelcomeEmail();
