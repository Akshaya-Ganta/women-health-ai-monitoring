'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

const API_BASE_URL = 'http://127.0.0.1:8000';

function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />;
}

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    patient_id: '',
    phone_number: '',
    name: '',
    user_category: 'adult',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFormIncomplete = useMemo(() => {
    return !formData.patient_id.trim() || !formData.phone_number.trim() || !formData.name.trim();
  }, [formData]);

  const validateForm = () => {
    const validationErrors = {};

    if (!formData.patient_id.trim()) {
      validationErrors.patient_id = 'Patient ID is required';
    }

    if (!formData.phone_number.trim()) {
      validationErrors.phone_number = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone_number)) {
      validationErrors.phone_number = 'Phone number must be exactly 10 digits';
    }

    if (!formData.name.trim()) {
      validationErrors.name = 'Full name is required';
    }

    if (!formData.user_category) {
      validationErrors.user_category = 'User category is required';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleInputChange = (field) => (event) => {
    const rawValue = event.target.value;
    const value = field === 'phone_number' ? rawValue.replace(/\D/g, '').slice(0, 10) : rawValue;

    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      // Registration request to backend service.
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload?.detail || 'Registration failed. Please try again.');
      }

      setSubmitSuccess('Registration successful. Redirecting to login...');
      setTimeout(() => {
        router.push('/');
      }, 900);
    } catch (error) {
      setSubmitError(error.message || 'Unable to register right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Patient Registration</h1>
          <p className="mt-1 text-sm text-slate-500">Create your women health monitoring account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="patient_id" className="mb-1.5 block text-sm font-medium text-slate-700">
              Patient ID
            </label>
            <input
              id="patient_id"
              type="text"
              value={formData.patient_id}
              onChange={handleInputChange('patient_id')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
              placeholder="Create patient ID"
            />
            {errors.patient_id ? <p className="mt-1 text-xs text-medicalAlertRed">{errors.patient_id}</p> : null}
          </div>

          <div>
            <label htmlFor="phone_number" className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone Number
            </label>
            <input
              id="phone_number"
              type="number"
              value={formData.phone_number}
              onChange={handleInputChange('phone_number')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
              placeholder="Enter 10-digit phone number"
            />
            {errors.phone_number ? <p className="mt-1 text-xs text-medicalAlertRed">{errors.phone_number}</p> : null}
          </div>

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange('name')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
              placeholder="Enter full name"
            />
            {errors.name ? <p className="mt-1 text-xs text-medicalAlertRed">{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="user_category" className="mb-1.5 block text-sm font-medium text-slate-700">
              User Category
            </label>
            <select
              id="user_category"
              value={formData.user_category}
              onChange={handleInputChange('user_category')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
            >
              <option value="adult">Adult</option>
              <option value="teen">Teen</option>
              <option value="preteens">Pre-Teen</option>
              <option value="pregnant">Pregnant Mother</option>
            </select>
            {errors.user_category ? <p className="mt-1 text-xs text-medicalAlertRed">{errors.user_category}</p> : null}
          </div>

          {submitError ? (
            <p className="rounded-lg border border-medicalAlertRed/40 bg-red-50 px-3 py-2 text-sm text-medicalAlertRed">
              {submitError}
            </p>
          ) : null}

          {submitSuccess ? (
            <p className="rounded-lg border border-medicalBlue/25 bg-medicalLightBlue px-3 py-2 text-sm text-medicalBlue">
              {submitSuccess}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isFormIncomplete || isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-medicalBlue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Spinner />
                Registering...
              </>
            ) : (
              'Register'
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link href="/" className="font-semibold text-medicalBlue transition hover:text-blue-800">
            Go to login
          </Link>
        </p>
      </div>
    </main>
  );
}
