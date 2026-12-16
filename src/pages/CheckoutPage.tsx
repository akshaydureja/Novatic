import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  AlertCircle,
  Loader2,
  ChevronRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  Banknote,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  placeOrder,
  PAYMENT_METHOD_ID,
  COD_PAYMENT_METHOD_ID,
  CheckoutErrorDetails,
} from '../services/api';
import { INDIAN_STATES, CheckoutAddress } from '../types';
import { decodeHtml, formatPrice } from '../utils/formatters';
import { SeoHelmet } from '../components/SeoHelmet';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    items,
    loading: cartLoading,
    subtotalMinor,
    currencySymbol,
    currencyMinorUnit,
    selectShipping,
    clearCart,
    actionInProgress,
  } = useCart();

  const navigate = useNavigate();

  // Form State
  const [billing, setBilling] = useState<CheckoutAddress & { email: string }>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address_1: '',
    address_2: '',
    city: '',
    state: 'DL',
    postcode: '',
    country: 'IN',
  });

  const [shipToDifferent, setShipToDifferent] = useState(false);

  const [shipping, setShipping] = useState<CheckoutAddress>({
    first_name: '',
    last_name: '',
    phone: '',
    address_1: '',
    address_2: '',
    city: '',
    state: 'DL',
    postcode: '',
    country: 'IN',
  });

  const [paymentMethod, setPaymentMethod] = useState<'phonepe' | 'cod'>('phonepe');
  const [customerNote, setCustomerNote] = useState('');
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill from existing cart addresses if available
  useEffect(() => {
    if (cart?.billing_address && cart.billing_address.first_name) {
      setBilling((prev) => ({
        ...prev,
        first_name: cart.billing_address?.first_name || prev.first_name,
        last_name: cart.billing_address?.last_name || prev.last_name,
        email: cart.billing_address?.email || prev.email,
        phone: cart.billing_address?.phone || prev.phone,
        address_1: cart.billing_address?.address_1 || prev.address_1,
        address_2: cart.billing_address?.address_2 || prev.address_2,
        city: cart.billing_address?.city || prev.city,
        state: cart.billing_address?.state || prev.state || 'DL',
        postcode: cart.billing_address?.postcode || prev.postcode,
      }));
    }
  }, [cart]);

  // Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Billing validation
    if (!billing.first_name.trim()) errors.first_name = 'First name is required';
    if (!billing.last_name.trim()) errors.last_name = 'Last name is required';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!billing.email.trim()) {
      errors.email = 'Email address is required for order confirmation';
    } else if (!emailRegex.test(billing.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = billing.phone.replace(/\D/g, '');
    if (!cleanPhone) {
      errors.phone = '10-digit mobile number is required';
    } else if (!phoneRegex.test(cleanPhone)) {
      errors.phone = 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)';
    }

    if (!billing.address_1.trim()) errors.address_1 = 'Street address is required';
    if (!billing.city.trim()) errors.city = 'City is required';
    if (!billing.state) errors.state = 'Please select a state';

    const pinRegex = /^\d{6}$/;
    if (!billing.postcode.trim()) {
      errors.postcode = '6-digit PIN code is required';
    } else if (!pinRegex.test(billing.postcode.trim())) {
      errors.postcode = 'Enter a valid 6-digit Indian postal code';
    }

    // Shipping validation if different
    if (shipToDifferent) {
      if (!shipping.first_name.trim()) errors.shipping_first_name = 'Shipping first name is required';
      if (!shipping.last_name.trim()) errors.shipping_last_name = 'Shipping last name is required';
      if (!shipping.address_1.trim()) errors.shipping_address_1 = 'Shipping street address is required';
      if (!shipping.city.trim()) errors.shipping_city = 'Shipping city is required';
      if (!shipping.state) errors.shipping_state = 'Shipping state is required';
      if (!shipping.postcode.trim() || !pinRegex.test(shipping.postcode.trim())) {
        errors.shipping_postcode = 'Valid 6-digit PIN code required';
      }
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setServerFieldErrors({});

    if (items.length === 0) {
      setServerError('Your cart is empty. Please add products before placing an order.');
      return;
    }

    if (!validateForm()) {
      const firstErrKey = Object.keys(clientErrors)[0];
      const el = document.getElementById(firstErrKey);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    try {
      setIsSubmitting(true);

      const effectiveShipping: CheckoutAddress = shipToDifferent
        ? {
            ...shipping,
            country: 'IN',
            phone: shipping.phone || billing.phone,
          }
        : {
            first_name: billing.first_name,
            last_name: billing.last_name,
            company: billing.company,
            address_1: billing.address_1,
            address_2: billing.address_2,
            city: billing.city,
            state: billing.state,
            postcode: billing.postcode,
            country: 'IN',
            phone: billing.phone,
          };

      const selectedGatewayId =
        paymentMethod === 'cod' ? COD_PAYMENT_METHOD_ID : PAYMENT_METHOD_ID;

      const payload = {
        billing_address: {
          ...billing,
          country: 'IN',
        },
        shipping_address: effectiveShipping,
        customer_note: customerNote.trim() || undefined,
        payment_method: selectedGatewayId,
        payment_data: [],
      };

      const response = await placeOrder(payload);

      // Save order details to sessionStorage for order-complete verification
      try {
        sessionStorage.setItem('novatic_last_order_id', String(response.order_id));
        sessionStorage.setItem('novatic_last_order_key', response.order_key);
        sessionStorage.setItem('novatic_last_billing_email', billing.email.trim());
        sessionStorage.setItem('novatic_last_payment_method', selectedGatewayId);
      } catch (err) {
        console.warn('SessionStorage write error:', err);
      }

      const { payment_result } = response;

      if (selectedGatewayId === COD_PAYMENT_METHOD_ID) {
        if (payment_result?.payment_status === 'failure') {
          const detailsMsg = payment_result.payment_details
            ?.map((d) => `${d.key}: ${d.value}`)
            .join(', ');
          setServerError(
            detailsMsg || 'Cash on Delivery order could not be placed. Please retry or choose PhonePe.'
          );
          setIsSubmitting(false);
          return;
        }

        await clearCart().catch(() => {});
        const params = new URLSearchParams({
          order_id: String(response.order_id),
          key: response.order_key,
          billing_email: billing.email.trim(),
          payment_method: COD_PAYMENT_METHOD_ID,
        });
        navigate(`/order-complete?${params.toString()}`);
        return;
      }

      if (payment_result.payment_status === 'success' && payment_result.redirect_url) {
        // Redirect to PhonePe hosted checkout
        window.location.href = payment_result.redirect_url;
      } else if (payment_result.payment_status === 'failure') {
        const detailsMsg = payment_result.payment_details
          ?.map((d) => `${d.key}: ${d.value}`)
          .join(', ');
        setServerError(
          detailsMsg || 'Payment initiation was declined by the gateway. Please retry or verify details.'
        );
        setIsSubmitting(false);
      } else if (payment_result.redirect_url) {
        window.location.href = payment_result.redirect_url;
      } else if (payment_result.payment_status === 'success') {
        const params = new URLSearchParams({
          order_id: String(response.order_id),
          key: response.order_key,
          billing_email: billing.email.trim(),
          payment_method: selectedGatewayId,
        });
        navigate(`/order-complete?${params.toString()}`);
      } else {
        setServerError('Payment could not be started. Please try again.');
        setIsSubmitting(false);
      }
    } catch (err: unknown) {
      console.warn('Checkout error:', err);
      const customErr = err as Error & { details?: CheckoutErrorDetails };
      if (customErr.details) {
        setServerError(customErr.details.message);
        if (customErr.details.params) {
          setServerFieldErrors(customErr.details.params);
        }
      } else {
        setServerError(
          err instanceof Error
            ? err.message
            : 'Could not connect to payment gateway. Please check your network and retry.'
        );
      }
      setIsSubmitting(false);
    }
  };

  // If cart is completely empty and not loading
  if (!cartLoading && items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHelmet title="Checkout - Cart is Empty" noindex nofollow />
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FAF0E6] text-[#C85A17] flex items-center justify-center">
          <Truck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#2D2A26] font-serif">Your Cart is Empty</h2>
        <p className="text-sm text-[#78716C]">
          Add storage furniture items to your cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2D2A26] text-white font-bold text-sm hover:bg-[#C85A17] transition-colors"
        >
          <span>Explore Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // Shipping package & rates
  const shippingPkg = cart?.shipping_rates?.[0];
  const shippingRates = shippingPkg?.shipping_rates || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHelmet
        title="Secure Checkout - Novatic Furniture"
        description="Complete your order securely with PhonePe UPI, Cards, and NetBanking. Free delivery across India."
        noindex
        nofollow
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#78716C]">
        <Link to="/" className="hover:text-[#2D2A26] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/cart" className="hover:text-[#2D2A26] transition-colors">
          Cart
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2D2A26]">Secure Checkout</span>
      </nav>

      {/* Page Title & Official Brand Trust */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E7E2D8] gap-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="shrink-0" aria-label="Novatic Furniture">
            <img
              src="/assets/aistudio/novatic-brand-logo.png"
              alt="Novatic Furniture - Organised Home is Sweet Home"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#22201D] font-serif">
              Secure Direct Checkout
            </h1>
            <p className="text-xs text-[#78716C]">
              Official Store &bull; PhonePe UPI, Cards &amp; Cash on Delivery &bull; Pan-India Delivery
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A] bg-[#DCFCE7] px-3.5 py-1.5 rounded-full w-fit">
          <Lock className="w-3.5 h-3.5" />
          <span>256-Bit SSL Encrypted</span>
        </div>
      </div>

      {/* Error Banner */}
      {serverError && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#991B1B]">
          <AlertCircle className="w-5 h-5 text-[#DC2626] flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Checkout Notice</p>
            <p>{serverError}</p>
          </div>
        </div>
      )}

      {/* Checkout Split: Form Left, Summary Right */}
      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Customer Details & Addresses */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Customer & Billing Address */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECE7DE] shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0EDE6]">
              <h2 className="text-base sm:text-lg font-bold text-[#2D2A26]">
                Billing &amp; Contact Information
              </h2>
              <span className="text-[11px] font-medium text-[#78716C]">
                Country: <strong>India</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="first_name" className="block text-xs font-bold text-[#44403C] mb-1">
                  First Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="first_name"
                  type="text"
                  required
                  value={billing.first_name}
                  onChange={(e) => setBilling({ ...billing, first_name: e.target.value })}
                  placeholder="e.g. Rahul"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.first_name || serverFieldErrors.billing_first_name
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.first_name || serverFieldErrors.billing_first_name) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.first_name || serverFieldErrors.billing_first_name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="last_name" className="block text-xs font-bold text-[#44403C] mb-1">
                  Last Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="last_name"
                  type="text"
                  required
                  value={billing.last_name}
                  onChange={(e) => setBilling({ ...billing, last_name: e.target.value })}
                  placeholder="e.g. Sharma"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.last_name || serverFieldErrors.billing_last_name
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.last_name || serverFieldErrors.billing_last_name) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.last_name || serverFieldErrors.billing_last_name}
                  </p>
                )}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-[#44403C] mb-1">
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={billing.email}
                  onChange={(e) => setBilling({ ...billing, email: e.target.value })}
                  placeholder="rahul@example.com"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.email || serverFieldErrors.billing_email
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.email || serverFieldErrors.billing_email) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.email || serverFieldErrors.billing_email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-bold text-[#44403C] mb-1">
                  Mobile Number (10 digits) <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#78716C]">
                    +91
                  </span>
                  <input
                    id="phone"
                    type="tel"
                    required
                    maxLength={10}
                    value={billing.phone}
                    onChange={(e) => setBilling({ ...billing, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className={`w-full pl-11 pr-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                      clientErrors.phone || serverFieldErrors.billing_phone
                        ? 'border-[#DC2626] bg-[#FEF2F2]'
                        : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                    }`}
                  />
                </div>
                {(clientErrors.phone || serverFieldErrors.billing_phone) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.phone || serverFieldErrors.billing_phone}
                  </p>
                )}
              </div>
            </div>

            {/* Address Line 1 & Line 2 */}
            <div className="space-y-4">
              <div>
                <label htmlFor="address_1" className="block text-xs font-bold text-[#44403C] mb-1">
                  Flat, House No., Building, Street <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="address_1"
                  type="text"
                  required
                  value={billing.address_1}
                  onChange={(e) => setBilling({ ...billing, address_1: e.target.value })}
                  placeholder="e.g. Flat 302, Green Valley Apartments, 5th Cross Road"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.address_1 || serverFieldErrors.billing_address_1
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.address_1 || serverFieldErrors.billing_address_1) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.address_1 || serverFieldErrors.billing_address_1}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="address_2" className="block text-xs font-bold text-[#44403C] mb-1">
                  Landmark, Area, Sector (Optional)
                </label>
                <input
                  id="address_2"
                  type="text"
                  value={billing.address_2 || ''}
                  onChange={(e) => setBilling({ ...billing, address_2: e.target.value })}
                  placeholder="e.g. Near Community Park"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17] text-sm transition-all focus:outline-none"
                />
              </div>
            </div>

            {/* City, State, PIN code */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="city" className="block text-xs font-bold text-[#44403C] mb-1">
                  City <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  value={billing.city}
                  onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                  placeholder="e.g. New Delhi"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.city || serverFieldErrors.billing_city
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.city || serverFieldErrors.billing_city) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.city || serverFieldErrors.billing_city}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="state" className="block text-xs font-bold text-[#44403C] mb-1">
                  State <span className="text-[#DC2626]">*</span>
                </label>
                <select
                  id="state"
                  required
                  value={billing.state}
                  onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17] text-sm font-medium transition-all focus:outline-none cursor-pointer"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="postcode" className="block text-xs font-bold text-[#44403C] mb-1">
                  PIN Code (6 digits) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="postcode"
                  type="text"
                  required
                  maxLength={6}
                  value={billing.postcode}
                  onChange={(e) => setBilling({ ...billing, postcode: e.target.value.replace(/\D/g, '') })}
                  placeholder="110001"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#C85A17]/20 ${
                    clientErrors.postcode || serverFieldErrors.billing_postcode
                      ? 'border-[#DC2626] bg-[#FEF2F2]'
                      : 'border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17]'
                  }`}
                />
                {(clientErrors.postcode || serverFieldErrors.billing_postcode) && (
                  <p className="text-[11px] text-[#DC2626] mt-1">
                    {clientErrors.postcode || serverFieldErrors.billing_postcode}
                  </p>
                )}
              </div>
            </div>

            {/* Toggle: Different Shipping Address */}
            <div className="pt-2">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-[#2D2A26] select-none">
                <input
                  type="checkbox"
                  checked={shipToDifferent}
                  onChange={(e) => setShipToDifferent(e.target.checked)}
                  className="w-4 h-4 rounded text-[#C85A17] focus:ring-[#C85A17] accent-[#C85A17]"
                />
                <span>Ship to a different address?</span>
              </label>
            </div>

            {/* Different Shipping Fields if toggled */}
            {shipToDifferent && (
              <div className="pt-4 border-t border-[#F0EDE6] space-y-4 animate-in fade-in duration-150">
                <h3 className="text-sm font-bold text-[#2D2A26]">Shipping Address Details</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#44403C] mb-1">Recipient First Name</label>
                    <input
                      type="text"
                      required={shipToDifferent}
                      value={shipping.first_name}
                      onChange={(e) => setShipping({ ...shipping, first_name: e.target.value })}
                      placeholder="First name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#44403C] mb-1">Recipient Last Name</label>
                    <input
                      type="text"
                      required={shipToDifferent}
                      value={shipping.last_name}
                      onChange={(e) => setShipping({ ...shipping, last_name: e.target.value })}
                      placeholder="Last name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#44403C] mb-1">Shipping Address</label>
                  <input
                    type="text"
                    required={shipToDifferent}
                    value={shipping.address_1}
                    onChange={(e) => setShipping({ ...shipping, address_1: e.target.value })}
                    placeholder="House, street, apartment"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#44403C] mb-1">City</label>
                    <input
                      type="text"
                      required={shipToDifferent}
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#44403C] mb-1">State</label>
                    <select
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.code}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#44403C] mb-1">PIN Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      required={shipToDifferent}
                      value={shipping.postcode}
                      onChange={(e) => setShipping({ ...shipping, postcode: e.target.value.replace(/\D/g, '') })}
                      placeholder="6 digits"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Order Notes */}
            <div className="pt-2">
              <label htmlFor="customer_note" className="block text-xs font-bold text-[#44403C] mb-1">
                Order Notes (Optional)
              </label>
              <textarea
                id="customer_note"
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Special delivery instructions, gate code, or preferred delivery timing..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] focus:bg-white focus:border-[#C85A17] text-xs sm:text-sm transition-all focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#ECE7DE] shadow-xs space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-[#2D2A26] pb-3 border-b border-[#F0EDE6]">
              Payment Method
            </h2>

            <div className="space-y-3" role="radiogroup" aria-label="Select payment method">
              {/* Option 1: PhonePe */}
              <label
                htmlFor="payment-phonepe"
                className={`p-4 rounded-2xl border-2 flex items-start justify-between gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'phonepe'
                    ? 'border-[#C85A17] bg-[#FAF0E6]/50'
                    : 'border-[#E7E2D8] bg-[#FAF9F6] hover:border-[#DACFC0]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    id="payment-phonepe"
                    value="phonepe"
                    checked={paymentMethod === 'phonepe'}
                    onChange={() => setPaymentMethod('phonepe')}
                    className="mt-1 w-4 h-4 text-[#C85A17] accent-[#C85A17] cursor-pointer"
                  />
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#2D2A26] flex flex-wrap items-center gap-2">
                      <span>PhonePe (UPI, Cards, NetBanking)</span>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#6739B7] text-white">
                        Instant &amp; Safe
                      </span>
                    </div>
                    <p className="text-xs text-[#615B53] leading-relaxed">
                      Pay securely using Google Pay, PhonePe, Paytm, BHIM UPI, Credit/Debit Cards (Visa, Mastercard, RuPay), or NetBanking.
                    </p>
                  </div>
                </div>

                <ShieldCheck
                  className={`w-5 h-5 flex-shrink-0 ${
                    paymentMethod === 'phonepe' ? 'text-[#C85A17]' : 'text-[#8C827A]'
                  }`}
                />
              </label>

              {/* Option 2: Cash on Delivery */}
              <label
                htmlFor="payment-cod"
                className={`p-4 rounded-2xl border-2 flex items-start justify-between gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-[#C85A17] bg-[#FAF0E6]/50'
                    : 'border-[#E7E2D8] bg-[#FAF9F6] hover:border-[#DACFC0]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    id="payment-cod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 w-4 h-4 text-[#C85A17] accent-[#C85A17] cursor-pointer"
                  />
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#2D2A26] flex flex-wrap items-center gap-2">
                      <span>Cash on Delivery (COD)</span>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#16A34A] text-white">
                        Pay at Doorstep
                      </span>
                    </div>
                    <p className="text-xs text-[#615B53] leading-relaxed">
                      Pay via cash or UPI QR directly to the delivery partner when your order is delivered to your address.
                    </p>
                  </div>
                </div>

                <Banknote
                  className={`w-5 h-5 flex-shrink-0 ${
                    paymentMethod === 'cod' ? 'text-[#16A34A]' : 'text-[#8C827A]'
                  }`}
                />
              </label>
            </div>

            <p className="text-[11px] text-[#78716C] leading-relaxed">
              {paymentMethod === 'cod'
                ? 'No advance payment required. Our team may confirm your delivery address via phone/WhatsApp before dispatch.'
                : 'After clicking "Place Order", you will be securely redirected to PhonePe\u2019s hosted payment page to complete your transaction.'}
            </p>
          </div>

        </div>

        {/* Right Column: Order Summary & Place Order */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-[#ECE7DE] shadow-sm space-y-5 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECE7DE]">
              <h2 className="text-base font-bold text-[#2D2A26]">Order Summary</h2>
              <span className="text-xs text-[#78716C]">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Items List */}
            <div className="divide-y divide-[#F5F2EB] max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex items-center gap-3">
                  <img
                    src={item.images?.[0]?.src || '/assets/aistudio/novatic-emblem.png'}
                    alt={decodeHtml(item.name)}
                    className="w-12 h-12 object-contain rounded-xl bg-[#FAF9F6] border border-[#ECE7DE] p-1 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#2D2A26] truncate">
                      {decodeHtml(item.name)}
                    </p>
                    <p className="text-[11px] text-[#78716C]">
                      Qty: {item.quantity}
                      {item.variation?.[0] && ` · ${decodeHtml(item.variation[0].value)}`}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-extrabold text-[#242424] tabular-nums">
                      {formatPrice(
                        item.totals?.line_total || item.prices?.price,
                        item.prices?.currency_minor_unit ?? currencyMinorUnit,
                        item.prices?.currency_symbol ?? currencySymbol
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping Rates Options */}
            {shippingRates.length > 0 && (
              <div className="pt-2 border-t border-[#F5F2EB] space-y-2">
                <p className="text-xs font-bold text-[#44403C]">Delivery Option</p>
                <div className="space-y-1.5">
                  {shippingRates.map((rate) => (
                    <label
                      key={rate.rate_id}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        rate.selected
                          ? 'border-[#C85A17] bg-[#FAF0E6]/50 font-bold text-[#A3430A]'
                          : 'border-[#E7E2D8] bg-[#FAF9F6] text-[#44403C]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shipping_rate"
                          checked={rate.selected}
                          onChange={() => {
                            if (shippingPkg) {
                              selectShipping(shippingPkg.package_id, rate.rate_id);
                            }
                          }}
                          disabled={actionInProgress}
                          className="accent-[#C85A17]"
                        />
                        <span>{rate.name}</span>
                      </div>
                      <span className="tabular-nums">
                        {Number(rate.price) === 0 ? 'FREE' : formatPrice(rate.price, rate.currency_minor_unit, rate.currency_symbol)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Cost Breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-[#ECE7DE] text-xs sm:text-sm">
              <div className="flex justify-between text-[#78716C]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#2D2A26] tabular-nums">
                  {formatPrice(cart?.totals?.total_items || subtotalMinor, currencyMinorUnit, currencySymbol)}
                </span>
              </div>

              <div className="flex justify-between text-[#78716C]">
                <span>Doorstep Delivery Across India</span>
                <span className="font-bold text-[#16A34A]">
                  {Number(cart?.totals?.total_shipping || 0) === 0 ? 'FREE' : formatPrice(cart?.totals?.total_shipping, currencyMinorUnit, currencySymbol)}
                </span>
              </div>

              {Number(cart?.totals?.total_tax || 0) > 0 && (
                <div className="flex justify-between text-[#78716C]">
                  <span>GST Taxes</span>
                  <span className="tabular-nums">
                    {formatPrice(cart?.totals?.total_tax, currencyMinorUnit, currencySymbol)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-base sm:text-lg font-black text-[#242424] pt-3 border-t border-[#ECE7DE]">
                <span>Total Amount</span>
                <span className="tabular-nums">
                  {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}
                </span>
              </div>
            </div>

            {/* Place Order CTA Button */}
            <button
              type="submit"
              disabled={isSubmitting || actionInProgress || items.length === 0}
              className="w-full py-4 px-6 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] active:scale-[0.98] text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#C85A17]/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : (
                <>
                  {paymentMethod === 'cod' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Place COD Order &bull; {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay with PhonePe &bull; {formatPrice(subtotalMinor, currencyMinorUnit, currencySymbol)}</span>
                    </>
                  )}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Trust reassurance icons */}
            <div className="space-y-2 pt-2 text-[11px] text-[#78716C]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#16A34A] flex-shrink-0" />
                <span>100% Genuine Storage Furniture Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#2563EB] flex-shrink-0" />
                <span>7-Day Replacement for Transit Damages</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C85A17] flex-shrink-0" />
                <span>Tracked Dispatch within 24-48 Hours</span>
              </div>
            </div>

          </div>
        </div>

      </form>
    </div>
  );
};
