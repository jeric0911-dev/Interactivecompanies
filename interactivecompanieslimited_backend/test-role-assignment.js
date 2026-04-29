const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// Test user data
const testUser = {
  first_name: 'Test',
  last_name: 'User',
  email: 'test.role@example.com',
  dob: '1990-01-01',
  country: 'United States',
  nationality: 'American',
  accept_age: true,
  accept_terms: true,
  email_verified: true,
  user_id: 'testroleuser',
  password: 'TestPassword123!',
  security_question: 'What is your favorite color?',
  security_answer: 'Blue',
  street: '123 Test Street',
  house_number: 'Apt 1',
  city: 'Test City',
  zipcode: '12345',
  phone: '+1234567891',
  bankroll_currency: 'USD',
  role: 'Portal'
};

async function testRoleAssignment() {
  try {
    console.log('🧪 Testing Role Assignment Implementation...\n');

    // Step 1: Register a new user with role
    console.log('1. Registering new user with role...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/signup`, testUser, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'X-Forwarded-For': '192.168.1.100'
      }
    });

    if (registerResponse.data.success) {
      console.log('✅ Registration successful');
      const { token, user } = registerResponse.data.data;
      console.log(`   User ID: ${user.id}`);
      console.log(`   Token: ${token.substring(0, 20)}...`);
    } else {
      console.log('❌ Registration failed:', registerResponse.data.message);
      return;
    }

    // Step 2: Test login to verify user can access the system
    console.log('\n2. Testing login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      emailOrUsername: testUser.email,
      password: testUser.password
    });

    if (loginResponse.data.success) {
      console.log('✅ Login successful');
      console.log(`   User: ${loginResponse.data.data.user.username}`);
    } else {
      console.log('❌ Login failed:', loginResponse.data.message);
    }

    // Step 3: Test step-by-step registration with role
    console.log('\n3. Testing step-by-step registration with role...');
    const step1Response = await axios.post(`${BASE_URL}/auth/register/step1`, {
      firstName: 'Step',
      lastName: 'User',
      email: 'step.role@example.com',
      dateOfBirth: '1990-01-01',
      countryOfResidence: 'United States',
      nationality: 'American',
      isOver18: true,
      acceptedTerms: true,
      role: 'Affiliate'
    });

    if (step1Response.data.success) {
      console.log('✅ Step 1 registration successful');
      console.log(`   User ID: ${step1Response.data.data.userId}`);
    } else {
      console.log('❌ Step 1 registration failed:', step1Response.data.message);
    }

    console.log('\n🎉 Role assignment test completed!');

  } catch (error) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    } else if (error.request) {
      console.error('   No response received. Server might not be running.');
    } else {
      console.error('   Error:', error.message);
    }
  }
}

// Run the test
testRoleAssignment(); 