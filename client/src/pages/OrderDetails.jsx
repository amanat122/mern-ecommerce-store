import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageMotion from '../components/PageMotion.jsx';
import { ordersApi } from '../api/client.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    ordersApi
      .one(id)
      .then(({ data }) => {
        if (!cancelled) setOrder(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || 'Failed to load order');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <PageMotion className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 text-gray-500">Loading order…</PageMotion>;
  }

  if (error || !order) {
    return (
      <PageMotion className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-red-600 font-semibold">{error || 'Order not found'}</p>
        <Link to="/orders" className="mt-4 inline-block font-semibold text-blue-600 hover:text-blue-700 hover:underline">
          Back to my orders
        </Link>
      </PageMotion>
    );
  }

  return (
    <PageMotion className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-gray-900">Order #{order._id.slice(-8).toUpperCase()}</h1>
        <span className="rounded-full border-2 border-gray-300 bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">{order.status}</span>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-gray-900">Shipping</h2>
            <p className="mt-2 text-sm font-medium text-gray-900">{order.shippingAddress?.fullName}</p>
            <p className="text-sm text-gray-700">
              {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.postalCode},{' '}
              {order.shippingAddress?.country}
            </p>
            <p className="mt-1 text-sm text-gray-700">Phone: {order.shippingAddress?.phone}</p>
          </section>

          <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-gray-900">Items</h2>
            <ul className="mt-4 space-y-4">
              {order.orderItems?.map((item) => (
                <li key={item._id} className="flex items-center gap-3">
                  <img src={item.image} alt={item.title} className="h-14 w-14 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-600">
                      {item.qty} × {formatMoney(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{formatMoney(item.qty * item.price)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border-2 border-gray-200 bg-gray-50 p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-700">
              <span>Items</span>
              <span className="font-medium text-gray-900">{formatMoney(order.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Tax</span>
              <span className="font-medium text-gray-900">{formatMoney(order.taxPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Shipping</span>
              <span className="font-medium text-gray-900">{formatMoney(order.shippingPrice)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-gray-300 pt-3 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>{formatMoney(order.totalPrice)}</span>
            </div>
          </div>

          <div className="mt-6 space-y-2 text-xs font-medium">
            <p className={order.isPaid ? 'text-green-700' : 'text-yellow-700'}>
              Payment: {order.isPaid ? `Paid (${new Date(order.paidAt).toLocaleDateString()})` : 'Pending'}
            </p>
            <p className={order.isDelivered ? 'text-blue-700' : 'text-gray-700'}>
              Delivery: {order.isDelivered ? `Delivered (${new Date(order.deliveredAt).toLocaleDateString()})` : 'Not delivered yet'}
            </p>
          </div>
        </aside>
      </div>
    </PageMotion>
  );
}
