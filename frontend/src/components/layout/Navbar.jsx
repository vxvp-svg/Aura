import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX,
  FiSun, FiMoon, FiLogOut, FiPackage, FiSettings,
  FiChevronDown, FiCamera, FiShield, FiBell
} from 'react-icons/fi';
import { toggleTheme } from '../../redux/themeSlice';
import { setMobileMenuOpen } from '../../redux/uiSlice';
import { logout } from '../../redux/authSlice';
import { clearCart } from '../../redux/cartSlice';
import { debounce } from '../../utils/helpers';
import { productService } from '../../services';
import { useToast } from '../../hooks/useToast';

const NAV_LINKS = [
  { label: 'New & Featured', path: '/shop' },
  { label: 'Collections', path: '/shop' },
  { label: 'AI Curation', path: '/ai-recommendations' },
  { label: 'Wishlist', path: '/wishlist' },
  { label: 'Our Story', path: '/about' },
];

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { mode: theme } = useSelector((s) => s.theme);
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const { items: cartItems } = useSelector((s) => s.cart);
  const { mobileMenuOpen } = useSelector((s) => s.ui);

  const [categories, setCategories] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    productService.getCategories()
      .then(({ data }) => setCategories(data.results || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('#profile-menu')) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = debounce(async (q) => {
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const { data } = await productService.autocomplete(q);
      setSearchResults(data.suggestions || []);
    } catch { setSearchResults([]); }
  }, 300);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchResults([]);
  };

  const handleImageSearch = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    toast.info('Analyzing visual match...');
    navigate(`/shop?search_by_image=true`);
  };

  const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0);

  return (
    <>
      {/* ── TOP ANNOUNCEMENT BAR ────────────────────────────── */}
      <div
        style={{ backgroundColor: '#111111' }}
        className="hidden md:flex items-center justify-center py-2 text-white text-[11px] font-semibold tracking-widest uppercase"
      >
        <span style={{ color: '#E60023' }} className="mr-2">★</span>
        Free Shipping on Orders Over ₹999 · Members Get Early Access
        <span style={{ color: '#E60023' }} className="ml-2">★</span>
      </div>

      {/* ── MAIN NAVBAR ─────────────────────────────────────── */}
      <nav
        className={`sticky top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'shadow-lg' : ''
        }`}
        style={{
          backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
          borderBottom: `1px solid ${theme === 'dark' ? '#1f1f1f' : '#e5e5e5'}`,
        }}
      >
        {/* ── PRIMARY ROW ─────────────────────────────────── */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">

            {/* Logo */}
            <Link
              to="/"
              className="flex items-baseline gap-0.5 shrink-0 group"
              aria-label="AURA Home"
            >
              <span
                className="text-2xl font-black tracking-tight leading-none transition-transform duration-200 group-hover:scale-105"
                style={{ fontFamily: 'Montserrat, sans-serif', color: theme === 'dark' ? '#ffffff' : '#111111' }}
              >
                AURA
              </span>
              <span
                className="text-3xl font-black leading-none"
                style={{ color: '#E60023', fontFamily: 'Montserrat, sans-serif' }}
              >
                .
              </span>
            </Link>

            {/* Nav Links (desktop) */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.path && link.path !== '/shop';
                return (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="relative px-3 py-2 text-xs font-700 uppercase tracking-wider transition-colors duration-200 group"
                    style={{
                      color: isActive
                        ? '#E60023'
                        : theme === 'dark' ? '#d1d5db' : '#374151',
                      fontWeight: 700,
                    }}
                  >
                    {link.label}
                    <span
                      className="absolute bottom-0 left-0 h-0.5 transition-all duration-200"
                      style={{
                        backgroundColor: '#E60023',
                        width: isActive ? '100%' : '0%',
                      }}
                    />
                    <span
                      className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-200"
                      style={{ backgroundColor: '#E60023' }}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">

              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
                title="Search"
              >
                {searchOpen ? <FiX className="text-lg" /> : <FiSearch className="text-lg" />}
              </button>

              {/* Theme Toggle */}
              <button
                onClick={() => dispatch(toggleTheme())}
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
                title="Toggle theme"
              >
                {theme === 'dark' ? <FiSun className="text-lg text-amber-400" /> : <FiMoon className="text-lg" />}
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
                title="Wishlist"
              >
                <FiHeart className="text-lg" />
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
                title="Cart"
              >
                <FiShoppingCart className="text-lg" />
                {cartCount > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-4 h-4 text-[9px] font-black rounded-full text-white"
                    style={{ backgroundColor: '#E60023' }}
                  >
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Account */}
              {isAuthenticated ? (
                <div className="relative" id="profile-menu">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-all duration-200"
                    style={{
                      color: theme === 'dark' ? '#f5f5f5' : '#111111',
                      border: `1.5px solid ${theme === 'dark' ? '#2a2a2a' : '#e5e5e5'}`,
                    }}
                  >
                    <FiUser className="text-sm" />
                    <span className="hidden sm:inline">{user?.username?.split(' ')[0]}</span>
                    <FiChevronDown
                      className={`text-xs transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-52 rounded-lg overflow-hidden shadow-2xl z-50"
                        style={{
                          backgroundColor: theme === 'dark' ? '#111111' : '#ffffff',
                          border: `1px solid ${theme === 'dark' ? '#2a2a2a' : '#e5e5e5'}`,
                        }}
                      >
                        {/* User header */}
                        <div
                          className="px-4 py-3"
                          style={{
                            borderBottom: `1px solid ${theme === 'dark' ? '#1f1f1f' : '#f3f4f6'}`,
                          }}
                        >
                          <p className="text-xs font-bold truncate" style={{ color: theme === 'dark' ? '#fff' : '#111' }}>
                            {user?.username}
                          </p>
                          <p className="text-[10px] mt-0.5 truncate" style={{ color: '#9ca3af' }}>
                            {user?.email}
                          </p>
                        </div>

                        <div className="py-1">
                          {[
                            { icon: <FiUser size={13} />, label: 'My Profile', path: '/profile' },
                            { icon: <FiPackage size={13} />, label: 'My Orders', path: '/orders' },
                            { icon: <FiHeart size={13} />, label: 'Wishlist', path: '/wishlist' },
                            { icon: <FiBell size={13} />, label: 'Notifications', path: '/profile?tab=notifications' },
                            ...(user?.user_type === 'ADMIN'
                              ? [{ icon: <FiSettings size={13} />, label: 'Admin Console', path: '/admin' }]
                              : []),
                          ].map((item) => (
                            <Link
                              key={item.label}
                              to={item.path}
                              onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium transition-colors duration-150"
                              style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = theme === 'dark' ? '#1a1a1a' : '#f9fafb';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <span style={{ color: '#9ca3af' }}>{item.icon}</span>
                              {item.label}
                            </Link>
                          ))}
                          <button
                            onClick={() => {
                              setProfileOpen(false);
                              dispatch(logout());
                              dispatch(clearCart());
                              navigate('/login');
                            }}
                            className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs font-bold transition-colors duration-150"
                            style={{ color: '#E60023', borderTop: `1px solid ${theme === 'dark' ? '#1f1f1f' : '#f3f4f6'}` }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = theme === 'dark' ? '#1a1a1a' : '#fff5f5';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <FiLogOut size={13} /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wide rounded-sm transition-all duration-200"
                    style={{ color: theme === 'dark' ? '#f5f5f5' : '#111111' }}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary !py-1.5 !px-4 !text-[11px] !rounded-sm"
                  >
                    Join
                  </Link>
                  <Link
                    to="/admin/login"
                    className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wide transition-all duration-200"
                    style={{
                      color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                      border: `1px solid ${theme === 'dark' ? '#2a2a2a' : '#e5e5e5'}`,
                    }}
                  >
                    <FiShield size={11} style={{ color: '#E60023' }} /> Admin
                  </Link>
                </div>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => dispatch(setMobileMenuOpen(!mobileMenuOpen))}
                className="lg:hidden p-2 rounded-full transition-all duration-200"
                style={{ color: theme === 'dark' ? '#d1d5db' : '#374151' }}
              >
                {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── SEARCH BAR (slide-down) ─────────────────────── */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
              style={{
                borderTop: `1px solid ${theme === 'dark' ? '#1f1f1f' : '#e5e5e5'}`,
                backgroundColor: theme === 'dark' ? '#0a0a0a' : '#f7f7f7',
              }}
            >
              <div className="max-w-2xl mx-auto px-4 py-4" ref={searchRef}>
                <form onSubmit={handleSearchSubmit} className="flex items-stretch rounded-md overflow-hidden shadow-sm"
                  style={{ border: `2px solid #E60023` }}
                >
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search products, brands, collections…"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); handleSearch(e.target.value); }}
                    className="flex-1 px-4 py-3 text-sm focus:outline-none"
                    style={{
                      backgroundColor: theme === 'dark' ? '#111111' : '#ffffff',
                      color: theme === 'dark' ? '#f5f5f5' : '#111111',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 transition-colors"
                    title="Visual Search"
                    style={{
                      backgroundColor: theme === 'dark' ? '#111111' : '#ffffff',
                      color: '#9ca3af',
                    }}
                  >
                    <FiCamera className="text-base" />
                  </button>
                  <input type="file" ref={fileInputRef} onChange={handleImageSearch} accept="image/*" className="hidden" />
                  <button
                    type="submit"
                    className="px-6 text-white text-sm font-bold uppercase tracking-wide flex items-center gap-2 transition-colors"
                    style={{ backgroundColor: '#E60023' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b3001b'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#E60023'}
                  >
                    <FiSearch className="text-base" />
                    <span className="hidden sm:inline">Search</span>
                  </button>
                </form>

                {/* Autocomplete dropdown */}
                <AnimatePresence>
                  {searchResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="mt-1 rounded-md overflow-hidden shadow-xl z-50"
                      style={{
                        backgroundColor: theme === 'dark' ? '#111111' : '#ffffff',
                        border: `1px solid ${theme === 'dark' ? '#2a2a2a' : '#e5e5e5'}`,
                      }}
                    >
                      {searchResults.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => { navigate(`/products/${r.slug}`); setSearchQuery(''); setSearchResults([]); setSearchOpen(false); }}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors"
                          style={{ borderBottom: `1px solid ${theme === 'dark' ? '#1a1a1a' : '#f3f4f6'}` }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = theme === 'dark' ? '#1a1a1a' : '#f9fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div className="w-9 h-9 rounded-sm overflow-hidden shrink-0 bg-gray-100">
                            {r.thumbnail && <img src={r.thumbnail} alt={r.title} className="w-full h-full object-cover" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold line-clamp-1" style={{ color: theme === 'dark' ? '#f5f5f5' : '#111111' }}>
                              {r.title}
                            </p>
                            <p className="text-[10px]" style={{ color: '#9ca3af' }}>{r.category} · ₹{r.price}</p>
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── MOBILE DRAWER ───────────────────────────────── */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden overflow-hidden"
              style={{
                backgroundColor: theme === 'dark' ? '#0a0a0a' : '#ffffff',
                borderTop: `1px solid ${theme === 'dark' ? '#1f1f1f' : '#e5e5e5'}`,
              }}
            >
              <div className="px-4 py-6 space-y-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    onClick={() => dispatch(setMobileMenuOpen(false))}
                    className="block px-3 py-3 text-sm font-bold uppercase tracking-wider rounded-sm transition-colors"
                    style={{
                      color: location.pathname === link.path ? '#E60023' : (theme === 'dark' ? '#d1d5db' : '#374151'),
                      borderBottom: `1px solid ${theme === 'dark' ? '#1a1a1a' : '#f3f4f6'}`,
                    }}
                  >
                    {link.label}
                  </Link>
                ))}

                {!isAuthenticated && (
                  <div className="pt-4 flex flex-col gap-3">
                    <Link to="/login" className="btn-primary text-center w-full">
                      Sign In
                    </Link>
                    <Link to="/register" className="btn-outline text-center w-full">
                      Create Account
                    </Link>
                  </div>
                )}

                {isAuthenticated && (
                  <button
                    onClick={() => { dispatch(logout()); dispatch(clearCart()); navigate('/login'); dispatch(setMobileMenuOpen(false)); }}
                    className="flex items-center gap-2 w-full px-3 py-3 text-sm font-bold uppercase tracking-wider mt-2"
                    style={{ color: '#E60023' }}
                  >
                    <FiLogOut /> Sign Out
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
