import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import { ArrowLeft, Plus, Edit, Trash2, FileText, Upload, Download } from 'lucide-react';
import { useForm } from 'react-hook-form';

interface Visit {
  id: number;
  symptoms: string;
  diagnosis: string;
  prescription: string;
  notes: string;
  visit_date: string;
}

interface Report {
  id: number;
  file_name: string;
  file_type: string;
  uploaded_at: string;
}

const PatientDetails = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState<any>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [patientData, visitsData, reportsData] = await Promise.all([
        api.getPatient(id!),
        api.getPatientVisits(id!),
        api.getPatientReports(id!),
      ]);

      if (patientData.success) setPatient(patientData.patient);
      if (visitsData.success) setVisits(visitsData.visits);
      if (reportsData.success) setReports(reportsData.reports);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddVisit = async (data: any) => {
    try {
      const response = await api.createVisit({
        ...data,
        patient_id: id,
        visit_date: new Date().toISOString(),
      });
      if (response.success) {
        setShowVisitModal(false);
        reset();
        fetchData();
      }
    } catch (error) {
      console.error('Failed to add visit:', error);
      alert('Failed to add visit');
    }
  };

  const handleUploadReport = async () => {
    if (!selectedFile) return;

    try {
      const response = await api.uploadReport(id!, selectedFile);
      if (response.success) {
        setShowReportModal(false);
        setSelectedFile(null);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to upload report:', error);
      alert('Failed to upload report');
    }
  };

  const handleDeleteVisit = async (visitId: number) => {
    if (!window.confirm('Are you sure you want to delete this visit?')) return;

    try {
      const response = await api.deleteVisit(visitId.toString());
      if (response.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to delete visit:', error);
      alert('Failed to delete visit');
    }
  };

  const handleDeleteReport = async (reportId: number) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;

    try {
      const response = await api.deleteReport(reportId.toString());
      if (response.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to delete report:', error);
      alert('Failed to delete report');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!patient) {
    return <div className="text-gray-600">Patient not found</div>;
  }

  return (
    <div>
      <Link
        to="/patients"
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Patients
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{patient.full_name}</h1>
        <Link to={`/patients/${id}/edit`} className="btn-primary flex items-center">
          <Edit className="w-5 h-5 mr-2" />
          Edit Patient
        </Link>
      </div>

      {/* Patient Info */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Patient Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Age</p>
            <p className="font-medium text-gray-900">{patient.age}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Gender</p>
            <p className="font-medium text-gray-900">{patient.gender}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Phone</p>
            <p className="font-medium text-gray-900">{patient.phone_number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Blood Group</p>
            <p className="font-medium text-gray-900">{patient.blood_group || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Weight</p>
            <p className="font-medium text-gray-900">{patient.weight ? `${patient.weight} kg` : '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Amount</p>
            <p className="font-medium text-gray-900">{patient.amount != null ? `${patient.amount}` : '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Blood Pressure</p>
            <p className="font-medium text-gray-900">{patient.bp || '-'}</p>
          </div>
          <div className="md:col-span-3">
            <p className="text-sm text-gray-600">Current Medicine / Notes</p>
            <p className="font-medium text-gray-900">{patient.medicine_note || '-'}</p>
          </div>
          <div className="md:col-span-3">
            <p className="text-sm text-gray-600">Address</p>
            <p className="font-medium text-gray-900">{patient.address || '-'}</p>
          </div>
          <div className="md:col-span-3">
            <p className="text-sm text-gray-600">Medical History</p>
            <p className="font-medium text-gray-900">{patient.medical_history || '-'}</p>
          </div>
        </div>
      </div>

      {/* Visits */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Visit History</h2>
          <button
            onClick={() => setShowVisitModal(true)}
            className="btn-primary flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Visit
          </button>
        </div>

        {visits.length === 0 ? (
          <p className="text-gray-500">No visits recorded</p>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => (
              <div key={visit.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-2">
                      {new Date(visit.visit_date).toLocaleString()}
                    </p>
                    {visit.symptoms && (
                      <p className="mb-2">
                        <span className="font-medium">Symptoms:</span> {visit.symptoms}
                      </p>
                    )}
                    {visit.diagnosis && (
                      <p className="mb-2">
                        <span className="font-medium">Diagnosis:</span> {visit.diagnosis}
                      </p>
                    )}
                    {visit.prescription && (
                      <p className="mb-2">
                        <span className="font-medium">Prescription:</span> {visit.prescription}
                      </p>
                    )}
                    {visit.notes && (
                      <p>
                        <span className="font-medium">Notes:</span> {visit.notes}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteVisit(visit.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reports */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Reports & Documents</h2>
          <button
            onClick={() => setShowReportModal(true)}
            className="btn-primary flex items-center"
          >
            <Upload className="w-5 h-5 mr-2" />
            Upload Report
          </button>
        </div>

        {reports.length === 0 ? (
          <p className="text-gray-500">No reports uploaded</p>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center">
                  <FileText className="w-5 h-5 text-primary-600 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">{report.file_name}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(report.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteReport(report.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Visit Modal */}
      <Modal
        isOpen={showVisitModal}
        onClose={() => {
          setShowVisitModal(false);
          reset();
        }}
        title="Add New Visit"
      >
        <form onSubmit={handleSubmit(handleAddVisit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Symptoms
            </label>
            <textarea {...register('symptoms')} rows={3} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Diagnosis
            </label>
            <textarea {...register('diagnosis')} rows={3} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prescription
            </label>
            <textarea {...register('prescription')} rows={3} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea {...register('notes')} rows={2} className="input-field" />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                setShowVisitModal(false);
                reset();
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Visit
            </button>
          </div>
        </form>
      </Modal>

      {/* Upload Report Modal */}
      <Modal
        isOpen={showReportModal}
        onClose={() => {
          setShowReportModal(false);
          setSelectedFile(null);
        }}
        title="Upload Report"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select File (PDF, JPG, PNG)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="input-field"
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              onClick={() => {
                setShowReportModal(false);
                setSelectedFile(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleUploadReport}
              disabled={!selectedFile}
              className="btn-primary disabled:opacity-50"
            >
              Upload
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PatientDetails;
