import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentAPI } from '../../api/axios';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/Table';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { ArrowLeft, Calendar, Eye } from 'lucide-react';

// Mock appointments
const mockAppointments = [
  {
    id: 1,
    doctorName: 'Dr. Rajesh Kumar',
    hospitalName: 'City General Hospital',
    specialization: 'Cardiologist',
    tokenNumber: 12,
    session: 'MORNING',
    status: 'COMPLETED',
    date: '2024-01-15',
  },
  {
    id: 2,
    doctorName: 'Dr. Priya Sharma',
    hospitalName: 'Apollo Healthcare',
    specialization: 'Neurologist',
    tokenNumber: 5,
    session: 'EVENING',
    status: 'SCHEDULED',
    date: '2024-01-20',
    sessionId: 102,
  },
  {
    id: 3,
    doctorName: 'Dr. Amit Patel',
    hospitalName: 'City General Hospital',
    specialization: 'Orthopedic',
    tokenNumber: 18,
    session: 'MORNING',
    status: 'CANCELLED',
    date: '2024-01-10',
  },
];

const AppointmentHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentAPI.getMyAppointments(user?.id || 1);
      setAppointments(response.data);
    } catch (error) {
      console.log('Using mock appointments');
      setAppointments(mockAppointments);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge variant="success">Completed</Badge>;
      case 'SCHEDULED':
        return <Badge variant="primary">Scheduled</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Cancelled</Badge>;
      case 'IN_PROGRESS':
        return <Badge variant="warning">In Progress</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading appointments..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="small" onClick={() => navigate('/patient')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">My Appointments</h1>
          <p className="text-muted-foreground mt-1">View your appointment history and track upcoming visits</p>
        </div>
      </div>

      {/* Table */}
      {appointments.length === 0 ? (
        <div className="card-healthcare text-center py-12">
          <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No appointments found</p>
          <Button className="mt-4" onClick={() => navigate('/patient')}>
            Book an Appointment
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Hospital</TableHead>
              <TableHead>Token</TableHead>
              <TableHead>Session</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((apt) => (
              <TableRow key={apt.id}>
                <TableCell className="font-medium text-foreground">
                  {new Date(apt.date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-foreground">{apt.doctorName}</p>
                    <p className="text-xs text-muted-foreground">{apt.specialization}</p>
                  </div>
                </TableCell>
                <TableCell>{apt.hospitalName}</TableCell>
                <TableCell>
                  <span className="font-semibold text-primary">#{apt.tokenNumber}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {apt.session === 'MORNING' ? '🌅 Morning' : '🌙 Evening'}
                  </Badge>
                </TableCell>
                <TableCell>{getStatusBadge(apt.status)}</TableCell>
                <TableCell>
                  {apt.status === 'SCHEDULED' && apt.sessionId && (
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={() => navigate(`/patient/track/${apt.sessionId}/${apt.tokenNumber}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Track
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default AppointmentHistory;
