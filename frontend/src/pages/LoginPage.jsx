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

const LoginPage = () => {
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
      dispatch(loginSuccess(data));
      toast.success(`Welcome back, ${data.user?.username}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid email or password');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center w-full max-w-sm space-y-6 font-sans select-none">
        
        {/* Brand logo */}
        <Link to="/" className="flex flex-col items-center pl-2">
          <span className="text-2xl font-black tracking-tight text-neutral-905 flex items-baseline">
            AURA<span className="text-primary font-normal">.</span>
          </span>
          <span className="text-[8px] text-neutral-500 font-bold uppercase tracking-widest leading-none">AI Powered</span>
        </Link>

        {/* Main Card login form */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full glass-card p-6 text-left"
        >
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4 uppercase">Sign In</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                Email
              </label>
              <input
                id="email-input"
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="you@example.com"
                className="w-full px-3 py-1.5 border border-neutral-400 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
              />
              {errors.email && <p className="text-lumina-burgundy text-[10px] mt-1 font-bold">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <label className="text-xs font-bold text-neutral-800">Password</label>
                <Link to="/about" className="text-[11px] text-primary hover:underline hover:text-primary-dark">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPw ? 'text' : 'password'}
                  {...register('password', { required: 'Password is required' })}
                  placeholder="Enter Password"
                  className="w-full px-3 py-1.5 pr-9 border border-neutral-400 rounded-[3px] text-xs text-neutral-900 focus:outline-none focus:border-primary shadow-sm placeholder-neutral-400"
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

            {/* Orange sign in button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-[11px] text-neutral-600 mt-4 leading-relaxed">
            By continuing, you agree to AuraMart's Conditions of Use and Privacy Notice.
          </p>
        </motion.div>

        {/* Separator line for "New to AuraMart?" */}
        <div className="w-full flex items-center justify-between py-2">
          <div className="flex-1 h-[1px] bg-neutral-350" />
          <span className="text-[11px] text-neutral-500 px-3 shrink-0">New to AuraMart?</span>
          <div className="flex-1 h-[1px] bg-neutral-350" />
        </div>

        {/* Gray register redirection button */}
        <Link
          to="/register"
          className="w-full btn-outline text-center"
        >
          Create your AuraMart account
        </Link>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
