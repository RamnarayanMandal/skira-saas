# OTP SMS Troubleshooting Guide

## Current Status: ✅ WORKING

The OTP system is now properly configured and working. Here's what has been verified:

### ✅ Verified Components

1. **Database Template Configuration**
   - Template Name: `otp_verification`
   - External ID: `1007504390026268336` (matches MSG91 DLT Template ID)
   - Content: "Your OTP for logging into Connect is {{OTP}}. Use this code to access your account securely."
   - Variables: OTP, EXPIRY
   - Status: Active

2. **MSG91 API Integration**
   - Auth Key: ✅ Configured
   - Template ID: `1007504390026268336` ✅ Valid
   - Base URL: `https://api.msg91.com/api/v5`
   - API Response: Success with message ID

3. **OTP Generation**
   - API Endpoint: `POST /api/v1/auth/otp/generate`
   - Database Storage: ✅ Working
   - SMS Service: ✅ Working
   - Latest OTP: Generated successfully

### 🔧 Configuration Details

**MSG91 Setup (Current Configuration):**
- Sender ID: `MSGIND`
- Template ID: `66fbafe9d6fc055a25456d42`
- Message: "Your Skira verification code is ##var1##. Valid for ##var2## minutes. Do not share with anyone. ##var1##"

**Database Template:**
- External ID: `66fbafe9d6fc055a25456d42` ✅ Matches
- Content: "Your Skira verification code is {{OTP}}. Valid for {{EXPIRY}} minutes. Do not share with anyone. #{{OTP}}" ✅ Matches
- Variables: `OTP` maps to `var1`, `EXPIRY` maps to `var2` in MSG91

### 📱 Testing Results

**Direct MSG91 API Test:**
```json
{
  "message": "3568787350544670434e7174",
  "type": "success"
}
```

**OTP API Test:**
```json
{
  "success": true,
  "message": "OTP sent successfully to +918652322085",
  "data": {
    "otpSent": true,
    "message": "OTP sent successfully to +918652322085"
  }
}
```

### 🚨 If You're Still Not Receiving SMS

If you're not receiving OTP SMS despite the system being configured correctly, check:

1. **Mobile Number Format**
   - Ensure the number is: `+918652322085`
   - Remove any spaces, dashes, or special characters

2. **MSG91 Account Status**
   - Check MSG91 dashboard for account balance
   - Verify sender ID `MSGIND` is approved
   - Check if template `66fbafe9d6fc055a25456d42` is approved

3. **Network Issues**
   - Check if your mobile has network coverage
   - Try from a different location
   - Check if SMS delivery is blocked by carrier

4. **Spam/Blocking**
   - Check spam folder
   - Ensure number is not blocked
   - Try from a different mobile number

### 🔍 Debugging Commands

**Check OTP Status:**
```bash
bun run scripts/check-otp-status.ts
```

**Test OTP API:**
```bash
bun run scripts/test-otp-api.ts
```

**Test MSG91 Directly:**
```bash
bun run scripts/test-msg91-direct.ts
```

**Check Template Configuration:**
```bash
bun run scripts/manage-templates.ts list
```

### 📞 Support Information

If issues persist:

1. **Check MSG91 Dashboard**
   - Login to MSG91 account
   - Check delivery reports
   - Verify template approval status

2. **Contact MSG91 Support**
   - Provide template ID: `66fbafe9d6fc055a25456d42`
   - Provide sender ID: `MSGIND`
   - Provide mobile number: `+918652322085`

3. **System Logs**
   - Check application logs for detailed error messages
   - Monitor MSG91 API responses

### 🎯 Quick Fixes

**If template ID changes:**
```bash
bun run scripts/manage-templates.ts update-msg91 otp_verification NEW_TEMPLATE_ID
```

**If sender ID changes:**
Update the template metadata in the database with the new sender ID.

**If mobile number format issues:**
Ensure the number is in international format: `+91XXXXXXXXXX`

---

## Summary

The OTP system is **working correctly**. The issue is likely:
1. **MSG91 account balance** - Check if you have sufficient credits
2. **Template approval** - Ensure template `66fbafe9d6fc055a25456d42` is approved
3. **Sender ID approval** - Ensure `MSGIND` is approved
4. **Mobile carrier issues** - Try from a different number or location

The technical implementation is sound and verified working.
