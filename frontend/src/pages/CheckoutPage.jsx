import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FiCreditCard, FiDollarSign, FiSmartphone, FiPackage, FiCheck } from 'react-icons/fi';
import { clearCart } from '../redux/cartSlice';
import { orderService, authService } from '../services';
import { formatPrice, calcCartTotals, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';

const PAYMENT_METHODS = [
  { id: 'STRIPE', label: 'Credit / Debit Card', icon: <FiCreditCard />, desc: 'Visa, Mastercard, Amex' },
  { id: 'RAZORPAY', label: 'Razorpay', icon: <FiSmartphone />, desc: 'UPI, Netbanking, Wallets' },
  { id: 'PAYPAL', label: 'PayPal', icon: <FiDollarSign />, desc: 'Pay with PayPal balance' },
  { id: 'COD', label: 'Cash on Delivery', icon: <FiPackage />, desc: 'Pay when you receive' },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();
  const { items } = useSelector((s) => s.cart);
  const [addresses, setAddresses] = useState([]);
  const [shippingAddr, setShippingAddr] = useState('');
  const [billingAddr, setBillingAddr] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Review

  useEffect(() => {
    authService.getAddresses().then(({ data }) => {
      const addrs = data.results || [];
      setAddresses(addrs);
      const def = addrs.find((a) => a.is_default);
      if (def) { setShippingAddr(def.id); setBillingAddr(def.id); }
    });
  }, []);

  const { subtotal, shipping, tax, total } = calcCartTotals(items);

  const placeOrder = async () => {
    if (!shippingAddr || !billingAddr) { toast.error('Please select shipping and billing addresses'); return; }
    setLoading(true);
    try {
      const { data: order } = await orderService.createOrder({
        shipping_address: shippingAddr,
        billing_address: billingAddr,
        payment_method: paymentMethod,
      });

      // Mock payment processing
      if (paymentMethod !== 'COD') {
        await orderService.processPayment(order.id, {
          provider: paymentMethod,
          transaction_id: `TXN-${Date.now()}`,
          success: true,
        });
      }

      dispatch(clearCart());
      toast.success('Order placed successfully!');
      navigate(`/orders/${order.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Order failed. Please try again.');
    } finally { setLoading(false); }
  };

  const StepIndicator = () => (
    <div className="flex items-center gap-0 mb-10">
      {['Shipping', 'Payment', 'Review'].map((s, i) => (
        <div key={s} className="flex items-center flex-1">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
            ${step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
            {step > i + 1 ? <FiCheck /> : i + 1}
          </div>
          <span className={`ml-2 text-sm font-medium ${step === i + 1 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>{s}</span>
          {i < 2 && <div className={`flex-1 h-0.5 mx-3 rounded ${step > i + 1 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Checkout</h1>
      <StepIndicator />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Steps */}
        <div className="lg:col-span-2 space-y-6">

          {/* Step 1: Address */}
          {step >= 1 && (
            <div className={`glass-card rounded-2xl p-6 ${step !== 1 ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Shipping Address</h2>
                {step > 1 && <button onClick={() => setStep(1)} className="text-xs text-blue-500 hover:underline">Edit</button>}
              </div>
              {step === 1 && (
                <>
                  {addresses.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-slate-400">No addresses found.</p>
                      <a href="/profile" className="mt-2 text-blue-500 text-sm hover:underline">Add an address in your profile</a>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {addresses.map((a) => (
                        <button key={a.id} onClick={() => { setShippingAddr(a.id); setBillingAddr(a.id); }}
                          className={`text-left p-4 rounded-xl border-2 transition-all ${shippingAddr === a.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
                          <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">{a.title}</p>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {a.street_address}, {a.city}, {a.state} {a.postal_code}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => step === 1 && setStep(2)} disabled={!shippingAddr}
                    className="mt-5 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition-all">
                    Continue to Payment
                  </button>
                </>
              )}
            </div>
          )}

          {/* Step 2: Payment */}
          {step >= 2 && (
            <div className={`glass-card rounded-2xl p-6 ${step !== 2 ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">Payment Method</h2>
                {step > 2 && <button onClick={() => setStep(2)} className="text-xs text-blue-500 hover:underline">Edit</button>}
              </div>
              {step === 2 && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {PAYMENT_METHODS.map((pm) => (
                      <button key={pm.id} onClick={() => setPaymentMethod(pm.id)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${paymentMethod === pm.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
                        <span className="text-xl text-blue-500">{pm.icon}</span>
                        <div>
                          <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">{pm.label}</p>
                          <p className="text-xs text-slate-400">{pm.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setStep(3)}
                    className="mt-5 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all">
                    Review Order
                  </button>
                </>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-5">Review & Place Order</h2>
              <div className="space-y-3 mb-5">
                {items.map((item) => {
                  const p = item.product_details || {};
                  const price = item.variant_details?.final_price || p.current_price || 0;
                  return (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        <img src={imgUrl(p.image)} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 line-clamp-1">{p.title}</p>
                        <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{formatPrice(price * item.quantity)}</p>
                    </div>
                  );
                })}
              </div>
              <div className="text-xs text-slate-500 mb-6">
                Paying via <strong className="text-slate-700 dark:text-slate-200">{PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}</strong>
              </div>
              <button onClick={placeOrder} disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-black text-base shadow-xl shadow-blue-600/25 transition-all hover:-translate-y-0.5">
                {loading ? 'Placing Order...' : `Place Order · ${formatPrice(total)}`}
              </button>
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div>
          <div className="glass-card rounded-2xl p-5 sticky top-20">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Price Summary</h3>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Subtotal', val: formatPrice(subtotal) },
                { label: 'Tax (8%)', val: formatPrice(tax) },
                { label: 'Shipping', val: shipping === 0 ? 'Free' : formatPrice(shipping) },
              ].map(({ label, val }) => (
                <div key={label} className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{label}</span><span>{val}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-black text-slate-900 dark:text-white">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
