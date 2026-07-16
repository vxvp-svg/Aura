import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { loginSuccess } from '../redux/authSlice';
import { authService } from '../services';
import { useToast } from '../hooks/useToast';
import { AuthLayout } from '../components/layout/AppLayout';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await authService.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
      });
      dispatch(loginSuccess(data));
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data;
      if (msg && typeof msg === 'object') {
        if (msg.email) {
          toast.error('This email is already registered. Please sign in instead.');
        } else if (msg.username) {
          toast.error('This username is taken. Please choose a different one.');
        } else {
          Object.entries(msg).forEach(([field, errors]) => {
            const errList = Array.isArray(errors) ? errors.join(' ') : errors;
            toast.error(`${field}: ${errList}`);
          });
        }
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center w-full max-w-sm space-y-6 font-sans select-none">
        
        {/* Logo */}
        <Link to="/" className="flex flex-col items-center pl-2">
          <span className="text-2xl font-black tracking-tight text-neutral-905 flex items-baseline">
            AURA<span className="text-primary font-normal">.</span>
          </span>
          <span className="text-[8px] text-neutral-500 font-bold uppercase tracking-widest leading-none">AI Powered</span>
        </Link>

        {/* Main register card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full glass-card p-6 text-left"
        >
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4 uppercase">Create Account</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* First and Last Name */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">First Name</label>
                <input
                  id="first-name-input"
                  type="text"
                  {...register('first_name')}
                  placeholder="Jane"
                  className="w-full px-3 py-1.5 border border-neutral-450 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">Last Name</label>
                <input
                  id="last-name-input"
                  type="text"
                  {...register('last_name')}
                  placeholder="Doe"
                  className="w-full px-3 py-1.5 border border-neutral-450 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
                />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">Username</label>
              <input
                id="username-input"
                type="text"
                {...register('username', { required: 'Username is required' })}
                placeholder="janedoe"
                className="w-full px-3 py-1.5 border border-neutral-450 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
              />
              {errors.username && <p className="text-lumina-burgundy text-[10px] mt-1 font-bold">{errors.username.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">Email</label>
              <input
                id="email-input"
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="you@example.com"
                className="w-full px-3 py-1.5 border border-neutral-450 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
              />
              {errors.email && <p className="text-lumina-burgundy text-[10px] mt-1 font-bold">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">Password</label>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPw ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                  placeholder="Password"
                  className="w-full px-4 py-3 pr-9 border border-neutral-300 rounded-[3px] text-sm text-black focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-900 text-xs"
                >
                  {showPw ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && <p className="text-lumina-burgundy text-[10px] mt-1 font-bold">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">Re-enter Password</label>
              <input
                id="password-confirm-input"
                type="password"
                {...register('password_confirm', {
                  required: 'Please confirm password',
                  validate: (value) => value === watch('password') || 'Passwords do not match',
                })}
                placeholder="Confirm Password"
                className="w-full px-3 py-1.5 border border-neutral-450 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
              />
              {errors.password_confirm && <p className="text-lumina-burgundy text-[10px] mt-1 font-bold">{errors.password_confirm.message}</p>}
            </div>

            {/* Orange button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary mt-2"
            >
              {loading ? 'Creating Account...' : 'Verify Email & Create Account'}
            </button>
          </form>

          <p className="text-[11px] text-neutral-600 mt-4 leading-relaxed">
            By creating an account, you agree to AuraMart's Conditions of Use and Privacy Notice.
          </p>

          <div className="border-t border-neutral-200 mt-4 pt-4 text-xs">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline hover:text-primary-dark font-bold">
              Sign in &gt;
            </Link>
          </div>
        </motion.div>
      </div>
    </AuthLayout>
  );
};

export default RegisterPage;
