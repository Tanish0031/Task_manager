import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { Alert, Spinner } from '../components/common';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'At least 6 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerError('');
    try {
      await signup(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Signup failed.');
    } finally { setLoading(false); }
  };

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: '' }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-surface-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-ink tracking-tight">TaskFlow</span>
          </div>
          <h1 className="text-2xl font-bold text-ink mb-1">Create your account</h1>
          <p className="text-sm text-ink-muted">Start managing tasks with your team</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {serverError && <Alert message={serverError} onDismiss={() => setServerError('')} />}

            {[
              { field: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'Jane Doe' },
              { field: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'jane@example.com' },
              { field: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: '••••••••' },
              { field: 'confirm', label: 'Confirm Password', type: 'password', icon: Lock, placeholder: '••••••••' },
            ].map(({ field, label, type, icon: Icon, placeholder }) => (
              <div key={field}>
                <label className="label">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-faint" />
                  <input
                    type={type} value={form[field]} onChange={set(field)}
                    className={`input pl-9 ${errors[field] ? 'border-red-400' : ''}`}
                    placeholder={placeholder}
                  />
                </div>
                {errors[field] && <p className="mt-1 text-xs text-red-500">{errors[field]}</p>}
              </div>
            ))}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? <Spinner size="sm" /> : (
                <><span>Create account</span><ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
