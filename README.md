# 🚀 Revolut Pay Integration POC

A proof-of-concept implementation of Revolut Pay integration with a complete payment flow including order creation, payment processing, and status tracking.

## 📋 Features

- ✅ Dynamic amount input (in smallest currency unit)
- ✅ Fixed currency (GBP) - easily configurable
- ✅ Revolut Pay button integration
- ✅ Server-side order creation via Merchant API
- ✅ Payment status polling after transaction
- ✅ Success/failure/cancel message display
- ✅ Order ID tracking
- ✅ Manual order status checker
- ✅ Beautiful, responsive UI

## 🏗️ Project Structure

```
revolutpay/
├── server.js              # Express backend server
├── package.json           # Node.js dependencies
├── .gitignore            # Git ignore rules
├── README.md             # This file
└── public/               # Frontend files
    ├── index.html        # Main HTML page
    ├── styles.css        # Styling
    └── app.js            # Frontend JavaScript
```

## 🔧 Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Revolut Merchant Account (Sandbox or Production)
- Revolut API Keys (Public and Secret)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Configure API Keys

#### Backend Configuration (server.js)

Open `server.js` and update the following constants with your Revolut API credentials:

```javascript
// CONFIGURATION - Add your API keys here
const REVOLUT_SECRET_KEY = 'YOUR_SECRET_API_KEY_HERE';
const REVOLUT_API_VERSION = '2024-09-01';
const REVOLUT_BASE_URL = 'https://sandbox-merchant.revolut.com'; // Use sandbox for testing
```

**For Production:**
- Change `REVOLUT_BASE_URL` to `'https://merchant.revolut.com'`
- Use your production secret key

#### Frontend Configuration (public/app.js)

Open `public/app.js` and update the public API key:

```javascript
// CONFIGURATION - Add your public API key here
const REVOLUT_PUBLIC_KEY = 'YOUR_PUBLIC_API_KEY_HERE';
```

### Step 3: Run the Application

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Step 4: Test the Integration

1. Open your browser and navigate to `http://localhost:3000`
2. Enter an amount in the smallest currency unit (e.g., 1000 for £10.00)
3. Click the Revolut Pay button
4. Complete the payment flow in the Revolut interface
5. The application will automatically poll for payment status
6. Success/failure messages will be displayed with order details

## 🔑 Getting Revolut API Keys

### Sandbox Environment (for testing)

