import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { FiEye, FiEyeOff, FiShield, FiLock } from 'react-icons/fi';
import { loginSuccess } from '../redux/authSlice';
import { authService } from '../services';
import { useToast } from '../hooks/useToast';

const AdminLoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email, password }) => {
    setLoading(true);
    try {
      const { data } = await authService.login({ email, password });
      if (data.user?.user_type !== 'ADMIN') {
        toast.error('Access denied. This portal is for administrators only.');
        setLoading(false);
        return;
      }
      dispatch(loginSuccess(data));
      toast.success('Welcome to the Admin Panel!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      fontFamily: 'Inter, system-ui, sans-serif',
      position: 'relative',
    }}>

      {/* Back link */}
      <Link
        to="/"
        style={{
          position: 'absolute', top: '1.5rem', left: '1.5rem',
          color: '#9ca3af', fontSize: '12px', textDecoration: 'none',
          display: 'flex', alignItems: 'center', gap: '4px'
        }}
      >
        ← Back to AuraMart
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ width: '100%', maxWidth: '380px' }}
      >
        {/* Shield icon + title */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem auto',
            boxShadow: '0 0 24px rgba(245,158,11,0.4)'
          }}>
            <FiShield style={{ color: 'white', fontSize: '28px' }} />
          </div>
          <h1 style={{ color: 'white', fontSize: '24px', fontWeight: '700', margin: 0 }}>Admin Portal</h1>
          <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '4px' }}>AuraMart Operations Center</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
        }}>
          {/* Warning badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: '8px', padding: '8px 12px', marginBottom: '1.5rem'
          }}>
            <FiLock style={{ color: '#f59e0b', fontSize: '14px', flexShrink: 0 }} />
            <span style={{ color: '#f59e0b', fontSize: '11px', fontWeight: '600' }}>
              Restricted Access — Authorized Personnel Only
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', color: '#d1d5db', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
                Administrator Email
              </label>
              <input
                id="admin-email-input"
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="admin@ecommerce.com"
                style={{
                  width: '100%', padding: '10px 14px',
                  background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '8px', color: 'white', fontSize: '14px',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
              {errors.email && <p style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', color: '#d1d5db', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-password-input"
                  type={showPw ? 'text' : 'password'}
                  {...register('password', { required: 'Password is required' })}
                  placeholder="Enter admin password"
                  style={{
                    width: '100%', padding: '10px 40px 10px 14px',
                    background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px', color: 'white', fontSize: '14px',
                    outline: 'none', boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: 0
                  }}
                >
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && <p style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            {/* Submit */}
            <button
              id="admin-login-btn"
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '12px',
                background: loading ? '#6b7280' : 'linear-gradient(135deg, #f59e0b, #ef4444)',
                border: 'none', borderRadius: '8px',
                color: loading ? '#d1d5db' : 'white',
                fontWeight: '700', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'opacity 0.2s',
                boxShadow: loading ? 'none' : '0 4px 15px rgba(245,158,11,0.3)'
              }}
            >
              {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: '#4b5563', fontSize: '11px', marginTop: '1.5rem' }}>
          AuraMart Admin Portal · Unauthorized access is prohibited
        </p>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
