import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Users, Calendar, FileText, Activity, TrendingUp, UserPlus } from 'lucide-react';

interface DashboardStats {
  totalPatients: number;
  todayVisits: number;
  totalVisits: number;
  totalReports: number;
  visitsThisMonth: number;
  newPatientsThisMonth: number;
  recentPatients: any[];
  todayVisitsList: any[];
  patientsByBloodGroup: any[];
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await api.getDashboardStats();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!stats) {
    return <div className="text-gray-600">Failed to load dashboard data</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card
          title="Total Patients"
          value={stats.totalPatients}
          icon={<Users className="w-6 h-6" />}
          color="primary"
        />
        <Card
          title="Today's Visits"
          value={stats.todayVisits}
          icon={<Calendar className="w-6 h-6" />}
          color="medical"
        />
        <Card
          title="Total Visits"
          value={stats.totalVisits}
          icon={<Activity className="w-6 h-6" />}
          color="blue"
        />
        <Card
          title="Total Reports"
          value={stats.totalReports}
          icon={<FileText className="w-6 h-6" />}
          color="orange"
        />
        <Card
          title="Visits This Month"
          value={stats.visitsThisMonth}
          icon={<TrendingUp className="w-6 h-6" />}
          color="green"
        />
        <Card
          title="New Patients This Month"
          value={stats.newPatientsThisMonth}
          icon={<UserPlus className="w-6 h-6" />}
          color="primary"
        />
      </div>

      {/* Recent Patients */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Patients</h2>
          {stats.recentPatients.length === 0 ? (
            <p className="text-gray-500">No patients yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{patient.full_name}</p>
                    <p className="text-sm text-gray-600">{patient.phone_number}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(patient.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Visits */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Today's Visits</h2>
          {stats.todayVisitsList.length === 0 ? (
            <p className="text-gray-500">No visits today</p>
          ) : (
            <div className="space-y-3">
              {stats.todayVisitsList.map((visit) => (
                <div
                  key={visit.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{visit.full_name}</p>
                    <p className="text-sm text-gray-600">{visit.diagnosis || 'No diagnosis'}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(visit.visit_date).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Blood Group Distribution */}
      {stats.patientsByBloodGroup.length > 0 && (
        <div className="card mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Patients by Blood Group</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.patientsByBloodGroup.map((bg) => (
              <div key={bg.blood_group} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-primary-600">{bg.blood_group}</p>
                <p className="text-sm text-gray-600">{bg.count} patients</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