1. Visit [Revolut Developer Portal](https://developer.revolut.com/portal/signup)
2. Sign up or log in
3. Create a new Merchant API application
4. Navigate to API Keys section
5. Generate both **Public** and **Secret** keys
6. Use the sandbox base URL: `https://sandbox-merchant.revolut.com`

### Production Environment

1. Apply for a Revolut Business Merchant account
2. Complete the verification process
3. Access the Revolut Business portal
4. Navigate to Developer section > API
5. Generate production API keys
6. Use the production base URL: `https://merchant.revolut.com`

## 📝 Usage Guide

### Making a Payment

1. **Enter Amount**: Input the payment amount

2. **Click Revolut Pay Button**: The button will trigger order creation on the backend

3. **Complete Payment**: Follow the Revolut Pay flow to authorize the payment

4. **View Results**: The app will automatically:
   - Poll the order status
   - Display success/failure messages
   - Show order details including Order ID

### Checking Order Status Manually

1. Copy the Order ID from a previous transaction
2. Paste it in the "Check Order Status" section
3. Click "Check Status" button
4. View the current order state and details

## 🔄 Payment Flow

```
User Input Amount
    ↓
Click Revolut Pay Button
    ↓
Frontend calls /api/create-order
    ↓
Backend calls Revolut Merchant API
    ↓
Revolut returns order token
    ↓
SDK mounts payment interface
    ↓
User completes payment
    ↓
SDK triggers payment event
    ↓
Frontend polls /api/order-status
    ↓
Display success/failure message
```

## 🛠️ API Endpoints

### POST /api/create-order

Creates a new order in Revolut.

**Request:**
```json
{
  "amount": 1000,
  "currency": "GBP"
}
```

**Response:**
```json
{
  "success": true,
  "token": "order-token-here",
  "orderId": "order-id-here",
  "amount": 1000,
  "currency": "GBP",
  "state": "pending"
}
```

### GET /api/order-status/:orderId

Retrieves the current status of an order.

**Response:**
```json
{
  "success": true,
  "orderId": "order-id-here",
  "state": "completed",
  "amount": 1000,
  "currency": "GBP",
  "created_at": "2024-01-01T12:00:00Z",
  "updated_at": "2024-01-01T12:01:00Z",
  "payments": []
}
```

## 🧪 Testing

### Test Cards (Sandbox)

For successful payments in sandbox:
- Card Number: `4242 4242 4242 4242`
- Expiry: Any future date
- CVV: Any 3 digits

For testing failures:
- Card Number: `4000 0000 0000 0002` (Card declined)
- Card Number: `4000 0000 0000 9995` (Insufficient funds)

Refer to [Revolut Test Cards Documentation](https://developer.revolut.com/docs/guides/accept-payments/get-started/test-implementation/test-cards) for more test scenarios.

## 🎨 Customization

### Change Currency

In `public/app.js`, modify:
```javascript
const FIXED_CURRENCY = 'USD'; // Change to your preferred currency
```

### Adjust Polling Settings

In `public/app.js`, modify the `pollOrderStatus` function:
```javascript
const maxAttempts = 10;    // Maximum polling attempts
const pollInterval = 2000;  // Interval between polls (milliseconds)
```

### Styling

Modify `public/styles.css` to customize the appearance according to your brand.

## 📊 Order States

- **pending**: Order created, awaiting payment
- **processing**: Payment is being processed
- **completed**: Payment successful
- **failed**: Payment failed
- **cancelled**: Payment cancelled by user
- **authorised**: Payment authorized but not yet captured (for manual capture mode)

## 🔒 Security Notes

⚠️ **Important Security Considerations:**

1. **Never expose your Secret API Key** in client-side code
2. **Always validate** amounts on the server-side
3. **Use webhooks** for production to reliably track payment status
4. **Enable HTTPS** in production environments
5. **Implement proper error handling** and logging
6. **Set up environment variables** instead of hardcoding keys

### Recommended: Use Environment Variables

Create a `.env` file:
```env
REVOLUT_SECRET_KEY=your_secret_key_here
REVOLUT_PUBLIC_KEY=your_public_key_here
REVOLUT_API_VERSION=2024-09-01
REVOLUT_BASE_URL=https://sandbox-merchant.revolut.com
PORT=3000
```

Update `server.js` to use environment variables:
```javascript
require('dotenv').config();
const REVOLUT_SECRET_KEY = process.env.REVOLUT_SECRET_KEY;
```

## 📚 Additional Resources

- [Revolut Pay Documentation](https://developer.revolut.com/docs/guides/accept-payments/payment-methods/revolut-pay/web)
- [Merchant API Reference](https://developer.revolut.com/docs/merchant/merchant-api)
- [Revolut Checkout SDK](https://developer.revolut.com/docs/sdks/merchant-web-sdk/introduction)
- [Order Lifecycle](https://developer.revolut.com/docs/guides/accept-payments/other-resources/order-payment-flow)
- [Webhooks Guide](https://developer.revolut.com/docs/guides/accept-payments/tutorials/work-with-webhooks/using-webhooks)

## 🐛 Troubleshooting

### Revolut Pay button not showing
- Verify your public API key is correct
- Check browser console for errors
- Ensure the Revolut Checkout SDK is loaded

### Order creation fails
- Verify your secret API key is correct
- Check you're using the correct base URL (sandbox vs production)
- Ensure amount is a positive integer

### Payment status stuck on "processing"
- This is normal for sandbox testing
- Check the order status manually using the Order ID
- Verify webhook configuration in production

### CORS errors
- Ensure the CORS middleware is properly configured in `server.js`
- Check that frontend is calling the correct API URL

## 📄 License

MIT License - feel free to use this POC for learning and development purposes.

## 🤝 Contributing

This is a proof-of-concept project. Feel free to fork and adapt it to your needs.

## ⚡ Quick Start Checklist

- [ ] Install Node.js
- [ ] Clone/download this project
- [ ] Run `npm install`
- [ ] Get Revolut API keys (sandbox)
- [ ] Update `REVOLUT_SECRET_KEY` in `server.js`
- [ ] Update `REVOLUT_PUBLIC_KEY` in `public/app.js`
- [ ] Run `npm start`
- [ ] Open `http://localhost:3000`
- [ ] Test with sandbox credentials

---

**Need help?** Check the [Revolut Developer Documentation](https://developer.revolut.com/docs/accept-payments) or contact Revolut support.
