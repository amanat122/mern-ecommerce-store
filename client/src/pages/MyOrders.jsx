import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMotion from '../components/PageMotion.jsx';
import { ordersApi } from '../api/client.js';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString();
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    ordersApi
      .mine()
      .then(({ data }) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PageMotion className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-gray-900">My Orders</h1>
      <p className="mt-2 text-sm text-gray-600">Track your recent purchases and delivery status.</p>

      {loading ? (
        <div className="mt-10 text-gray-500">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border-2 border-gray-200 bg-gray-50 p-8 text-gray-700">
          You have not placed any orders yet.{' '}
          <Link to="/shop" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
            Start shopping
          </Link>
          .
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border-2 border-gray-200 bg-white shadow-md">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Order</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Total</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Payment</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">Delivery</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-gray-700">{o._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3 text-gray-700">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{formatMoney(o.totalPrice)}</td>
                  <td className="px-4 py-3">
                    {o.isPaid ? (
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">Paid</span>
                    ) : (
                      <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {o.isDelivered ? (
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">Delivered</span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">{o.status}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/orders/${o._id}`} className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageMotion>
  );
}
