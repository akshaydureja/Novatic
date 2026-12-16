import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ShoppingBag,
  ArrowRight,
  Truck,
  RotateCcw,
  Mail,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { getOrder } from '../services/api';
import { StoreOrder } from '../types';
import { useCart } from '../context/CartContext';
import { decodeHtml, formatPrice } from '../utils/formatters';
import { SeoHelmet } from '../components/SeoHelmet';

export const OrderResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  // Retrieve parameters from URL query string with sessionStorage fallback
  const orderId =
    searchParams.get('order_id') ||
    searchParams.get('order') ||
    searchParams.get('id') ||
    sessionStorage.getItem('novatic_last_order_id') ||
    '';

  const orderKey =
    searchParams.get('key') ||
    searchParams.get('order_key') ||
    sessionStorage.getItem('novatic_last_order_key') ||
    '';

  const billingEmail =
    searchParams.get('billing_email') ||
    searchParams.get('email') ||
    sessionStorage.getItem('novatic_last_billing_email') ||
    '';

  const paymentMethodParam =
    searchParams.get('payment_method') ||
    sessionStorage.getItem('novatic_last_payment_method') ||
    '';

  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [viewState, setViewState] = useState<'loading' | 'confirming' | 'success' | 'failed' | 'timeout'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isCartClearedRef = useRef(false);

  useEffect(() => {
    if (!orderId || !orderKey) {
      setViewState('failed');
      setErrorMsg('No order reference was provided. Please check your order confirmation email.');
      return;
    }

    let isMounted = true;
    let attempts = 0;
    const maxAttempts = 20; // 20 * 3s = 60s

    async function checkOrderStatus() {
      try {
        const orderData = await getOrder(orderId, orderKey, billingEmail);
        if (!isMounted) return;

        setOrder(orderData);
        const currentStatus = orderData.status?.toLowerCase();
        const isCod =
          paymentMethodParam === 'cod' ||
          orderData.payment_method === 'cod' ||
          Boolean(orderData.payment_method_title?.toLowerCase().includes('cash on delivery'));

        if (
          currentStatus === 'processing' ||
          currentStatus === 'completed' ||
          (isCod && currentStatus === 'on-hold')
        ) {
          setViewState('success');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          if (!isCartClearedRef.current) {
            isCartClearedRef.current = true;
            clearCart();
          }
        } else if (currentStatus === 'failed' || currentStatus === 'cancelled') {
          setViewState('failed');
          setErrorMsg('The payment was cancelled or failed with your bank. No funds were debited.');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        } else {
          // 'pending' or 'on-hold' (online payment gateway confirmation pending)
          setViewState('confirming');
          attempts += 1;
          setPollCount(attempts);

          if (attempts >= maxAttempts) {
            setViewState('timeout');
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          }
        }
      } catch (err: unknown) {
        console.warn('Order polling error:', err);
        attempts += 1;
        setPollCount(attempts);
        if (attempts >= maxAttempts) {
          setViewState('timeout');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        }
      }
    }

    // Initial check
    checkOrderStatus();

    // Start 3-second polling
    pollIntervalRef.current = setInterval(checkOrderStatus, 3000);

    return () => {
      isMounted = false;
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [orderId, orderKey, billingEmail, clearCart]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <SeoHelmet
        title={
          viewState === 'success'
            ? 'Order Confirmed - Novatic Furniture'
            : viewState === 'failed'
            ? 'Payment Failed - Novatic Furniture'
            : 'Verifying Order Payment'
        }
        noindex
        nofollow
      />

      {/* 1. LOADING & CONFIRMING STATE */}
      {(viewState === 'loading' || viewState === 'confirming') && (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#ECE7DE] shadow-md text-center space-y-6 max-w-xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FAF0E6] text-[#C85A17] flex items-center justify-center animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#22201D] font-serif">
              Confirming your payment…
            </h2>
            <p className="text-sm text-[#78716C] leading-relaxed">
              We are verifying the transaction with PhonePe and your bank. Please do not close or refresh this window.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E2D8] text-xs font-semibold text-[#57534E]">
            <span>Verification progress: {pollCount * 3}s / 60s</span>
          </div>
        </div>
      )}

      {/* 2. SUCCESS STATE */}
      {viewState === 'success' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Success Banner */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#BBF7D0] shadow-sm text-center space-y-4">
            <div className="flex justify-center pb-1">
              <Link to="/" aria-label="Novatic Furniture">
                <img
                  src="/assets/aistudio/novatic-brand-logo.png"
                  alt="Novatic Furniture - Organised Home is Sweet Home"
                  className="h-10 sm:h-12 w-auto object-contain"
                />
              </Link>
            </div>

            <div className="w-16 h-16 mx-auto rounded-3xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#16A34A]">
                {paymentMethodParam === 'cod' ||
                order?.payment_method === 'cod' ||
                order?.payment_method_title?.toLowerCase().includes('cash on delivery')
                  ? 'Order Confirmed • Cash on Delivery'
                  : 'Payment Successful'}
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#22201D] font-serif">
                Thank you for your order!
              </h1>
              <p className="text-sm text-[#78716C] max-w-md mx-auto">
                {paymentMethodParam === 'cod' ||
                order?.payment_method === 'cod' ||
                order?.payment_method_title?.toLowerCase().includes('cash on delivery')
                  ? 'Your Cash on Delivery order is confirmed and being prepared for dispatch. Pay via Cash or UPI at your doorstep.'
                  : 'Your order has been received and is now being prepared for doorstep dispatch.'}
              </p>
            </div>

            {orderId && (
              <div className="inline-block px-5 py-2.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] text-sm text-[#166534] font-bold">
                Order ID: <span className="font-mono">#{orderId}</span>
              </div>
            )}
          </div>

          {/* Order Details & Summary Card */}
          {order && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECE7DE] shadow-sm space-y-6">
              <h3 className="text-base font-bold text-[#2D2A26] pb-3 border-b border-[#F0EDE6]">
                Order Summary &bull; #{order.id}
              </h3>

              {/* Items List */}
              <div className="divide-y divide-[#F5F2EB]">
                {order.items?.map((it, idx) => (
                  <div key={it.id || idx} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2D2A26] truncate">
                        {decodeHtml(it.name)}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        Quantity: {it.quantity}
                        {it.variation?.[0] && ` · ${decodeHtml(it.variation[0].value)}`}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-sm font-bold text-[#2D2A26] tabular-nums">
                        {formatPrice(
                          it.totals?.line_total || it.prices?.price,
                          it.prices?.currency_minor_unit ?? 2,
                          it.prices?.currency_symbol ?? '₹'
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Totals */}
              <div className="pt-4 border-t border-[#ECE7DE] space-y-2 text-sm">
                <div className="flex justify-between text-[#78716C]">
                  <span>Items Total</span>
                  <span className="font-semibold text-[#2D2A26] tabular-nums">
                    {formatPrice(order.prices?.total_items, order.prices?.currency_minor_unit ?? 2, order.prices?.currency_symbol ?? '₹')}
                  </span>
                </div>
                <div className="flex justify-between text-[#78716C]">
                  <span>Shipping</span>
                  <span className="font-semibold text-[#16A34A]">FREE</span>
                </div>
                <div className="flex justify-between text-base font-black text-[#242424] pt-2 border-t border-[#F5F2EB]">
                  <span>
                    {paymentMethodParam === 'cod' ||
                    order?.payment_method === 'cod' ||
                    order?.payment_method_title?.toLowerCase().includes('cash on delivery')
                      ? 'Total Payable on Delivery (COD)'
                      : 'Total Paid via PhonePe'}
                  </span>
                  <span className="tabular-nums">
                    {formatPrice(order.prices?.total_price, order.prices?.currency_minor_unit ?? 2, order.prices?.currency_symbol ?? '₹')}
                  </span>
                </div>
              </div>

              {/* Delivery Address */}
              {order.shipping_address && (
                <div className="pt-4 border-t border-[#ECE7DE] text-xs space-y-1">
                  <p className="font-bold text-[#44403C] uppercase tracking-wider">
                    Shipping Destination:
                  </p>
                  <p className="text-[#57534E]">
                    {order.shipping_address.first_name} {order.shipping_address.last_name}
                  </p>
                  <p className="text-[#78716C]">
                    {order.shipping_address.address_1}
                    {order.shipping_address.address_2 && `, ${order.shipping_address.address_2}`}
                  </p>
                  <p className="text-[#78716C]">
                    {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.postcode}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/shop"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-[#F3EFE6] border border-[#E7E2D8] text-[#2D2A26] font-bold text-sm flex items-center justify-center"
            >
              Back to Home
            </Link>
          </div>

          {/* Reassurance Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs text-[#78716C]">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <Mail className="w-4 h-4 text-[#C85A17]" />
              <span>Confirmation sent to {billingEmail || 'your email'}</span>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <Truck className="w-4 h-4 text-[#16A34A]" />
              <span>Doorstep delivery within 3-5 days</span>
            </div>
            <div className="flex items-center gap-2 justify-center sm:justify-end">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <span>Transit insurance covered</span>
            </div>
          </div>

        </div>
      )}

      {/* 3. FAILED STATE */}
      {viewState === 'failed' && (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#FECACA] shadow-sm text-center space-y-6 max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
            <XCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#22201D] font-serif">
              Payment Failed or Cancelled
            </h2>
            <p className="text-sm text-[#78716C] leading-relaxed">
              {errorMsg || 'The transaction could not be completed. Your cart items are still intact.'}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="px-6 py-3 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-95 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>

            <Link
              to="/cart"
              className="px-6 py-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E2D8] text-[#2D2A26] font-bold text-sm hover:bg-[#EFECE6] flex items-center justify-center"
            >
              Review Cart
            </Link>
          </div>
        </div>
      )}

      {/* 4. TIMEOUT / DELAYED CONFIRMATION STATE */}
      {viewState === 'timeout' && (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#FDE68A] shadow-sm text-center space-y-6 max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#22201D] font-serif">
              Payment Verification Taking Longer
            </h2>
            <p className="text-sm text-[#78716C] leading-relaxed">
              Your bank or UPI app is taking a few extra moments to acknowledge the payment. Order <strong>#{orderId}</strong> is registered on our server.
            </p>
            <p className="text-xs text-[#8C827A]">
              We will send an order confirmation receipt to <strong>{billingEmail || 'your email'}</strong> as soon as the bank webhook completes.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-2xl bg-[#2D2A26] hover:bg-[#C85A17] text-white font-bold text-sm transition-colors"
            >
              Refresh Status
            </button>

            <Link
              to="/shop"
              className="px-6 py-3 rounded-2xl bg-[#FAF9F6] border border-[#E7E2D8] text-[#2D2A26] font-bold text-sm hover:bg-[#EFECE6]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}

    </div>
  );
};
