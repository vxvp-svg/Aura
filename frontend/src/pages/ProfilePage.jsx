import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiUser, FiMapPin, FiBell, FiAlertCircle, FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';
import { authService } from '../services';
import { updateUser } from '../redux/authSlice';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

/* ─── Dark-themed input field ──────────────────────────────────── */
const InputField = ({ label, ...props }) => (
  <div>
    <label style={{
      display: 'block', fontSize: '11px', fontWeight: '700',
      color: '#9ca3af', marginBottom: '6px',
      textTransform: 'uppercase', letterSpacing: '0.08em',
    }}>
      {label}
    </label>
    <input
      style={{
        width: '100%', padding: '10px 14px',
        border: '1px solid #2a2a2a', borderRadius: '6px',
        fontSize: '13px', outline: 'none',
        background: '#1a1a1a', color: '#f3f4f6',
        boxSizing: 'border-box', fontFamily: 'inherit',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onFocus={e => {
        e.target.style.borderColor = '#F5A623';
        e.target.style.boxShadow = '0 0 0 3px rgba(245,166,35,0.15)';
      }}
      onBlur={e => {
        e.target.style.borderColor = '#2a2a2a';
        e.target.style.boxShadow = 'none';
      }}
      {...props}
    />
  </div>
);

/* ─── Dark-themed textarea / select ───────────────────────────── */
const fieldStyle = {
  width: '100%', padding: '10px 14px',
  border: '1px solid #2a2a2a', borderRadius: '6px',
  fontSize: '13px', outline: 'none',
  background: '#1a1a1a', color: '#f3f4f6',
  boxSizing: 'border-box', fontFamily: 'inherit',
  resize: 'vertical',
};

const ProfilePage = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((s) => s.auth);

  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
  });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    street_address: '', city: '', state: '', postal_code: '', country: 'USA', is_default: false,
  });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [newTicket, setNewTicket] = useState({ title: '', message: '', category: 'SUPPORT' });
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (activeTab === 'addresses') {
      authService.getAddresses().then(({ data }) => setAddresses(data.results || data || [])).catch(() => {});
    } else if (activeTab === 'tickets') {
      authService.getTickets().then(({ data }) => setTickets(data.results || data || [])).catch(() => {});
    } else if (activeTab === 'notifications') {
      authService.getNotifications().then(({ data }) => setNotifications(data.results || data || [])).catch(() => {});
    }
  }, [activeTab]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('first_name', profileData.first_name);
      formData.append('last_name', profileData.last_name);
      formData.append('phone', profileData.phone);
      const { data } = await authService.updateProfile(formData);
      dispatch(updateUser(data));
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authService.createAddress(newAddress);
      setAddresses([...addresses, data]);
      setShowAddressForm(false);
      setNewAddress({ street_address: '', city: '', state: '', postal_code: '', country: 'USA', is_default: false });
      toast.success('Address added successfully');
    } catch {
      toast.error('Failed to add address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await authService.deleteAddress(id);
      setAddresses(addresses.filter((a) => a.id !== id));
      toast.info('Address removed');
    } catch {
      toast.error('Failed to delete address');
    }
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authService.createTicket(newTicket);
      setTickets([...tickets, data]);
      setShowTicketForm(false);
      setNewTicket({ title: '', message: '', category: 'SUPPORT' });
      toast.success('Support ticket submitted successfully');
    } catch {
      toast.error('Failed to create ticket');
    }
  };

  const markAllRead = async () => {
    try {
      await authService.markAllRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch {}
  };

  const TABS = [
    { id: 'profile',       label: 'Profile Information', icon: <FiUser /> },
    { id: 'addresses',     label: 'Address Book',        icon: <FiMapPin /> },
    { id: 'tickets',       label: 'Support Tickets',     icon: <FiAlertCircle /> },
    { id: 'notifications', label: 'Notifications',       icon: <FiBell /> },
  ];

  /* ─── Shared style tokens ─────────────────────────────────────── */
  const cardStyle = {
    background: '#111111',
    border: '1px solid #222222',
    borderRadius: '10px',
    padding: '1.5rem',
  };

  const sectionHeading = {
    fontSize: '17px', fontWeight: '700',
    margin: '0 0 1.5rem', color: '#ffffff',
    fontFamily: 'Montserrat, Inter, sans-serif',
  };

  /* amber "Save / Add" button */
  const btnPrimary = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '9px 18px',
    background: 'linear-gradient(135deg,#F5A623,#d4881a)',
    border: 'none', borderRadius: '6px',
    fontSize: '13px', fontWeight: '700',
    cursor: 'pointer', color: '#111111',
    fontFamily: 'inherit', boxShadow: '0 4px 12px rgba(245,166,35,0.25)',
    transition: 'opacity 0.2s, transform 0.2s',
  };

  const btnSecondary = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '9px 18px',
    background: 'linear-gradient(135deg,#F5A623,#d4881a)',
    border: 'none', borderRadius: '6px',
    fontSize: '13px', fontWeight: '700',
    cursor: 'pointer', color: '#111111',
    fontFamily: 'inherit',
  };

  const btnDanger = {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    padding: '7px 12px',
    background: 'transparent', border: '1px solid #3a3a3a',
    borderRadius: '6px', fontSize: '12px',
    color: '#E60023', cursor: 'pointer',
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2.5rem 1rem 4rem', fontFamily: 'Inter, sans-serif' }}>

        {/* ── Page Heading ───────────────────────────────────────── */}
        <div style={{ marginBottom: '2rem', paddingBottom: '1.25rem', borderBottom: '1px solid #222' }}>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#ffffff', margin: 0, fontFamily: 'Montserrat, Inter, sans-serif' }}>
            Your Account
          </h1>
          <p style={{ color: '#6b7280', fontSize: '13px', margin: '6px 0 0' }}>
            Manage your profile, addresses, support tickets, and notifications
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* ── Sidebar ─────────────────────────────────────────── */}
          <div style={{ background: '#111111', border: '1px solid #222222', borderRadius: '10px', padding: '6px', overflow: 'hidden' }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`profile-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  width: '100%', padding: '10px 14px',
                  fontSize: '13px', fontWeight: activeTab === tab.id ? '700' : '500',
                  background: activeTab === tab.id ? '#F5A623' : 'transparent',
                  border: 'none', borderRadius: '7px',
                  cursor: 'pointer',
                  color: activeTab === tab.id ? '#111111' : '#9ca3af',
                  textAlign: 'left', fontFamily: 'inherit',
                  transition: 'background 0.15s, color 0.15s',
                  marginBottom: '2px',
                }}
                onMouseEnter={e => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = '#1e1e1e';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }}
                onMouseLeave={e => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#9ca3af';
                  }
                }}
              >
                <span style={{ fontSize: '15px', opacity: 0.8 }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Main Content ─────────────────────────────────────── */}
          <div style={cardStyle}>

            {/* PROFILE ─────────────────────────────────────────── */}
            {activeTab === 'profile' && (
              <div>
                <h2 style={sectionHeading}>Edit Profile Information</h2>

                {/* User badge */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 18px',
                  background: '#1a1a1a', borderRadius: '8px',
                  border: '1px solid #2a2a2a', marginBottom: '1.75rem',
                }}>
                  <div style={{
                    width: '46px', height: '46px', borderRadius: '50%',
                    background: 'linear-gradient(135deg,#E60023,#8b0015)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#ffffff', fontWeight: '800', fontSize: '18px', flexShrink: 0,
                  }}>
                    {user?.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>{user?.username}</p>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#6b7280' }}>{user?.email}</p>
                    <p style={{ margin: '3px 0 0', fontSize: '11px', color: '#F5A623', fontWeight: '600' }}>
                      {user?.user_type === 'ADMIN' ? 'Administrator' : 'Customer Account'}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleProfileSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <InputField label="First Name" type="text" value={profileData.first_name}
                      onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })} />
                    <InputField label="Last Name" type="text" value={profileData.last_name}
                      onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })} />
                  </div>
                  <div style={{ marginBottom: '1.75rem' }}>
                    <InputField label="Phone Number" type="tel" placeholder="+1 (555) 000-0000"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} />
                  </div>
                  <button type="submit" style={btnPrimary}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {/* ADDRESSES ──────────────────────────────────────── */}
            {activeTab === 'addresses' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={sectionHeading}>Your Addresses</h2>
                  <button style={btnPrimary} onClick={() => setShowAddressForm(!showAddressForm)}>
                    <FiPlus /> Add New Address
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleAddressSubmit} style={{
                    border: '1px solid #F5A623', borderRadius: '8px',
                    padding: '1.25rem', marginBottom: '1.5rem',
                    background: 'rgba(245,166,35,0.05)',
                  }}>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '14px', fontWeight: '700', color: '#ffffff' }}>Add a New Address</h3>
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      <InputField label="Street Address" type="text" required placeholder="123 Main Street"
                        value={newAddress.street_address}
                        onChange={(e) => setNewAddress({ ...newAddress, street_address: e.target.value })} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <InputField label="City" type="text" required placeholder="New York"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                        <InputField label="State / Province" type="text" required placeholder="NY"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <InputField label="Postal / ZIP Code" type="text" required placeholder="10001"
                          value={newAddress.postal_code}
                          onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })} />
                        <InputField label="Country" type="text" required placeholder="USA"
                          value={newAddress.country}
                          onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} />
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#9ca3af' }}>
                        <input type="checkbox" checked={newAddress.is_default}
                          onChange={(e) => setNewAddress({ ...newAddress, is_default: e.target.checked })} />
                        Set as default address
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '1rem' }}>
                      <button type="submit" style={btnSecondary}>Add Address</button>
                      <button type="button" onClick={() => setShowAddressForm(false)} style={{ ...btnDanger, color: '#6b7280' }}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#4b5563' }}>
                    <FiMapPin style={{ fontSize: '48px', marginBottom: '1rem', color: '#2a2a2a' }} />
                    <p style={{ fontWeight: '700', fontSize: '15px', color: '#6b7280' }}>No saved addresses</p>
                    <p style={{ fontSize: '13px', color: '#4b5563' }}>Add an address to make checkout faster</p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '1rem' }}>
                    {addresses.map((addr) => (
                      <div key={addr.id} style={{
                        border: addr.is_default ? '1.5px solid #F5A623' : '1px solid #2a2a2a',
                        borderRadius: '8px', padding: '1rem',
                        background: '#1a1a1a', position: 'relative',
                      }}>
                        {addr.is_default && (
                          <span style={{
                            position: 'absolute', top: '8px', right: '8px',
                            background: '#F5A623', color: '#111111',
                            fontSize: '10px', fontWeight: '700',
                            padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase',
                          }}>Default</span>
                        )}
                        <p style={{ fontWeight: '700', color: '#ffffff', margin: '0 0 4px', fontSize: '14px' }}>
                          {addr.street_address}
                        </p>
                        <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 2px' }}>
                          {addr.city}, {addr.state} {addr.postal_code}
                        </p>
                        <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 14px' }}>{addr.country}</p>
                        <button onClick={() => handleDeleteAddress(addr.id)} style={btnDanger}>
                          <FiTrash2 /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TICKETS ─────────────────────────────────────────── */}
            {activeTab === 'tickets' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={sectionHeading}>Support Tickets</h2>
                  <button style={btnPrimary} onClick={() => setShowTicketForm(!showTicketForm)}>
                    <FiPlus /> New Ticket
                  </button>
                </div>

                {showTicketForm && (
                  <form onSubmit={handleTicketSubmit} style={{
                    border: '1px solid #F5A623', borderRadius: '8px',
                    padding: '1.25rem', marginBottom: '1.5rem',
                    background: 'rgba(245,166,35,0.05)',
                    display: 'grid', gap: '0.75rem',
                  }}>
                    <InputField label="Subject" type="text" required placeholder="Brief description of your issue"
                      value={newTicket.title}
                      onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })} />
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#9ca3af', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Category
                      </label>
                      <select value={newTicket.category}
                        onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                        style={fieldStyle}>
                        <option value="SUPPORT">General Support</option>
                        <option value="BILLING">Billing</option>
                        <option value="SHIPPING">Shipping</option>
                        <option value="RETURNS">Returns</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#9ca3af', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Message
                      </label>
                      <textarea required rows={4} placeholder="Describe your issue in detail..."
                        value={newTicket.message}
                        onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                        style={fieldStyle} />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="submit" style={btnSecondary}>Submit Ticket</button>
                      <button type="button" onClick={() => setShowTicketForm(false)} style={{ ...btnDanger, color: '#6b7280' }}>Cancel</button>
                    </div>
                  </form>
                )}

                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {tickets.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#4b5563' }}>
                      <FiAlertCircle style={{ fontSize: '48px', marginBottom: '1rem', color: '#2a2a2a' }} />
                      <p style={{ fontWeight: '700', fontSize: '15px', color: '#6b7280' }}>No support tickets</p>
                      <p style={{ fontSize: '13px', color: '#4b5563' }}>Create a ticket if you need help with your order</p>
                    </div>
                  ) : tickets.map((t) => (
                    <div key={t.id} style={{ border: '1px solid #2a2a2a', borderRadius: '8px', padding: '1rem', background: '#1a1a1a' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span style={{ fontWeight: '700', fontSize: '14px', color: '#ffffff' }}>{t.title}</span>
                        <span style={{
                          padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700',
                          background: t.status === 'RESOLVED' ? 'rgba(16,185,129,0.15)' : 'rgba(245,166,35,0.12)',
                          color: t.status === 'RESOLVED' ? '#10b981' : '#F5A623',
                          border: `1px solid ${t.status === 'RESOLVED' ? 'rgba(16,185,129,0.3)' : 'rgba(245,166,35,0.3)'}`,
                        }}>
                          {t.status}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', color: '#9ca3af', margin: '0 0 8px' }}>{t.message}</p>
                      <span style={{ fontSize: '11px', color: '#4b5563' }}>
                        {new Date(t.created_at).toLocaleDateString()} · {t.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NOTIFICATIONS ───────────────────────────────────── */}
            {activeTab === 'notifications' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h2 style={sectionHeading}>Notifications</h2>
                  <button onClick={markAllRead}
                    style={{ background: 'none', border: 'none', color: '#F5A623', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600' }}>
                    Mark all as read
                  </button>
                </div>

                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#4b5563' }}>
                      <FiBell style={{ fontSize: '48px', marginBottom: '1rem', color: '#2a2a2a' }} />
                      <p style={{ fontWeight: '700', fontSize: '15px', color: '#6b7280' }}>No notifications</p>
                      <p style={{ fontSize: '13px', color: '#4b5563' }}>You're all caught up!</p>
                    </div>
                  ) : notifications.map((n) => (
                    <div key={n.id} style={{
                      display: 'flex', alignItems: 'flex-start', gap: '12px',
                      padding: '12px 16px', borderRadius: '8px',
                      background: n.read ? '#1a1a1a' : 'rgba(245,166,35,0.06)',
                      border: `1px solid ${n.read ? '#2a2a2a' : 'rgba(245,166,35,0.3)'}`,
                    }}>
                      {!n.read && (
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F5A623', marginTop: '5px', flexShrink: 0 }} />
                      )}
                      {n.read && (
                        <FiCheck style={{ color: '#10b981', marginTop: '3px', flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: '0 0 4px', fontSize: '13px', color: n.read ? '#9ca3af' : '#ffffff', fontWeight: n.read ? '400' : '600' }}>
                          {n.message}
                        </p>
                        <span style={{ fontSize: '11px', color: '#4b5563' }}>
                          {new Date(n.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
