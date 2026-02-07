import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import Badge from '../../components/Badge';
import { User, Clock, Calendar, ArrowLeft, Stethoscope } from 'lucide-react';

// Mock doctors data
const mockDoctors = {
  1: [
    { id: 1, name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist', morningTokenLimit: 30, eveningTokenLimit: 25, sessionId: 101 },
    { id: 2, name: 'Dr. Priya Sharma', specialization: 'Neurologist', morningTokenLimit: 20, eveningTokenLimit: 20, sessionId: 102 },
    { id: 3, name: 'Dr. Amit Patel', specialization: 'Orthopedic', morningTokenLimit: 25, eveningTokenLimit: 25, sessionId: 103 },
  ],
  2: [
    { id: 4, name: 'Dr. Sneha Gupta', specialization: 'Pediatrician', morningTokenLimit: 35, eveningTokenLimit: 30, sessionId: 104 },
    { id: 5, name: 'Dr. Vikram Singh', specialization: 'Dermatologist', morningTokenLimit: 25, eveningTokenLimit: 20, sessionId: 105 },
  ],
  3: [
    { id: 6, name: 'Dr. Meera Nair', specialization: 'ENT Specialist', morningTokenLimit: 30, eveningTokenLimit: 25, sessionId: 106 },
    { id: 7, name: 'Dr. Arjun Reddy', specialization: 'Ophthalmologist', morningTokenLimit: 20, eveningTokenLimit: 20, sessionId: 107 },
  ],
  4: [
    { id: 8, name: 'Dr. Suresh Menon', specialization: 'Cardiac Surgeon', morningTokenLimit: 15, eveningTokenLimit: 10, sessionId: 108 },
  ],
};

const DoctorList = () => {
  const { hospitalId } = useParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctors();
  }, [hospitalId]);

  const fetchDoctors = async () => {
    try {
      const response = await doctorAPI.getByHospital(hospitalId);
      setDoctors(response.data);
    } catch (error) {
      console.log('Using mock doctor data');
      setDoctors(mockDoctors[hospitalId] || []);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading doctors..." />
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
          <h1 className="text-2xl font-display font-bold text-foreground">Select a Doctor</h1>
          <p className="text-muted-foreground mt-1">Choose your preferred doctor and session</p>
        </div>
      </div>

      {/* Doctors Grid */}
      {doctors.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Stethoscope className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No doctors available at this hospital</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <Card key={doctor.id} hover>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{doctor.name}</CardTitle>
                    <Badge variant="primary" className="mt-2">
                      {doctor.specialization}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-warning" />
                      <span className="text-sm font-medium">Morning</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {doctor.morningTokenLimit} tokens
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">Evening</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {doctor.eveningTokenLimit} tokens
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  fullWidth
                  onClick={() => navigate(`/patient/book/${doctor.id}`, { state: { doctor } })}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Book Appointment
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorList;
