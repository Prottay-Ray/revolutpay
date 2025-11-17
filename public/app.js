import RevolutCheckout from "https://sandbox-merchant.revolut.com/embed.js"

// CONFIGURATION - Add your public API key here
const REVOLUT_PUBLIC_KEY = 'pk_yJnKQVGPSaxtGZNPCSJ5DeCQH2BK3VjvdmVAoBMNzK2tbO8p';
const API_BASE_URL = 'http://localhost:3000/api';
const FIXED_CURRENCY = 'GBP';

// State management
let currentOrderId = null;
let revolutPayInstance = null;

// DOM Elements
const amountInput = document.getElementById('amount');
const revolutPayContainer = document.getElementById('revolut-pay');
const loadingElement = document.getElementById('loading');
const statusContainer = document.getElementById('status-container');
const statusMessage = document.getElementById('status-message');
const orderInfo = document.getElementById('order-info');
const orderIdInput = document.getElementById('order-id-input');
const checkStatusBtn = document.getElementById('check-status-btn');
const statusResult = document.getElementById('status-result');

// Initialize Revolut Pay when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await initializeRevolutPay();
    setupEventListeners();
});

// Initialize Revolut Pay SDK
async function initializeRevolutPay() {
    try {
        console.log('Initializing Revolut Pay SDK...');
        
        // Initialize RevolutCheckout
        const { revolutPay } = await RevolutCheckout.payments({
            locale: 'en',
            publicToken: REVOLUT_PUBLIC_KEY,
            mode: 'sandbox' // Use sandbox environment
        });

        revolutPayInstance = revolutPay;

        // Mount Revolut Pay button
        mountRevolutPayButton();

        console.log('Revolut Pay initialized successfully');
    } catch (error) {
        console.error('Error initializing Revolut Pay:', error);
        showError('Failed to initialize Revolut Pay. Please check your API key.');
    }
}

// Mount the Revolut Pay button
function mountRevolutPayButton() {
    const paymentOptions = {
        currency: FIXED_CURRENCY,
        totalAmount: parseInt(amountInput.value) || 1000,
        buttonStyle: {
            cashback: false,
            action: 'buy',
            variant: 'dark'
        },
        createOrder: async () => {
            try {
                console.log('Creating order...');
                showLoading();
                hideStatus();

                const amount = parseInt(amountInput.value);
                
                if (!amount || amount < 1) {
                    throw new Error('Please enter a valid amount');
                }

                // Call backend to create order
                const response = await fetch(`${API_BASE_URL}/create-order`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        amount: amount,
                        currency: FIXED_CURRENCY
                    })
                });

                const data = await response.json();

                if (!data.success) {
                    throw new Error(data.error || 'Failed to create order');
                }

                console.log('Order created:', data);
                currentOrderId = data.orderId;

                hideLoading();

                // Return the public token to Revolut Pay SDK
                return { publicId: data.token };

            } catch (error) {
                hideLoading();
                console.error('Error creating order:', error);
                showError(error.message || 'Failed to create order');
                throw error;
            }
        }
    };

    // Mount the button
    revolutPayInstance.mount(revolutPayContainer, paymentOptions);

    // Listen for payment events
    revolutPayInstance.on('payment', async (event) => {
        console.log('Payment event:', event);
        handlePaymentEvent(event);
    });
}

// Handle payment events
async function handlePaymentEvent(event) {
    showLoading();

    switch (event.type) {
        case 'success':
            console.log('Payment successful!');
            // Poll for order status to get final state
            await pollOrderStatus(currentOrderId, 'success');
            break;

        case 'error':
            console.error('Payment error:', event.error);
            showError(`Payment failed: ${event.error || 'Unknown error'}`);
            if (currentOrderId) {
                await fetchOrderStatus(currentOrderId);
            }
            hideLoading();
            break;

        case 'cancel':
            console.log('Payment cancelled by user');
            showPending(`Payment cancelled at ${event.dropOffState || 'checkout'}`);
            if (currentOrderId) {
                await fetchOrderStatus(currentOrderId);
            }
            hideLoading();
            break;

        default:
            console.log('Unknown payment event:', event);
            hideLoading();
    }
}

