import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/v1';

// Generate unique test data using timestamp
const timestamp = Date.now();

// Test data
const testUser = {
  email: `test${timestamp}@enterprise.com`,
  password: 'SecurePass123',
  mobileNumber: `+9198765${timestamp.toString().slice(-5)}`,
  fullName: 'Test Enterprise User'
};

const testUser2 = {
  email: `test2${timestamp}@enterprise.com`,
  password: 'SecurePass456',
  mobileNumber: `+9198766${timestamp.toString().slice(-5)}`,
  fullName: 'Test Enterprise User 2'
};

async function testEnterpriseAuthentication() {
  console.log('🚀 Testing Enterprise Authentication System\n');
  console.log('Test User Email:', testUser.email);
  console.log('Test User Mobile:', testUser.mobileNumber);
  console.log('Test User2 Email:', testUser2.email);
  console.log('Test User2 Mobile:', testUser2.mobileNumber);
  console.log('');

  try {
    // Test 1: Enterprise Signup
    console.log('1. Testing Enterprise Signup...');
    const signupResponse = await axios.post(`${BASE_URL}/auth/signup`, testUser);
    
    if (signupResponse.data.success) {
      console.log('✅ Enterprise signup successful');
      console.log('   User ID:', signupResponse.data.data.user.id);
      console.log('   Access Token:', signupResponse.data.data.accessToken.substring(0, 20) + '...');
    } else {
      console.log('❌ Enterprise signup failed:', signupResponse.data.message);
    }

    // Test 2: Enterprise Signin with Email
    console.log('\n2. Testing Enterprise Signin with Email...');
    const signinEmailResponse = await axios.post(`${BASE_URL}/auth/signin`, {
      identifier: testUser.email,
      password: testUser.password
    });

    if (signinEmailResponse.data.success) {
      console.log('✅ Email signin successful');
      console.log('   User ID:', signinEmailResponse.data.data.user.id);
      console.log('   Access Token:', signinEmailResponse.data.data.accessToken.substring(0, 20) + '...');
    } else {
      console.log('❌ Email signin failed:', signinEmailResponse.data.message);
    }

    // Test 3: Enterprise Signin with Mobile Number
    console.log('\n3. Testing Enterprise Signin with Mobile Number...');
    const signinMobileResponse = await axios.post(`${BASE_URL}/auth/signin`, {
      identifier: testUser.mobileNumber,
      password: testUser.password
    });

    if (signinMobileResponse.data.success) {
      console.log('✅ Mobile signin successful');
      console.log('   User ID:', signinMobileResponse.data.data.user.id);
      console.log('   Access Token:', signinMobileResponse.data.data.accessToken.substring(0, 20) + '...');
    } else {
      console.log('❌ Mobile signin failed:', signinMobileResponse.data.message);
    }

    // Test 4: Invalid Password
    console.log('\n4. Testing Invalid Password...');
    try {
      const invalidPasswordResponse = await axios.post(`${BASE_URL}/auth/signin`, {
        identifier: testUser.email,
        password: 'WrongPassword123'
      });
      console.log('❌ Should have failed with invalid password');
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log('✅ Invalid password correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 5: Invalid Email
    console.log('\n5. Testing Invalid Email...');
    try {
      const invalidEmailResponse = await axios.post(`${BASE_URL}/auth/signin`, {
        identifier: 'nonexistent@email.com',
        password: testUser.password
      });
      console.log('❌ Should have failed with non-existent email');
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log('✅ Non-existent email correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 6: Duplicate Email Signup
    console.log('\n6. Testing Duplicate Email Signup...');
    try {
      const duplicateEmailResponse = await axios.post(`${BASE_URL}/auth/signup`, testUser);
      console.log('❌ Should have failed with duplicate email');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('✅ Duplicate email correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 7: Duplicate Mobile Signup
    console.log('\n7. Testing Duplicate Mobile Signup...');
    try {
      const duplicateMobileResponse = await axios.post(`${BASE_URL}/auth/signup`, {
        ...testUser2,
        email: 'different@email.com',
        mobileNumber: testUser.mobileNumber  // Use the same mobile number as testUser
      });
      console.log('❌ Should have failed with duplicate mobile');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('✅ Duplicate mobile correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 8: Weak Password
    console.log('\n8. Testing Weak Password...');
    try {
      const weakPasswordResponse = await axios.post(`${BASE_URL}/auth/signup`, {
        ...testUser2,
        password: 'weak'
      });
      console.log('❌ Should have failed with weak password');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('✅ Weak password correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 9: Invalid Mobile Format
    console.log('\n9. Testing Invalid Mobile Format...');
    try {
      const invalidMobileResponse = await axios.post(`${BASE_URL}/auth/signup`, {
        ...testUser2,
        mobileNumber: '123'
      });
      console.log('❌ Should have failed with invalid mobile format');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('✅ Invalid mobile format correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 10: Missing Required Fields
    console.log('\n10. Testing Missing Required Fields...');
    try {
      const missingFieldsResponse = await axios.post(`${BASE_URL}/auth/signup`, {
        email: testUser2.email
        // Missing password, mobileNumber, fullName
      });
      console.log('❌ Should have failed with missing fields');
    } catch (error: any) {
      if (error.response?.status === 400) {
        console.log('✅ Missing fields correctly rejected');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message);
      }
    }

    // Test 11: Health Check
    console.log('\n11. Testing Health Check...');
    const healthResponse = await axios.get(`${BASE_URL}/auth/health`);
    if (healthResponse.data.status === 'healthy') {
      console.log('✅ Health check passed');
    } else {
      console.log('❌ Health check failed:', healthResponse.data);
    }

    console.log('\n🎉 Enterprise Authentication Tests Completed!');

  } catch (error: any) {
    console.error('❌ Test failed with error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the tests
testEnterpriseAuthentication();
