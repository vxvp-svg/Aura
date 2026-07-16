// OrderPage.jsx - User Order History and Details
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import { FiShoppingBag, FiArrowLeft, FiTruck, FiPackage, FiCheckCircle } from 'react-icons/fi';
import { orderService } from '../services';
import { formatPrice, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

const OrderPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [singleOrder, setSingleOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    if (id) {
      // Fetch details for a specific order
      orderService
        .getOrder(id)
        .then((res) => {
          setSingleOrder(res.data);
        })
        .catch(() => {
          toast.error('Failed to fetch order details');
        })
        .finally(() => setLoading(false));
    } else {
      // Fetch all orders
      orderService
        .getOrders()
        .then((res) => {
          setOrders(res.data.results || []);
        })
        .catch(() => {
          toast.error('Failed to fetch orders');
        })
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated, id]);

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <FiShoppingBag className="text-7xl text-slate-300 dark:text-slate-700 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">
            Please sign in to view your orders
          </h2>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-blue-600 text-white font-bold hover:-translate-y-0.5 transition-all shadow-lg shadow-blue-600/25"
          >
            Sign In
          </Link>
        </div>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </AppLayout>
    );
  }

  // Render Single Order Details
  if (id && singleOrder) {
    return (
      <AppLayout>
        {/* Print-specific media styles */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            nav, footer, .no-print, button, a {
              display: none !important;
            }
            body {
              background: white !important;
              color: black !important;
            }
            .print-container {
              border: none !important;
              box-shadow: none !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
            }
          }
        `}} />

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-6 no-print">
            <Link to="/orders" className="inline-flex items-center gap-2 text-neutral-600 hover:text-primary font-bold transition">
              <FiArrowLeft /> Back to Orders
            </Link>
            <button
              onClick={() => window.print()}
              className="btn-primary flex items-center gap-1.5"
            >
              Print Invoice
            </button>
          </div>

          <div className="print-container glass-card p-6 mb-6 text-neutral-800 dark:text-neutral-100">
            <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-neutral-200 dark:border-neutral-800 pb-4 mb-6">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 dark:text-white">Order Details</h1>
                <p className="text-sm text-neutral-500 mt-1">Order ID: #{singleOrder.id} ({singleOrder.order_number})</p>
                <p className="text-sm text-neutral-500">Placed on: {new Date(singleOrder.created_at).toLocaleString()}</p>
              </div>
              <div className="mt-2 md:mt-0 text-right no-print">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-wider ${
                  ['completed', 'delivered'].includes(singleOrder.status?.toLowerCase())
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}>
                  {singleOrder.status?.toLowerCase() === 'delivered' && <FiCheckCircle />}
                  {singleOrder.status?.toLowerCase() === 'shipped' && <FiTruck />}
                  {singleOrder.status?.toLowerCase() === 'pending' && <FiPackage />}
                  {singleOrder.status}
                </span>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="py-6 border-b border-neutral-200 dark:border-neutral-800 mb-6 no-print">
              <div className="flex items-center justify-between max-w-md mx-auto">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    ['pending', 'shipped', 'delivered'].includes(singleOrder.status?.toLowerCase())
                      ? 'bg-primary text-white'
                      : 'bg-neutral-200 dark:bg-neutral-850 text-neutral-400'
                  }`}>1</div>
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mt-1">Confirmed</span>
                </div>
                <div className="flex-1 h-0.5 bg-neutral-200 dark:bg-neutral-800 mx-2" />
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    ['shipped', 'delivered'].includes(singleOrder.status?.toLowerCase())
                      ? 'bg-primary text-white'
                      : 'bg-neutral-200 dark:bg-neutral-850 text-neutral-400'
                  }`}>2</div>
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mt-1">Shipped</span>
                </div>
                <div className="flex-1 h-0.5 bg-neutral-200 dark:bg-neutral-800 mx-2" />
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    ['delivered'].includes(singleOrder.status?.toLowerCase())
                      ? 'bg-primary text-white'
                      : 'bg-neutral-200 dark:bg-neutral-850 text-neutral-400'
                  }`}>3</div>
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mt-1">Delivered</span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-4 mb-6">
              <h3 className="font-bold text-neutral-900 dark:text-neutral-100 border-b border-neutral-100 dark:border-neutral-800 pb-2">Items Ordered</h3>
              {singleOrder.items?.map((item) => (
                <div key={item.id} className="flex gap-4 p-3 border border-neutral-150 dark:border-neutral-800 rounded-sm">
                  <div className="w-16 h-16 rounded-sm bg-neutral-50 overflow-hidden shrink-0 border border-neutral-200">
                    <img src={imgUrl(item.product_details?.image)} alt={item.product_details?.title} className="w-full h-full object-contain p-1" />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="font-bold text-neutral-800 dark:text-neutral-250 text-sm line-clamp-2 hover:underline">
                      {item.product_details?.title || item.product_title}
                    </h4>
                    <p className="text-xs text-neutral-500 mt-1">Qty: {item.quantity}</p>
                    {(item.color || item.size) && (
                      <p className="text-[11px] text-neutral-400">
                        {item.color && `Color: ${item.color}`} {item.size && ` · Size: ${item.size}`}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-neutral-900 dark:text-white text-sm">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Details Grid */}
            <div className="grid md:grid-cols-2 gap-6 border-t border-neutral-250 dark:border-neutral-800 pt-6">
              <div className="text-left">
                <h3 className="font-bold text-neutral-900 dark:text-neutral-100 mb-2">Shipping Address</h3>
                {singleOrder.shipping_address_details ? (
                  <>
                    <p className="text-sm font-semibold text-neutral-850 dark:text-neutral-200">{singleOrder.shipping_address_details.title || 'Delivery Address'}</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">{singleOrder.shipping_address_details.street_address}</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {singleOrder.shipping_address_details.city}, {singleOrder.shipping_address_details.state} {singleOrder.shipping_address_details.postal_code}
                    </p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">{singleOrder.shipping_address_details.country}</p>
                  </>
                ) : (
                  <p className="text-sm text-neutral-400 italic">No shipping address details attached</p>
                )}
              </div>
              <div className="space-y-2 text-left">
                <h3 className="font-bold text-neutral-900 dark:text-neutral-100 mb-2">Order Summary</h3>
                <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400">
                  <span>Subtotal</span><span>{formatPrice(singleOrder.subtotal)}</span>
                </div>
                {Number(singleOrder.discount) > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>Discount</span><span>-{formatPrice(singleOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400">
                  <span>Tax</span><span>{formatPrice(singleOrder.tax)}</span>
                </div>
                <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400">
                  <span>Shipping &amp; Handling</span><span>{formatPrice(singleOrder.shipping_cost)}</span>
                </div>
                <div className="flex justify-between font-bold text-neutral-900 dark:text-white pt-2 border-t border-neutral-200 dark:border-neutral-800">
                  <span>Total</span><span>{formatPrice(singleOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Render Order List
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">
          Order History
        </h1>
        {orders.length === 0 ? (
          <div className="text-center py-20">
            <FiShoppingBag className="text-7xl text-slate-350 mx-auto mb-6" />
            <h2 className="text-2xl font-black text-neutral-800 dark:text-neutral-100">
              No orders found
            </h2>
            <Link
              to="/shop"
              className="mt-8 btn-primary inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {orders.map((order) => (
              <div key={order.id} className="glass-card p-5 text-left">
                <div className="flex justify-between items-center mb-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="font-bold text-neutral-900 dark:text-white">
                    Order #{order.id}
                  </span>
                  <span className="text-xs text-neutral-500 font-medium">
                    {new Date(order.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {order.items && order.items.length > 0 && (
                    <div className="w-16 h-16 rounded-sm bg-neutral-50 border border-neutral-200 p-1 flex items-center justify-center shrink-0">
                      <img
                        src={imgUrl(order.items[0].product_details?.image)}
                        alt={order.items[0].product_details?.title}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => { e.target.src = 'https://picsum.photos/100/100?grayscale'; }}
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-bold text-neutral-800 dark:text-neutral-200 text-sm line-clamp-1">
                      {order.items && (order.items[0]?.product_details?.title || order.items[0]?.product_title)}
                      {order.items?.length > 1 && ` and ${order.items.length - 1} other item(s)`}
                    </p>
                    <span className={`inline-block mt-2 text-xs px-2.5 py-0.5 rounded-sm font-bold uppercase tracking-wider ${
                      ['completed', 'delivered'].includes(order.status?.toLowerCase())
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-250'
                        : 'bg-amber-50 text-amber-800 border border-amber-250'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-neutral-950 dark:text-white text-base">
                      {formatPrice(order.total)}
                    </p>
                    <Link
                      to={`/orders/${order.id}`}
                      className="text-primary hover:text-primary-dark text-xs hover:underline font-bold block mt-1"
                    >
                      View Details &amp; Invoice
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default OrderPage;