// Poll order status until completion
async function pollOrderStatus(orderId, expectedOutcome, maxAttempts = 10) {
    let attempts = 0;
    const pollInterval = 2000; // 2 seconds

    const poll = async () => {
        attempts++;
        console.log(`Polling order status (attempt ${attempts}/${maxAttempts})...`);

        try {
            const status = await fetchOrderStatus(orderId, false);

            if (status.state === 'completed') {
                showSuccess(orderId, status);
                hideLoading();
                return;
            } else if (status.state === 'failed' || status.state === 'cancelled') {
                showError(`Payment ${status.state}`);
                displayOrderInfo(orderId, status);
                hideLoading();
                return;
            } else if (attempts >= maxAttempts) {
                showPending('Payment is still processing. Please check status manually.');
                displayOrderInfo(orderId, status);
                hideLoading();
                return;
            }

            // Continue polling
            setTimeout(poll, pollInterval);
        } catch (error) {
            console.error('Error polling order status:', error);
            if (attempts >= maxAttempts) {
                showError('Could not verify payment status. Please check manually.');
                hideLoading();
            } else {
                setTimeout(poll, pollInterval);
            }
        }
    };

    poll();
}

// Fetch order status from backend
async function fetchOrderStatus(orderId, displayResult = true) {
    try {
        const response = await fetch(`${API_BASE_URL}/order-status/${orderId}`);
        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to fetch order status');
        }

        console.log('Order status:', data);

        if (displayResult) {
            displayOrderStatusResult(data);
        }

        return data;
    } catch (error) {
        console.error('Error fetching order status:', error);
        throw error;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Check status button
    checkStatusBtn.addEventListener('click', async () => {
        const orderId = orderIdInput.value.trim();
        
        if (!orderId) {
            alert('Please enter an order ID');
            return;
        }

        try {
            checkStatusBtn.disabled = true;
            checkStatusBtn.textContent = 'Checking...';
            statusResult.classList.add('hidden');

            await fetchOrderStatus(orderId);

            checkStatusBtn.disabled = false;
            checkStatusBtn.textContent = 'Check Status';
        } catch (error) {
            alert('Failed to fetch order status: ' + error.message);
            checkStatusBtn.disabled = false;
            checkStatusBtn.textContent = 'Check Status';
        }
    });

    // Allow Enter key in order ID input
    orderIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkStatusBtn.click();
        }
    });
}

// Display order status result
function displayOrderStatusResult(data) {
    statusResult.classList.remove('hidden');
    
    const stateColor = {
        'completed': '#28a745',
        'pending': '#ffc107',
        'processing': '#17a2b8',
        'failed': '#dc3545',
        'cancelled': '#6c757d'
    }[data.state] || '#6c757d';

    statusResult.innerHTML = `
        <h4>Order Status</h4>
        <p><strong>Order ID:</strong> ${data.orderId}</p>
        <p><strong>State:</strong> <span style="color: ${stateColor}; font-weight: bold;">${data.state.toUpperCase()}</span></p>
        <p><strong>Amount:</strong> ${(data.amount)} ${data.currency}</p>
        <p><strong>Created:</strong> ${new Date(data.created_at).toLocaleString()}</p>
        <p><strong>Updated:</strong> ${new Date(data.updated_at).toLocaleString()}</p>
        ${data.payments && data.payments.length > 0 ? `
            <p><strong>Payments:</strong> ${data.payments.length} transaction(s)</p>
        ` : ''}
    `;
}

// Show success message
function showSuccess(orderId, orderData) {
    statusContainer.classList.remove('hidden');
    statusMessage.className = 'status-message success';
    statusMessage.innerHTML = '✅ Payment Successful!';
    displayOrderInfo(orderId, orderData);
    orderIdInput.value = orderId;
}

// Show error message
function showError(message) {
    statusContainer.classList.remove('hidden');
    statusMessage.className = 'status-message error';
    statusMessage.innerHTML = `❌ ${message}`;
    orderInfo.innerHTML = '';
}

// Show pending message
function showPending(message) {
    statusContainer.classList.remove('hidden');
    statusMessage.className = 'status-message pending';
    statusMessage.innerHTML = `⏳ ${message}`;
}

// Display order information
function displayOrderInfo(orderId, orderData) {
    orderInfo.innerHTML = `
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Status:</strong> ${orderData.state}</p>
        <p><strong>Amount:</strong> ${(orderData.amount)} ${orderData.currency}</p>
        <p><strong>Created:</strong> ${new Date(orderData.created_at).toLocaleString()}</p>
    `;
}

// Show loading indicator
function showLoading() {
    loadingElement.classList.remove('hidden');
}

// Hide loading indicator
function hideLoading() {
    loadingElement.classList.add('hidden');
}

// Hide status messages
function hideStatus() {
    statusContainer.classList.add('hidden');
}
