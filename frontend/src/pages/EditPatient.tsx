import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '../utils/api';
import { ArrowLeft } from 'lucide-react';

interface PatientForm {
  full_name: string;
  age: number;
  gender: string;
  phone_number: string;
  address: string;
  blood_group: string;
  weight: number;
  bp: string;
  amount: number;
  medicine_note: string;
  medical_history: string;
}

const EditPatient = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<PatientForm>();

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      const data = await api.getPatient(id!);
      if (data.success) {
        const patient = data.patient;
        setValue('full_name', patient.full_name);
        setValue('age', patient.age);
        setValue('gender', patient.gender);
        setValue('phone_number', patient.phone_number);
        setValue('address', patient.address || '');
        setValue('blood_group', patient.blood_group || '');
        setValue('weight', patient.weight || '');
        setValue('amount', patient.amount || '');
        setValue('bp', patient.bp || '');
        setValue('medicine_note', patient.medicine_note || '');
        setValue('medical_history', patient.medical_history || '');
      }
    } catch (error) {
      console.error('Failed to fetch patient:', error);
      alert('Failed to fetch patient');
      navigate('/patients');
    } finally {
      setIsFetching(false);
    }
  };

  const onSubmit = async (data: PatientForm) => {
    setIsLoading(true);
    try {
      const response = await api.updatePatient(id!, data);
      if (response.success) {
        navigate(`/patients/${id}`);
      }
    } catch (error) {
      console.error('Failed to update patient:', error);
      alert('Failed to update patient');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return <div className="text-gray-600">Loading...</div>;
  }

  return (
    <div>
      <button
        onClick={() => navigate(`/patients/${id}`)}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Patient
      </button>

      <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Patient</h1>

      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                {...register('full_name', { required: 'Full name is required' })}
                className="input-field"
                placeholder="Enter full name"
              />
              {errors.full_name && (
                <p className="text-red-600 text-sm mt-1">{errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age *
              </label>
              <input
                type="number"
                {...register('age', { required: 'Age is required', min: 0 })}
                className="input-field"
                placeholder="Enter age"
              />
              {errors.age && (
                <p className="text-red-600 text-sm mt-1">{errors.age.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender *
              </label>
              <select {...register('gender', { required: 'Gender is required' })} className="input-field">
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && (
                <p className="text-red-600 text-sm mt-1">{errors.gender.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                {...register('phone_number', { required: 'Phone number is required' })}
                className="input-field"
                placeholder="Enter phone number"
              />
              {errors.phone_number && (
                <p className="text-red-600 text-sm mt-1">{errors.phone_number.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Group
              </label>
              <select {...register('blood_group')} className="input-field">
                <option value="">Select blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                {...register('weight', { min: 0 })}
                className="input-field"
                placeholder="Enter weight"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                {...register('amount', { min: 0 })}
                className="input-field"
                placeholder="Enter amount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Pressure
              </label>
              <input
                {...register('bp')}
                className="input-field"
                placeholder="e.g. 120/80"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Medicine / Notes
              </label>
              <textarea
                {...register('medicine_note')}
                rows={3}
                className="input-field"
                placeholder="Enter current medicine or notes"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <input
                {...register('address')}
                className="input-field"
                placeholder="Enter address"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medical History
              </label>
              <textarea
                {...register('medical_history')}
                rows={4}
                className="input-field"
                placeholder="Enter medical history"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(`/patients/${id}`)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50"
            >
              {isLoading ? 'Updating...' : 'Update Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPatient;
