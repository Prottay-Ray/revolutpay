const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

// CONFIGURATION - Add your API keys here
const REVOLUT_SECRET_KEY = '<SECRET_KEY>';
const REVOLUT_API_VERSION = '2025-10-16';
const REVOLUT_BASE_URL = 'https://sandbox-merchant.revolut.com'; // Use sandbox for testing

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create order endpoint
app.post('/api/create-order', async (req, res) => {
  console.log('\n=== CREATE ORDER ENDPOINT CALLED ===');
  console.log('Request Body:', JSON.stringify(req.body, null, 2));
  console.log('====================================\n');
  
  try {
    const { amount, currency } = req.body;

    if (!amount || !currency) {
      console.error('❌ Missing amount or currency');
      return res.status(400).json({ error: 'Amount and currency are required' });
    }

    console.log(`📝 Creating order: ${amount} ${currency}`);

    // Call Revolut Merchant API to create an order
    const response = await axios.post(
      `${REVOLUT_BASE_URL}/api/orders`,
      {
        amount: amount,
        currency: currency,
        capture_mode: 'automatic' // Automatically capture payment for this POC, will be manual in actual use cases
      },
      {
        headers: {
          'Authorization': `Bearer ${REVOLUT_SECRET_KEY}`,
          'Content-Type': 'application/json',
          'Revolut-Api-Version': REVOLUT_API_VERSION
        }
      }
    );

    const orderData = response.data;
    
    // Log the full response for debugging
    console.log('\n=== CREATE ORDER RESPONSE ===');
    console.log('Status:', response.status);
    console.log('Full Response Body:', JSON.stringify(orderData, null, 2));
    console.log('=============================\n');
    
    // Return the order token (public_id) to the frontend
    res.json({
      success: true,
      token: orderData.token,
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      state: orderData.state
    });

  } catch (error) {
    console.error('\n=== CREATE ORDER ERROR ===');
    console.error('Error Message:', error.message);
    console.error('Error Response:', error.response?.data);
    console.error('Error Status:', error.response?.status);
    console.error('==========================\n');
    
    res.status(500).json({
      success: false,
      error: error.response?.data || 'Failed to create order'
    });
  }
});

// Retrieve order status endpoint
app.get('/api/order-status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required' });
    }

    // Call Revolut Merchant API to retrieve order details
    const response = await axios.get(
      `${REVOLUT_BASE_URL}/api/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${REVOLUT_SECRET_KEY}`,
          'Revolut-Api-Version': REVOLUT_API_VERSION
        }
      }
    );

    const orderData = response.data;

    // Log the full response for debugging
    console.log('\n=== CREATE ORDER RESPONSE ===');
    console.log('Status:', response.status);
    console.log('Full Response Body:', JSON.stringify(orderData, null, 2));
    console.log('=============================\n');

    res.json({
      success: true,
      orderId: orderData.id,
      state: orderData.state,
      amount: orderData.amount,
      currency: orderData.currency,
      created_at: orderData.created_at,
      updated_at: orderData.updated_at,
      payments: orderData.payments
    });

  } catch (error) {
    console.error('Error retrieving order:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: error.response?.data || 'Failed to retrieve order status'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Revolut Pay POC Server is running' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Revolut Pay POC Server running on http://localhost:${PORT}`);
  console.log(`📝 Make sure to update your API keys in server.js`);
  console.log(`🌐 Open http://localhost:${PORT} in your browser\n`);
});
