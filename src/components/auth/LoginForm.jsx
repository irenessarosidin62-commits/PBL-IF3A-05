import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const roles = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Tata Usaha', label: 'Tata Usaha' },
  { value: 'KPS', label: 'Kepala Program Studi' },
  { value: 'Laboran', label: 'Laboran' },
  { value: 'Sekjur', label: 'Sekretaris Jurusan' },
  { value: 'Kajur', label: 'Kepala Jurusan' },
  { value: 'Dosen', label: 'Dosen' }
];

const LoginForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    role: '',
    nip: '',
    password: '',
    rememberMe: true
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.role) newErrors.role = 'Jenis user wajib dipilih.';
    if (!formData.nip) newErrors.nip = 'NIK / NIP wajib diisi.';
    if (!formData.password) newErrors.password = 'Kata sandi wajib diisi.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');

    const result = await login(formData.role, formData.nip, formData.password, formData.rememberMe);
    
    if (result.success) {
      const routeMap = {
        'Admin': '/admin',
        'Tata Usaha': '/tu',
        'KPS': '/kps',
        'Laboran': '/laboran',
        'Sekjur': '/sekjur',
        'Kajur': '/kajur',
        'Dosen': '/dosen'
      };
      navigate(routeMap[result.role] || '/');
    } else {
      setSubmitError(result.message);
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="mx-auto w-full rounded-[20px] bg-white p-6 text-ink shadow-[0_20px_50px_rgba(3,16,43,0.22)] sm:p-8">
      <h2 className="mb-2 text-[22px] font-bold leading-tight tracking-tight text-[#10264B] sm:text-[24px]">Selamat datang di SIAP–PBM</h2>
      <p className="mb-4 text-[14px] text-slate">Masuk dengan akun NIK/NIP Polibatam Anda.</p>

      {submitError && (
        <div className="mb-4 rounded-lg border border-danger/20 bg-danger/10 p-3 text-sm font-semibold text-danger">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Select */}
        <div>
          <label className="mb-2 block text-[14px] font-semibold text-ink">Pilih jenis user</label>
          <div className="relative">
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className={`h-[48px] w-full appearance-none rounded-[10px] border bg-white pl-4 pr-10 text-[14px] text-ink transition-shadow focus:border-royal-blue focus:outline-none focus:ring-[3px] focus:ring-focus-ring ${errors.role ? 'border-danger' : 'border-line'}`}
            >
              <option value="" disabled>Pilih jenis user</option>
              {roles.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate" />
          </div>
          {errors.role && <p className="mt-2 text-xs font-medium text-danger">{errors.role}</p>}
        </div>

        {/* NIK / NIP */}
        <div>
          <label className="mb-2 block text-[14px] font-semibold text-ink">NIK / NIP / akun SSO Polibatam</label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <User size={18} className="text-slate" />
            </div>
            <input
              type="text"
              name="nip"
              placeholder="Masukkan NIK / NIP"
              value={formData.nip}
              onChange={handleChange}
              className={`h-[48px] w-full rounded-[10px] border bg-white pl-12 pr-4 text-[14px] text-ink transition-shadow placeholder:text-[#8491A5] focus:border-royal-blue focus:outline-none focus:ring-[3px] focus:ring-focus-ring ${errors.nip ? 'border-danger' : 'border-line'}`}
            />
          </div>
          {errors.nip && <p className="mt-2 text-xs font-medium text-danger">{errors.nip}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="mb-2 block text-[14px] font-semibold text-ink">Kata sandi</label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Lock size={18} className="text-slate" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Masukkan kata sandi"
              value={formData.password}
              onChange={handleChange}
              className={`h-[48px] w-full rounded-[10px] border bg-white pl-12 pr-12 text-[14px] text-ink transition-shadow placeholder:text-[#8491A5] focus:border-royal-blue focus:outline-none focus:ring-[3px] focus:ring-focus-ring ${errors.password ? 'border-danger' : 'border-line'}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="no-btn-lift absolute inset-y-0 right-0 flex items-center pr-4 text-slate transition-colors hover:text-ink cursor-pointer"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="mt-2 text-xs font-medium text-danger">{errors.password}</p>}
        </div>

        {/* Remember Me */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="rememberMe"
            name="rememberMe"
            checked={formData.rememberMe}
            onChange={handleChange}
            className="h-4 w-4 rounded border-line bg-white text-royal-blue focus:ring-royal-blue focus:ring-offset-0"
          />
          <label htmlFor="rememberMe" className="text-[14px] font-medium text-slate">
            Ingat sesi saya
          </label>
        </div>

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`h-[48px] w-full rounded-[10px] bg-amber text-[15px] font-bold text-amber-ink transition-all hover:bg-[#FFBA3D] cursor-pointer ${isSubmitting ? 'cursor-not-allowed opacity-70' : ''}`}
          >
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </button>
          <div className="mt-4 text-right">
            <a href="#" className="text-[14px] font-semibold text-royal-blue transition-colors hover:text-navy">
              Reset kata sandi
            </a>
          </div>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
