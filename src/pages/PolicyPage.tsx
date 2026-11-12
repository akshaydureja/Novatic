import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  FileText,
  Mail,
  BookOpen,
  Info,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Phone,
} from 'lucide-react';
import { SeoHelmet } from '../components/SeoHelmet';

export type PolicyTab =
  | 'shipping'
  | 'refunds'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'about'
  | 'blog'
  | 'faqs';

interface PolicyPageProps {
  defaultTab?: PolicyTab;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({ defaultTab = 'shipping' }) => {
  const [activeTab, setActiveTab] = useState<PolicyTab>(defaultTab);
  const location = useLocation();

  // Sync tab if URL changes (e.g. /shipping-policy, /privacy-policy, etc.)
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('shipping')) setActiveTab('shipping');
    else if (path.includes('refund') || path.includes('return')) setActiveTab('refunds');
    else if (path.includes('privacy')) setActiveTab('privacy');
    else if (path.includes('terms')) setActiveTab('terms');
    else if (path.includes('contact')) setActiveTab('contact');
    else if (path.includes('about')) setActiveTab('about');
    else if (path.includes('blog')) setActiveTab('blog');
    else if (path.includes('faq')) setActiveTab('faqs');
    else if (defaultTab) setActiveTab(defaultTab);
  }, [location.pathname, defaultTab]);

  const tabs: Array<{ id: PolicyTab; label: string; icon: React.ReactNode; externalUrl?: string }> = [
    { id: 'shipping', label: 'Shipping & Delivery', icon: <Truck className="w-4 h-4" /> },
    { id: 'refunds', label: '7-Day Return & Refund', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'privacy', label: 'Privacy Policy', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'terms', label: 'Terms & Conditions', icon: <FileText className="w-4 h-4" /> },
    { id: 'contact', label: 'Contact Us', icon: <Mail className="w-4 h-4" /> },
    { id: 'about', label: 'About Novatic', icon: <Info className="w-4 h-4" /> },
    { id: 'blog', label: 'Storage Blog', icon: <BookOpen className="w-4 h-4" />, externalUrl: 'https://novaticfurniture.com/blog/' },
    { id: 'faqs', label: 'Help & FAQs', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const getTabTitle = () => {
    switch (activeTab) {
      case 'shipping':
        return 'Shipping & Delivery Policy';
      case 'refunds':
        return '7-Day Return, Replacement & Refund Policy';
      case 'privacy':
        return 'Privacy & Data Protection Policy';
      case 'terms':
        return 'Terms & Conditions of Sale';
      case 'contact':
        return 'Contact Us & Customer Support Helpdesk';
      case 'about':
        return 'About Novatic Furniture';
      case 'blog':
        return 'Novatic Home & Storage Blog';
      case 'faqs':
        return 'Frequently Asked Questions & Assembly Guides';
      default:
        return 'Customer Policies & Information';
    }
  };

  const getCanonicalPath = () => {
    switch (activeTab) {
      case 'shipping':
        return '/shipping-policy';
      case 'refunds':
        return '/refund-return-policy';
      case 'privacy':
        return '/privacy-policy';
      case 'terms':
        return '/terms-and-conditions';
      case 'contact':
        return '/contact';
      case 'about':
        return '/about-us';
      case 'blog':
        return '/blog';
      case 'faqs':
        return '/faqs';
      default:
        return '/policies';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHelmet
        title={`${getTabTitle()} – Novatic Furniture India`}
        description={`Read the official ${getTabTitle().toLowerCase()} for Novatic Furniture. Trusted storage furniture, fast pan-India shipping, secure payments and hassle-free returns.`}
        canonicalPath={getCanonicalPath()}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Policies & Info', url: '/policies' },
          { name: getTabTitle(), url: getCanonicalPath() },
        ]}
      />

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-[#78716C] flex-wrap">
        <Link to="/" className="hover:text-[#2D2A26] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#2D2A26] transition-colors">
          Shop
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#2D2A26]">{getTabTitle()}</span>
      </nav>

      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#2D2A26] via-[#24211D] to-[#1C1A17] text-white p-6 sm:p-10 border border-[#3E3832] shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#DE6B35]/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E68A5C] uppercase tracking-wider">
              <span>Customer Confidence &amp; Brand Standards</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-serif tracking-tight text-white">
              {getTabTitle()}
            </h1>
            <p className="text-xs sm:text-sm text-[#D6D0C7] leading-relaxed">
              We engineer heavy-duty storage organizers built for modern Indian apartments. Here are our official policies regarding free pan-India delivery, 7-day returns, warranty coverage, and customer privacy.
            </p>
          </div>

          {/* Quick links to policy documents */}
          <div className="shrink-0 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
            <p className="text-[11px] font-bold text-[#E68A5C] uppercase tracking-wider">
              Official Store Policies
            </p>
            <p className="text-xs text-white">Verified terms &amp; direct support</p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <a
                href="https://novaticfurniture.com/terms-conditions/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#2D2A26] text-xs font-bold hover:bg-[#F5F2EB] transition-colors"
              >
                <span>Terms &amp; Conditions</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C85A17]" />
              </a>
              <a
                href="https://novaticfurniture.com/contact-novatic-furniture/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DE6B35] hover:bg-[#C85A17] text-white text-xs font-bold transition-all"
              >
                <span>Contact Desk</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Policy Tabs Sidebar + Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E7E2D8] p-3 shadow-xs space-y-1">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#78716C]">
            Policies &amp; Resources
          </p>

          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.externalUrl && tab.id === 'blog') {
                    window.open(tab.externalUrl, '_blank', 'noopener,noreferrer');
                  }
                  setActiveTab(tab.id);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#FAF0E6] text-[#C85A17] font-bold shadow-xs'
                    : 'text-[#44403C] hover:bg-[#FAF9F6] hover:text-[#2D2A26]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-[#C85A17]' : 'text-[#8C827A]'}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </div>
                {tab.externalUrl ? (
                  <ExternalLink className="w-3.5 h-3.5 text-[#A8A29E]" />
                ) : (
                  <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-[#C85A17]' : 'text-[#D6D0C7]'}`} />
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-2 border-t border-[#F0ECE1] px-3 pb-2 space-y-2">
            <p className="text-[11px] font-bold text-[#8C827A] uppercase tracking-wider">
              Need Direct Assistance?
            </p>
            <p className="text-xs text-[#57534E]">
              Our customer happiness desk is active 6 days a week.
            </p>
            <a
              href="mailto:support@novaticfurniture.com"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85A17] hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>support@novaticfurniture.com</span>
            </a>
          </div>
        </aside>

        {/* Content Panel */}
        <main className="lg:col-span-8 bg-white rounded-3xl border border-[#E7E2D8] p-6 sm:p-10 shadow-xs space-y-8">
          
          {/* TAB 1: SHIPPING & DELIVERY */}
          {activeTab === 'shipping' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <Truck className="w-5 h-5" />
                  <span>Free Pan-India Delivery Policy</span>
                </div>
                <span className="text-xs text-[#8C827A]">Last Updated: November 2026</span>
              </div>

              <div className="prose prose-sm text-[#44403C] space-y-4 leading-relaxed">
                <p>
                  At <strong>Novatic Furniture</strong>, we believe high-utility home organization should be accessible to every Indian household. That is why we provide <strong>100% Free Doorstep Delivery</strong> across 19,000+ pin codes in India with no hidden handling or shipping surcharges.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">1. Dispatch &amp; Delivery Timelines</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#57534E]">
                  <li><strong>Order Processing:</strong> All orders are verified and dispatched within <strong>24 to 48 business hours</strong> from our central manufacturing &amp; warehousing hubs.</li>
                  <li><strong>Transit Time (Metro Cities):</strong> 2 to 4 business days (Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad).</li>
                  <li><strong>Transit Time (Rest of India):</strong> 4 to 7 business days for Tier-2, Tier-3, and remote pin codes.</li>
                </ul>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">2. Trusted Courier Partners</h3>
                <p>
                  We partner exclusively with India&apos;s leading logistics networks—including <strong>Blue Dart, Delhivery, DTDC, Xpressbees, and Shadowfax</strong>—to guarantee safe transit of heavy metal tubular furniture and prevent transit denting or scratching.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">3. Real-Time Tracking &amp; Notifications</h3>
                <p>
                  As soon as your package is dispatched, an automated tracking ID and live tracking link will be sent to your registered mobile number via WhatsApp/SMS and email. You can follow your consignment until it safely arrives at your doorstep.
                </p>

                <div className="bg-[#FAF9F6] p-4 rounded-2xl border border-[#ECE7DE] flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#57534E] space-y-1">
                    <p className="font-bold text-[#2D2A26]">Packaging Guarantee</p>
                    <p>Each unit is packed with multi-layer bubble wrap, edge corner guards, and heavy-gauge corrugated cartons to withstand monsoon humidity and long highway transit.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] flex items-center justify-between">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Start Shopping Organizers</span>
                </Link>
                <a
                  href="https://novaticfurniture.com/shipping-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Official Shipping Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 2: REFUND & RETURN */}
          {activeTab === 'refunds' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <RotateCcw className="w-5 h-5" />
                  <span>7-Day Return, Replacement &amp; Refund Guarantee</span>
                </div>
                <span className="text-xs text-[#8C827A]">Hassle-Free Policy</span>
              </div>

              <div className="prose prose-sm text-[#44403C] space-y-4 leading-relaxed">
                <p>
                  Customer peace of mind is our highest priority. If your order arrives damaged, defective, incomplete, or significantly different from the product description, you are covered by our <strong>7-Day Replacement or Full Refund Guarantee</strong>.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">1. Eligibility Criteria for Returns</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#57534E]">
                  <li>Transit damage, bent pipes, or scratched powder-coating reported within 7 days of delivery.</li>
                  <li>Missing components (casters, nuts, bolts, hooks, shelves) — we dispatch replacement hardware via express air courier within 24 hours.</li>
                  <li>Defective welding or manufacturing issues preventing safe assembly.</li>
                </ul>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">2. Easy 2-Step Return Process</h3>
                <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-[#57534E]">
                  <li>
                    <strong>Share Photos/Video:</strong> Send an unboxing video or 2-3 clear photos showing the defect to <strong>support@novaticfurniture.com</strong> along with your Order ID.
                  </li>
                  <li>
                    <strong>Free Doorstep Pickup:</strong> Once verified by our support team, our courier partner will schedule a free pickup from your address. You don&apos;t have to pay anything for the return shipping.
                  </li>
                </ol>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">3. Refund Processing Time</h3>
                <p>
                  Upon pickup or warehouse verification, your refund will be credited back to your original payment method (PhonePe, Google Pay, UPI, NetBanking, or Credit/Debit Card) within <strong>2 to 4 business days</strong>.
                </p>

                <div className="bg-[#FEF2F2] p-4 rounded-2xl border border-[#FECACA] flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#991B1B] space-y-1">
                    <p className="font-bold">Recommendation</p>
                    <p>We always recommend taking a quick 30-second mobile unboxing video when opening your package. This guarantees 100% immediate approval for transit claims.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] flex items-center justify-between">
                <a
                  href="mailto:support@novaticfurniture.com?subject=Return%20Request%20-%20Order%20ID"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C85A17] hover:bg-[#B34B0F] text-white text-xs font-bold transition-all"
                >
                  <Mail className="w-4 h-4" />
                  <span>Request Return via Email</span>
                </a>
                <a
                  href="https://novaticfurniture.com/refund-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Official Refund Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 3: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Privacy Policy &amp; Data Protection</span>
                </div>
                <span className="text-xs text-[#8C827A]">Compliant with IT Act (India)</span>
              </div>

              <div className="prose prose-sm text-[#44403C] space-y-4 leading-relaxed">
                <p>
                  Novatic Furniture is committed to protecting the privacy and personal data of our visitors and shoppers on both <strong>shop.novaticfurniture.com</strong> and <strong>novaticfurniture.com</strong>.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">1. Information We Collect</h3>
                <p>
                  When you make a purchase, we collect necessary shipping and contact details (Name, Delivery Address, Pincode, Mobile Number, and Email). We use this information solely to process your order, communicate dispatch updates, and arrange courier delivery.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">2. Payment Security</h3>
                <p>
                  <strong>We do NOT store your bank details, credit card numbers, CVVs, or UPI PINs.</strong> All payments are processed through secure, RBI-licensed payment aggregators (PhonePe Payment Gateway) encrypted via 256-bit bank-grade SSL.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">3. Zero Spam &amp; No Third-Party Data Selling</h3>
                <p>
                  We will never sell, rent, or trade your personal information to third-party telemarketers or advertisers. Your phone number is only used for automated delivery SMS notifications from our courier partners.
                </p>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] flex items-center justify-between">
                <a
                  href="mailto:support@novaticfurniture.com"
                  className="text-xs font-bold text-[#57534E] hover:underline"
                >
                  Privacy Officer: support@novaticfurniture.com
                </a>
                <a
                  href="https://novaticfurniture.com/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Official Privacy Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 4: TERMS & CONDITIONS */}
          {activeTab === 'terms' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <FileText className="w-5 h-5" />
                  <span>Terms &amp; Conditions of Sale</span>
                </div>
                <span className="text-xs text-[#8C827A]">Governed by Indian Law</span>
              </div>

              <div className="prose prose-sm text-[#44403C] space-y-4 leading-relaxed">
                <p>
                  By accessing, browsing, or purchasing from <strong>Novatic Furniture</strong> (shop.novaticfurniture.com / novaticfurniture.com), you agree to be bound by the terms outlined below.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">1. Product Descriptions &amp; Accuracy</h3>
                <p>
                  We take utmost care in stating accurate dimensions, weight ratings, material grades (carbon steel / square iron pipes), and color depictions. Due to different monitor color gamuts and photography studio lighting, slight visual variations may occur.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">2. Warranty Coverage</h3>
                <p>
                  Our metal multipurpose racks and stands carry a <strong>structural manufacturing warranty</strong> covering weld joint integrity and rust-proof electro-coating under normal indoor/covered balcony residential usage.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">3. Jurisdiction</h3>
                <p>
                  Any dispute or claim arising out of sales or use of this website will be subject to the exclusive jurisdiction of the competent courts in India.
                </p>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] flex items-center justify-between">
                <Link to="/shop" className="text-xs font-bold text-[#2D2A26] hover:text-[#C85A17]">
                  &larr; Return to Shopping Catalog
                </Link>
                <a
                  href="https://novaticfurniture.com/terms-conditions/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Official Terms Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 5: CONTACT US */}
          {activeTab === 'contact' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <Mail className="w-5 h-5" />
                  <span>Contact Us &amp; Customer Support Helpdesk</span>
                </div>
                <span className="text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full">
                  Average Response: &lt; 12 Hours
                </span>
              </div>

              {/* Direct Link Banner to Official Contact Desk */}
              <div className="bg-gradient-to-r from-[#FAF0E6] via-[#FFF8F0] to-[#FAF9F6] p-5 sm:p-6 rounded-2xl border border-[#E7D6C3] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#DE6B35] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      Official Desk
                    </span>
                    <h3 className="text-sm font-bold text-[#2D2A26]">Novatic Customer Support &amp; Enquiries</h3>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    You can contact our team directly via phone, email, or visit our official web desk to submit inquiry tickets, track orders, or request custom bulk quotes.
                  </p>
                </div>
                <a
                  href="https://novaticfurniture.com/contact-novatic-furniture/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2D2A26] hover:bg-[#DE6B35] text-white text-xs font-bold transition-all shadow-sm group"
                >
                  <span>Go to Official Contact Page</span>
                  <ExternalLink className="w-4 h-4 text-[#DE6B35] group-hover:text-white transition-colors" />
                </a>
              </div>

              {/* 4 Cards Grid with Real Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* WhatsApp & Bulk Order Support */}
                <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#ECE7DE] space-y-2">
                  <div className="flex items-center gap-2 text-[#16A34A]">
                    <div className="w-5 h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.821 11.821 0 00-3.48-8.414z" />
                      </svg>
                    </div>
                    <h4 className="text-sm font-bold text-[#2D2A26]">WhatsApp &amp; Bulk Orders</h4>
                  </div>
                  <p className="text-xs text-[#78716C]">Direct WhatsApp for customer support or wholesale bulk quotations:</p>
                  <a
                    href="https://wa.me/918076008913?text=Hi%20Novatic%20team%2C%20I%20have%20an%20inquiry%20regarding%20support%20or%20bulk%20orders."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#16A34A] hover:underline block pt-1"
                  >
                    +91 80760 08913 (WhatsApp Chat)
                  </a>
                  <p className="text-[11px] text-[#8C827A]">Available Mon – Sat, 9:30 AM to 6:30 PM IST</p>
                </div>

                {/* Email Support */}
                <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#ECE7DE] space-y-2">
                  <div className="flex items-center gap-2 text-[#C85A17]">
                    <Mail className="w-5 h-5" />
                    <h4 className="text-sm font-bold text-[#2D2A26]">Customer Support Email</h4>
                  </div>
                  <p className="text-xs text-[#78716C]">For order inquiries, return requests, tracking, and product queries:</p>
                  <div className="space-y-0.5 pt-1">
                    <a
                      href="mailto:info@novaticfurniture.com"
                      className="text-xs font-bold text-[#C85A17] hover:underline block"
                    >
                      info@novaticfurniture.com
                    </a>
                    <a
                      href="mailto:support@novaticfurniture.com"
                      className="text-xs text-[#57534E] hover:underline block"
                    >
                      support@novaticfurniture.com
                    </a>
                  </div>
                </div>

                {/* Physical Showroom & Office */}
                <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#ECE7DE] space-y-2">
                  <div className="flex items-center gap-2 text-[#C85A17]">
                    <MapPin className="w-5 h-5" />
                    <h4 className="text-sm font-bold text-[#2D2A26]">Showroom &amp; Office Address</h4>
                  </div>
                  <p className="text-xs text-[#44403C] leading-relaxed font-medium">
                    C-155, Backside Basement, Phase 2,<br />
                    Mayapuri Industrial Area,<br />
                    New Delhi - 110064, India
                  </p>
                  <p className="text-[11px] text-[#8C827A]">Pan-India express dispatch to 19,000+ pincodes</p>
                </div>

                {/* Operating Hours */}
                <div className="bg-[#FAF9F6] p-5 rounded-2xl border border-[#ECE7DE] space-y-2">
                  <div className="flex items-center gap-2 text-[#C85A17]">
                    <Clock className="w-5 h-5" />
                    <h4 className="text-sm font-bold text-[#2D2A26]">Business &amp; Dispatch Hours</h4>
                  </div>
                  <p className="text-xs text-[#78716C]">Our manufacturing &amp; dispatch team works:</p>
                  <p className="text-xs font-bold text-[#2D2A26]">Monday – Saturday: 9:30 AM – 6:30 PM IST</p>
                  <p className="text-[11px] text-[#8C827A]">Sundays &amp; National Holidays: Support via Email</p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-4 border-t border-[#F0ECE1] flex flex-col sm:flex-row items-center justify-between gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Browse Storage Organizers</span>
                </Link>
                <a
                  href="https://novaticfurniture.com/contact-novatic-furniture/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Open novaticfurniture.com/contact-novatic-furniture</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 6: ABOUT US */}
          {activeTab === 'about' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <Info className="w-5 h-5" />
                  <span>About Novatic Furniture</span>
                </div>
                <span className="text-xs text-[#8C827A]">Organised Home is Sweet Home</span>
              </div>

              <div className="prose prose-sm text-[#44403C] space-y-4 leading-relaxed">
                <p className="text-sm font-semibold text-[#2D2A26]">
                  Novatic Furniture was born out of a real problem faced by millions of modern Indian families: compact living spaces, cluttered kitchens, and fragile plastic storage organizers that break within months.
                </p>

                <p>
                  We set out to engineer storage furniture that combines <strong>heavy-gauge industrial steel tubing</strong>, <strong>rust-proof electro-coating</strong>, and <strong>tool-free DIY assembly</strong> at prices direct from the factory floor to your doorstep.
                </p>

                <h3 className="text-base font-bold text-[#2D2A26] pt-2">Why Indian Homeowners Choose Novatic</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#ECE7DE] text-center space-y-1">
                    <p className="text-lg font-black text-[#C85A17]">50 kg+</p>
                    <p className="text-xs font-bold text-[#2D2A26]">Weight Rating</p>
                    <p className="text-[11px] text-[#78716C]">Holds earthen pots, microwaves &amp; bulk jars</p>
                  </div>
                  <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#ECE7DE] text-center space-y-1">
                    <p className="text-lg font-black text-[#16A34A]">Rust-Proof</p>
                    <p className="text-xs font-bold text-[#2D2A26]">Dual Coating</p>
                    <p className="text-[11px] text-[#78716C]">Resists monsoon humidity &amp; kitchen steam</p>
                  </div>
                  <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#ECE7DE] text-center space-y-1">
                    <p className="text-lg font-black text-[#2563EB]">10 Mins</p>
                    <p className="text-xs font-bold text-[#2D2A26]">DIY Setup</p>
                    <p className="text-[11px] text-[#78716C]">No carpenter needed; snaps together simply</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] flex items-center justify-between">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D2A26] hover:bg-[#C85A17] text-white text-xs font-bold transition-all"
                >
                  <span>Explore Furniture Range</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="https://novaticfurniture.com/about-us/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
                >
                  <span>Read Factory &amp; Heritage Story</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 7: BLOG */}
          {activeTab === 'blog' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <BookOpen className="w-5 h-5" />
                  <span>Novatic Home &amp; Storage Blog</span>
                </div>
                <span className="text-xs font-bold text-[#C85A17] bg-[#FAF0E6] px-2.5 py-0.5 rounded-full">
                  Hosted on novaticfurniture.com
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                Discover room-by-room organization guides, small-space hacks, plant care styling tips, and DIY tutorials published by our interior and furniture specialists.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <a
                  href="https://novaticfurniture.com/blog/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-5 rounded-2xl bg-[#FAF9F6] border border-[#ECE7DE] hover:border-[#C85A17] transition-all space-y-2 block"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">Kitchen Guide</span>
                  <h4 className="text-sm font-bold text-[#2D2A26] group-hover:text-[#C85A17] transition-colors">
                    10 Space-Saving Hacks for Compact Indian Modular Kitchens
                  </h4>
                  <p className="text-xs text-[#78716C] line-clamp-2">
                    How rolling multipurpose racks and vertical corner shelves double your usable counter space.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] pt-1">
                    <span>Read on novaticfurniture.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>

                <a
                  href="https://novaticfurniture.com/blog/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-5 rounded-2xl bg-[#FAF9F6] border border-[#ECE7DE] hover:border-[#C85A17] transition-all space-y-2 block"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">Balcony &amp; Plants</span>
                  <h4 className="text-sm font-bold text-[#2D2A26] group-hover:text-[#C85A17] transition-colors">
                    Why Heavy Duty Plant Trolleys are Essential for Balcony Gardens
                  </h4>
                  <p className="text-xs text-[#78716C] line-clamp-2">
                    Prevent tile stains and move 40kg earthen pots effortlessly with 360-degree lockable wheels.
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] pt-1">
                    <span>Read on novaticfurniture.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#F0ECE1] text-center">
                <a
                  href="https://novaticfurniture.com/blog/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C85A17] hover:bg-[#B34B0F] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
                >
                  <span>Visit Full Novatic Storage Blog (novaticfurniture.com)</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 8: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE1]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#C85A17]">
                  <HelpCircle className="w-5 h-5" />
                  <span>Frequently Asked Questions &amp; Assembly</span>
                </div>
                <span className="text-xs text-[#8C827A]">Quick Answers</span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECE7DE] space-y-1.5">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">Are tools required to assemble the racks?</h4>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    No! All Novatic furniture products are designed for tool-free DIY assembly. All necessary thumbscrews, snap-fit connectors, and clear instructions are included in the box.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECE7DE] space-y-1.5">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">Will the metal rust if used on an open balcony or bathroom?</h4>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    Our metal frames undergo a 7-tank anti-corrosion chemical wash followed by an electro-static thermoset powder coating. They are built to withstand high humidity and occasional rain.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECE7DE] space-y-1.5">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">What payment modes are supported?</h4>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    We accept PhonePe, Google Pay, Paytm, BHIM UPI, all major Credit/Debit Cards (Visa, MasterCard, RuPay), and NetBanking from 50+ Indian banks.
                  </p>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
};
