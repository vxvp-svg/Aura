import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiYoutube } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'Products',
      links: [
        { label: 'New Arrivals', path: '/shop' },
        { label: 'Trending Now', path: '/shop' },
        { label: 'Sale', path: '/shop' },
        { label: 'Collections', path: '/shop' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', path: '/about' },
        { label: 'Order Status', path: '/orders' },
        { label: 'Returns & Exchanges', path: '/about' },
        { label: 'Contact Us', path: '/about' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'Our Story', path: '/about' },
        { label: 'Careers', path: '/about' },
        { label: 'Sustainability', path: '/about' },
        { label: 'Press Room', path: '/about' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Profile', path: '/profile' },
        { label: 'My Orders', path: '/orders' },
        { label: 'Wishlist', path: '/wishlist' },
        { label: 'AI Recommendations', path: '/ai-recommendations' },
      ],
    },
  ];

  const socials = [
    { icon: <FiInstagram size={18} />, href: '#', label: 'Instagram' },
    { icon: <FiTwitter size={18} />, href: '#', label: 'Twitter' },
    { icon: <FiFacebook size={18} />, href: '#', label: 'Facebook' },
    { icon: <FiYoutube size={18} />, href: '#', label: 'YouTube' },
  ];

  return (
    <footer
      className="mt-20 font-sans select-none"
      style={{ backgroundColor: '#111111', color: '#9ca3af' }}
    >
      {/* ── TOP BAND ───────────────────────────── */}
      <div
        className="border-b"
        style={{ borderColor: '#1f1f1f' }}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            {footerSections.map((section) => (
              <div key={section.title} className="text-left space-y-4">
                <h4
                  className="text-xs font-black uppercase tracking-widest"
                  style={{ color: '#ffffff' }}
                >
                  {section.title}
                </h4>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.path}
                        className="text-xs font-medium transition-colors duration-150 hover:underline"
                        style={{ color: '#9ca3af' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                        onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── BOTTOM BAND ─────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Logo + copy */}
          <div className="flex items-center gap-3">
            <span
              className="text-xl font-black uppercase tracking-tight"
              style={{ fontFamily: 'Montserrat, sans-serif', color: '#ffffff' }}
            >
              AURA<span style={{ color: '#E60023' }}>.</span>
            </span>
            <span className="text-[11px]" style={{ color: '#4b5563' }}>
              © {currentYear} AuraMart. All rights reserved.
            </span>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="p-2 rounded-full transition-all duration-200"
                style={{ color: '#6b7280', border: '1px solid #1f1f1f' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.borderColor = '#E60023';
                  e.currentTarget.style.backgroundColor = 'rgba(230,0,35,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6b7280';
                  e.currentTarget.style.borderColor = '#1f1f1f';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                {s.icon}
              </a>
            ))}
          </div>

          {/* Legal links */}
          <div className="flex items-center gap-4 text-[11px]" style={{ color: '#4b5563' }}>
            <Link to="/about" className="hover:underline hover:text-white transition-colors">Privacy</Link>
            <Link to="/about" className="hover:underline hover:text-white transition-colors">Terms</Link>
            <Link to="/about" className="hover:underline hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
