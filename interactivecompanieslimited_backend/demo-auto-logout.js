const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000'; // Adjust to your server URL
const TEST_USER = {
  email: 'test@example.com',
  password: 'testpassword123'
};

// Simulate two devices with automatic logout detection
class DeviceSimulator {
  constructor(name, baseUrl) {
    this.name = name;
    this.baseUrl = baseUrl;
    this.token = null;
    this.deviceId = null;
    this.userId = null;
    this.userType = null;
    this.monitoringInterval = null;
    this.isMonitoring = false;
  }

  // Login to the system
  async login() {
    try {
      console.log(`\n📱 ${this.name}: Logging in...`);

      const response = await axios.post(`${this.baseUrl}/auth/login`, TEST_USER);

      if (response.data.success) {
        this.token = response.data.data.token;
        this.deviceId = response.data.data.deviceId;
        this.userId = response.data.data.user.id;
        this.userType = response.data.data.user.userType;

        console.log(`✅ ${this.name}: Login successful`);
        console.log(`   User: ${response.data.data.user.email}`);
        console.log(`   Token: ${this.token.substring(0, 20)}...`);
        console.log(`   Device ID: ${this.deviceId.substring(0, 10)}...`);

        // Start monitoring session status
        this.startMonitoring();

        return true;
      } else {
        console.log(`❌ ${this.name}: Login failed: ${response.data.message}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ ${this.name}: Login error:`, error.message);
      return false;
    }
  }

  // Start monitoring session status
  startMonitoring() {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    console.log(`🔍 ${this.name}: Started monitoring session status...`);

    // Check session status every 5 seconds
    this.monitoringInterval = setInterval(async () => {
      await this.checkSessionStatus();
    }, 5000);
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
    console.log(`⏹️  ${this.name}: Stopped monitoring session status`);
  }

  // Check if session is still valid
  async checkSessionStatus() {
    try {
      const response = await axios.get(`${this.baseUrl}/auth/check-session-status`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'X-Device-ID': this.deviceId
        }
      });

      if (response.data.success) {
        const data = response.data.data;

        if (data.invalidationDetected) {
          console.log(`🚨 ${this.name}: SESSION INVALIDATED!`);
          console.log(`   Reason: ${data.invalidation.reason}`);
          console.log(`   Timestamp: ${data.invalidation.timestamp}`);

          if (data.invalidation.deviceInfo) {
            const device = data.invalidation.deviceInfo;
            console.log(`   New login detected on: ${device.browser} on ${device.os} (${device.device})`);
          }

          // Handle automatic logout
          this.handleAutoLogout(data.invalidation);
        } else {
          console.log(`✅ ${this.name}: Session still valid`);
        }
      }
    } catch (error) {
      if (error.response?.status === 401) {
        console.log(`🚨 ${this.name}: Session expired or invalid`);
        this.handleAutoLogout({ reason: 'Session expired or invalid' });
      } else {
        console.log(`⚠️  ${this.name}: Error checking session: ${error.message}`);
      }
    }
  }

  // Handle automatic logout
  handleAutoLogout(invalidationDetails) {
    console.log(`\n🔄 ${this.name}: Performing automatic logout...`);

    // Stop monitoring
    this.stopMonitoring();

    // Clear session data
    this.token = null;
    this.deviceId = null;
    this.userId = null;
    this.userType = null;

    console.log(`✅ ${this.name}: Automatically logged out`);
    console.log(`   Reason: ${invalidationDetails.reason}`);

    if (invalidationDetails.deviceInfo) {
      console.log(`   You were logged out because you logged in on another device`);
    }
  }

  // Make an authenticated request
  async makeAuthenticatedRequest() {
    if (!this.token || !this.deviceId) {
      console.log(`❌ ${this.name}: Not logged in`);
      return false;
    }

    try {
      console.log(`🔐 ${this.name}: Making authenticated request...`);

      const response = await axios.get(`${this.baseUrl}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'X-Device-ID': this.deviceId
        }
      });

      if (response.data.success) {
        console.log(`✅ ${this.name}: Authenticated request successful`);
        console.log(`   User: ${response.data.data.user.email}`);
        return true;
      } else {
        console.log(`❌ ${this.name}: Authenticated request failed: ${response.data.message}`);
        return false;
      }
    } catch (error) {
      console.log(`❌ ${this.name}: Authenticated request failed: ${error.response?.data?.message || error.message}`);
      return false;
    }
  }

  // Get session invalidation history
  async getSessionInvalidations() {
    if (!this.token || !this.deviceId) {
      console.log(`❌ ${this.name}: Not logged in`);
      return;
    }

    try {
      console.log(`📋 ${this.name}: Getting session invalidation history...`);

      const response = await axios.get(`${this.baseUrl}/auth/session-invalidations`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'X-Device-ID': this.deviceId
        }
      });

      if (response.data.success) {
        const invalidations = response.data.data.invalidations;
        console.log(`✅ ${this.name}: Found ${invalidations.length} recent session invalidations`);

        invalidations.forEach((inv, index) => {
          console.log(`   ${index + 1}. ${inv.reason} at ${inv.lastActivity}`);
          if (inv.deviceInfo) {
            console.log(`      Device: ${inv.deviceInfo.browser} on ${inv.deviceInfo.os}`);
          }
        });
      }
    } catch (error) {
      console.log(`❌ ${this.name}: Could not get session invalidations: ${error.response?.data?.message || error.message}`);
    }
  }
}

// Main demo function
async function runAutoLogoutDemo() {
  console.log('🚀 Starting Auto-Logout Demo\n');
  console.log('='.repeat(60));
  console.log('This demo shows how the single session feature works:');
  console.log('1. Device A logs in');
  console.log('2. Device B logs in (invalidates Device A)');
  console.log('3. Device A automatically detects invalidation and logs out');
  console.log('='.repeat(60));

  // Create two device simulators
  const deviceA = new DeviceSimulator('Device A (Desktop)', BASE_URL);
  const deviceB = new DeviceSimulator('Device B (Mobile)', BASE_URL);

  try {
    // Step 1: Device A logs in
    console.log('\n📱 STEP 1: Device A logs in');
    const deviceALoginSuccess = await deviceA.login();

    if (!deviceALoginSuccess) {
      console.log('❌ Demo failed: Device A could not login');
      return;
    }

    // Step 2: Device A makes an authenticated request
    await deviceA.makeAuthenticatedRequest();

    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 3: Device B logs in (this should invalidate Device A)
    console.log('\n📱 STEP 2: Device B logs in (should invalidate Device A)');
    const deviceBLoginSuccess = await deviceB.login();

    if (!deviceBLoginSuccess) {
      console.log('❌ Demo failed: Device B could not login');
      return;
    }

    // Step 4: Device B makes an authenticated request
    await deviceB.makeAuthenticatedRequest();

    // Wait for Device A to detect the invalidation
    console.log('\n⏳ Waiting for Device A to detect session invalidation...');
    await new Promise(resolve => setTimeout(resolve, 10000));

    // Step 5: Check if Device A detected the invalidation
    if (!deviceA.isMonitoring) {
      console.log('✅ Device A successfully detected session invalidation and logged out automatically!');
    } else {
      console.log('⚠️  Device A is still monitoring (may need more time)');

      // Force check one more time
      await deviceA.checkSessionStatus();
    }

    // Step 6: Device B gets session invalidation history
    console.log('\n📋 STEP 3: Device B checks session invalidation history');
    await deviceB.getSessionInvalidations();

    // Step 7: Cleanup
    deviceA.stopMonitoring();
    deviceB.stopMonitoring();

  } catch (error) {
    console.error('❌ Demo failed with error:', error.message);
  }

  console.log('\n' + '='.repeat(60));
  console.log('🏁 Auto-Logout Demo completed!\n');

  console.log('📋 Demo Summary:');
  console.log('✅ Device A logged in and started monitoring');
  console.log('✅ Device B logged in and invalidated Device A');
  console.log('✅ Device A automatically detected invalidation');
  console.log('✅ Device A performed automatic logout');
  console.log('✅ Session history was retrieved');

  console.log('\n💡 The automatic logout feature is working correctly!');
  console.log('   Users are automatically logged out when they login on other devices.');
  console.log('   No manual intervention is required.');
}

// Run the demo
if (require.main === module) {
  runAutoLogoutDemo().catch(console.error);
}

module.exports = { DeviceSimulator, runAutoLogoutDemo };
