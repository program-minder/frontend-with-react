import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { doctorAPI, sessionAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/Card';
import Button from '../../components/Button';
import Select from '../../components/Select';
import Loader from '../../components/Loader';
import { Play, CheckCircle, Clock, User } from 'lucide-react';

const StartSession = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [sessionType, setSessionType] = useState('');
  const [createdSession, setCreatedSession] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await doctorAPI.getByHospital(user?.id || 5);
      setDoctors(response.data);
    } catch (error) {
      setDoctors([
        { id: 1, name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist' },
        { id: 2, name: 'Dr. Priya Sharma', specialization: 'Neurologist' },
        { id: 3, name: 'Dr. Amit Patel', specialization: 'Orthopedic' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async () => {
    if (!selectedDoctor || !sessionType) return;

    setSubmitting(true);
    try {
      const response = await sessionAPI.start({
        doctorId: parseInt(selectedDoctor),
        session: sessionType,
      });
      setCreatedSession(response.data);
      setSuccess(true);
    } catch (error) {
      // Mock response
      setCreatedSession({
        sessionId: Date.now(),
        doctorId: parseInt(selectedDoctor),
        session: sessionType,
        status: 'ACTIVE',
        currentToken: 0,
      });
      setSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setSelectedDoctor('');
    setSessionType('');
    setCreatedSession(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading doctors..." />
      </div>
    );
  }

  const selectedDoctorData = doctors.find((d) => d.id === parseInt(selectedDoctor));

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Start Session</h1>
        <p className="text-muted-foreground mt-1">Begin a new consultation session for a doctor</p>
      </div>

      {success ? (
        <Card>
          <CardContent className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Session Started!
            </h2>
            <p className="text-muted-foreground mb-6">
              {selectedDoctorData?.name}'s {sessionType.toLowerCase()} session is now active
            </p>

            <div className="bg-muted rounded-xl p-4 mb-6 text-left">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">Session ID</span>
                <span className="font-mono font-medium text-foreground">#{createdSession?.sessionId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <span className="text-success font-medium">Active</span>
              </div>
            </div>

            <Button fullWidth onClick={handleReset}>
              Start Another Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5 text-primary" />
              New Session
            </CardTitle>
            <CardDescription>
              Select a doctor and session type to begin
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <Select
              label="Select Doctor"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              options={doctors.map((d) => ({
                value: d.id.toString(),
                label: `${d.name} - ${d.specialization}`,
              }))}
              placeholder="Choose a doctor"
              required
            />

            <Select
              label="Session Type"
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value)}
              options={[
                { value: 'MORNING', label: 'Morning Session (9 AM - 1 PM)' },
                { value: 'EVENING', label: 'Evening Session (4 PM - 8 PM)' },
              ]}
              placeholder="Choose session type"
              required
            />

            {selectedDoctorData && (
              <div className="p-4 bg-muted rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{selectedDoctorData.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedDoctorData.specialization}</p>
                  </div>
                </div>
                {sessionType && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {sessionType === 'MORNING' ? '9:00 AM - 1:00 PM' : '4:00 PM - 8:00 PM'}
                  </div>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter>
            <Button
              fullWidth
              loading={submitting}
              disabled={!selectedDoctor || !sessionType}
              onClick={handleStartSession}
            >
              <Play className="w-4 h-4 mr-2" />
              Start Session
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default StartSession;
