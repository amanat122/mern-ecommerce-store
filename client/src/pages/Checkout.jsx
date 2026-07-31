import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import PageMotion from '../components/PageMotion.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ordersApi } from '../api/client.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

const initialShip = {
  fullName: '',
  address: '',
  city: '',
  postalCode: '',
  country: '',
  phone: '',
};

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '14px',
      color: '#1f2937',
      '::placeholder': {
        color: '#9ca3af',
        opacity: 1,
      },
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    },
    invalid: {
      color: '#dc2626',
    },
  },
};

export default function Checkout() {
  const stripe = useStripe();
  const elements = useElements();
  const { items, subtotal, tax, shipping, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [ship, setShip] = useState(initialShip);
  const [busy, setBusy] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const onChange = (e) => setShip({ ...ship, [e.target.name]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    
    if (!items.length) {
      toast.error('Cart is empty');
      return;
    }

    for (const k of Object.keys(ship)) {
      if (!String(ship[k]).trim()) {
        toast.error('Please complete shipping details');
        return;
      }
    }

    if (!stripe || !elements) {
      toast.error('Payment system not loaded. Please refresh.');
      return;
    }

    setBusy(true);

    try {
      // Step 1: Create order
      const { data: order } = await ordersApi.create({
        orderItems: items.map((i) => ({ product: i._id, qty: i.qty })),
        shippingAddress: ship,
        paymentMethod: 'stripe',
      });

      setOrderId(order._id);

      // Step 2: Create payment intent
      const { data: paymentData } = await ordersApi.createPaymentIntent(order._id);

      // Step 3: Confirm payment with Stripe
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        paymentData.clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: ship.fullName,
            },
          },
        }
      );

      if (error) {
        toast.error(error.message);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        // Step 4: Update order as paid
        await ordersApi.pay(order._id, {
          id: paymentIntent.id,
          status: paymentIntent.status,
        });

        clearCart();
        toast.success('Payment successful! Order placed.');
        navigate(`/orders/${order._id}`);
      } else {
        toast.error('Payment not completed. Please try again.');
      }
    } catch (err) {
      toast.error(err.message || 'Checkout failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageMotion className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-gray-900">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-gray-900">Shipping</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="fullName" value={ship.fullName} onChange={onChange} />
              <Field label="Phone" name="phone" value={ship.phone} onChange={onChange} />
              <Field className="sm:col-span-2" label="Address" name="address" value={ship.address} onChange={onChange} />
              <Field label="City" name="city" value={ship.city} onChange={onChange} />
              <Field label="Postal code" name="postalCode" value={ship.postalCode} onChange={onChange} />
              <Field className="sm:col-span-2" label="Country" name="country" value={ship.country} onChange={onChange} />
            </div>
          </section>

          <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-gray-900">Payment</h2>
            <p className="mt-1 text-xs text-gray-600">Secure payment processing via Stripe</p>
            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-700 sm:col-span-2">
                Card Details
                <div className="mt-2 rounded-xl border-2 border-gray-300 bg-white px-3 py-2">
                  <CardElement options={CARD_ELEMENT_OPTIONS} />
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border-2 border-gray-200 bg-gray-50 p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Order summary</h2>
          <ul className="max-h-56 space-y-3 overflow-y-auto text-sm">
            {items.map((i) => (
              <li key={i._id} className="flex justify-between gap-2 text-gray-700">
                <span className="line-clamp-1">
                  {i.title} × {i.qty}
                </span>
                <span className="font-medium text-gray-900">{formatMoney(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t-2 border-gray-300 pt-4 text-sm">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal</span>
              <span className="font-medium text-gray-900">{formatMoney(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Tax</span>
              <span className="font-medium text-gray-900">{formatMoney(tax)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Shipping</span>
              <span className="font-medium text-gray-900">{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-gray-300 pt-3 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !items.length || !stripe}
            className="w-full rounded-full bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-semibold text-white transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? 'Processing…' : `Pay ${formatMoney(total)}`}
          </button>
        </aside>
      </form>
    </PageMotion>
  );
}

function Field({ label, name, value, onChange, className = '' }) {
  return (
    <label className={`block text-xs font-medium text-gray-700 ${className}`}>
      {label}
      <input
        name={name}
        value={value}
        onChange={onChange}
        required
        className="mt-2 w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}
