import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/Card';
import Button from '../../components/Button';
import Select from '../../components/Select';
import Input from '../../components/Input';
import { ArrowLeft, Calendar, Clock, CheckCircle, Ticket } from 'lucide-react';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const doctor = location.state?.doctor || {
    id: doctorId,
    name: 'Dr. Rajesh Kumar',
    specialization: 'Cardiologist',
    morningTokenLimit: 30,
    eveningTokenLimit: 25,
    sessionId: 101,
  };

  const [session, setSession] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [tokenNumber, setTokenNumber] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const validateForm = () => {
    const newErrors = {};
    if (!patientName.trim()) {
      newErrors.patientName = 'Patient name is required';
    }
    if (!patientAge) {
      newErrors.patientAge = 'Patient age is required';
    } else if (parseInt(patientAge) < 1 || parseInt(patientAge) > 150) {
      newErrors.patientAge = 'Please enter a valid age';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBook = async () => {
    if (!session) return;
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await appointmentAPI.book({
        patientId: user?.id || 1,
        doctorId: parseInt(doctorId),
        sessionId: doctor.sessionId,
        patientName: patientName.trim(),
        patientAge: parseInt(patientAge),
      });
      setTokenNumber(response.data.tokenNumber);
      setSessionId(response.data.sessionId);
      setBooked(true);
    } catch (error) {
      // Mock response
      const mockToken = Math.floor(Math.random() * 20) + 1;
      setTokenNumber(mockToken);
      setSessionId(doctor.sessionId);
      setBooked(true);
    } finally {
      setLoading(false);
    }
  };

  if (booked) {
    return (
      <div className="max-w-lg mx-auto animate-fade-in">
        <Card>
          <CardContent className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Appointment Booked!
            </h2>
            <p className="text-muted-foreground mb-6">
              Your appointment with {doctor.name} has been confirmed
            </p>

            <div className="bg-muted rounded-xl p-6 mb-6">
              <p className="text-sm text-muted-foreground mb-2">Your Token Number</p>
              <p className="token-display">{tokenNumber}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {session === 'MORNING' ? 'Morning Session' : 'Evening Session'}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                fullWidth
                onClick={() => navigate(`/patient/track/${sessionId}/${tokenNumber}`)}
              >
                <Ticket className="w-4 h-4 mr-2" />
                Track Token Live
              </Button>
              <Button variant="outline" fullWidth onClick={() => navigate('/patient')}>
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="small" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Book Appointment</CardTitle>
          <CardDescription>
            Select your preferred session with {doctor.name}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Doctor Info */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-xl">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-semibold text-lg">
                {doctor.name?.charAt(4) || 'D'}
              </span>
            </div>
            <div>
              <p className="font-semibold text-foreground">{doctor.name}</p>
              <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
            </div>
          </div>

          {/* Session Selection */}
          <Select
            label="Select Session"
            value={session}
            onChange={(e) => setSession(e.target.value)}
            options={[
              { value: 'MORNING', label: `Morning (${doctor.morningTokenLimit} tokens available)` },
              { value: 'EVENING', label: `Evening (${doctor.eveningTokenLimit} tokens available)` },
            ]}
            placeholder="Choose a session"
            required
          />

          {session && (
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">
                  {session === 'MORNING' ? 'Morning Session' : 'Evening Session'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {session === 'MORNING' ? '9:00 AM - 1:00 PM' : '4:00 PM - 8:00 PM'}
              </p>
            </div>
          )}

          {/* Patient Details */}
          <Input
            label="Patient Name"
            type="text"
            placeholder="Enter patient name"
            value={patientName}
            onChange={(e) => {
              setPatientName(e.target.value);
              if (errors.patientName) setErrors(prev => ({ ...prev, patientName: '' }));
            }}
            error={errors.patientName}
            required
          />

          <Input
            label="Patient Age"
            type="number"
            placeholder="Enter patient age"
            value={patientAge}
            onChange={(e) => {
              setPatientAge(e.target.value);
              if (errors.patientAge) setErrors(prev => ({ ...prev, patientAge: '' }));
            }}
            error={errors.patientAge}
            required
            min="1"
            max="150"
          />
        </CardContent>

        <CardFooter>
          <Button
            fullWidth
            loading={loading}
            disabled={!session}
            onClick={handleBook}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Confirm Booking
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default BookAppointment;
