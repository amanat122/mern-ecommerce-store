import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import './index.css';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Elements stripe={stripePromise}>
            <App />
            <Toaster
              position="top-center"
              toastOptions={{
                duration: 3200,
                style: {
                  background: '#111827',
                  color: '#f9fafb',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.24)',
                },
                success: {
                  style: {
                    background: '#065f46',
                    color: '#ecfdf5',
                  },
                },
                error: {
                  style: {
                    background: '#991b1b',
                    color: '#fef2f2',
                  },
                },
              }}
            />
          </Elements>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
