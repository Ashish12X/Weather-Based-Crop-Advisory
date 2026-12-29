import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo.jsx';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { extractErrorMessage, extractFieldErrors } from '../services/api.js';

export function AdminLoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.email.trim()) next.email = 'Administrator email is required.';
    if (!form.password) next.password = 'Password is required.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        expectedRole: 'admin',
      });
      toast.success('Signed in to Administrator Console.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrors(extractFieldErrors(err));
      setFormError(extractErrorMessage(err, 'Invalid administrator credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" subtitle />
          <div className="inline-flex items-center gap-1.5 mt-6 px-3 py-1 rounded-full bg-earth-50 border border-earth-200 text-xs font-semibold text-earth-600">
            <ShieldCheck className="w-3.5 h-3.5" />
            Restricted Administration Portal
          </div>
          <h1 className="text-2xl font-display font-bold text-ink mt-3">
            Administrator Sign In
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Manage crops, advisory rules, thresholds, and farmer records.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-7">
          {formError && (
            <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Administrator Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter administrator password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
            />
            <Button type="submit" loading={submitting} className="w-full">
              Sign In as Admin
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-border text-center text-xs text-ink-muted">
            Are you a farmer?{' '}
            <Link to="/login" className="font-semibold text-brand-700 hover:underline">
              Go to Farmer Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
