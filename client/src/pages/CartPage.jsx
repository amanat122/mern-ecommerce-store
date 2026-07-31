import { Link } from 'react-router-dom';
import PageMotion from '../components/PageMotion.jsx';
import { useCart } from '../context/CartContext.jsx';

function formatMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

export default function CartPage() {
  const { items, setQty, removeItem, subtotal, tax, shipping, total } = useCart();

  return (
    <PageMotion className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-gray-900">Cart</h1>
      {!items.length ? (
        <p className="mt-8 text-gray-600">
          Your cart is empty.{' '}
          <Link to="/shop" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
            Continue shopping
          </Link>
        </p>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item._id} className="flex gap-4 rounded-2xl border-2 border-gray-200 bg-white p-4 shadow-sm">
                <img src={item.image} alt="" className="h-28 w-28 rounded-xl object-cover" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link to={`/product/${item._id}`} className="truncate font-medium text-gray-900 hover:text-blue-600">
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-600">{formatMoney(item.price)} each</p>
                  <div className="mt-auto flex items-center gap-3 pt-4">
                    <div className="flex items-center rounded-full border-2 border-gray-300 bg-white">
                      <button type="button" className="px-3 py-1 text-gray-700 hover:text-gray-900" onClick={() => setQty(item._id, item.qty - 1)}>
                        −
                      </button>
                      <span className="w-8 text-center text-sm text-gray-900 font-medium">{item.qty}</span>
                      <button type="button" className="px-3 py-1 text-gray-700 hover:text-gray-900" onClick={() => setQty(item._id, item.qty + 1)}>
                        +
                      </button>
                    </div>
                    <button type="button" className="text-sm font-medium text-red-600 hover:text-red-700" onClick={() => removeItem(item._id)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right text-sm font-semibold text-gray-900">{formatMoney(item.price * item.qty)}</div>
              </li>
            ))}
          </ul>
          <aside className="h-fit rounded-2xl border-2 border-gray-200 bg-gray-50 p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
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
            <Link
              to="/checkout"
              className="mt-6 block rounded-full bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-center text-sm font-semibold text-white transition hover:shadow-lg"
            >
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}
    </PageMotion>
  );
}
