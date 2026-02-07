import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/axios';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import { Phone, Shield, Activity } from 'lucide-react';

// Mock data for demo
const mockUsers = {
  '9876543210': { role: 'PATIENT', id: 1, name: 'John Patient', phone: '9876543210' },
  '9876543211': { role: 'HOSPITAL', id: 5, name: 'City Hospital', phone: '9876543211' },
  '9876543212': { role: 'ADMIN', id: 1, name: 'Admin User', phone: '9876543212' },
};

const LoginPage = () => {
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Try real API first, fallback to mock
      await authAPI.sendOtp(phone);
      setStep('otp');
    } catch (err) {
      // Mock success for demo
      console.log('Using mock OTP flow');
      setStep('otp');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Try real API first
      const response = await authAPI.verifyOtp(phone, otp);
      const { token, user } = response.data;
      login(user, token);
      redirectByRole(user.role);
    } catch (err) {
      // Mock verification for demo (accept any 6-digit OTP)
      const mockUser = mockUsers[phone] || {
        role: 'PATIENT',
        id: Math.floor(Math.random() * 1000),
        name: 'New Patient',
        phone: phone,
      };
      const mockToken = 'mock_jwt_token_' + Date.now();
      login(mockUser, mockToken);
      redirectByRole(mockUser.role);
    } finally {
      setLoading(false);
    }
  };

  const redirectByRole = (role) => {
    switch (role) {
      case 'PATIENT':
        navigate('/patient');
        break;
      case 'HOSPITAL':
        navigate('/hospital');
        break;
      case 'ADMIN':
        navigate('/admin');
        break;
      default:
        navigate('/patient');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Activity className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">MediTrack</h1>
          <p className="text-muted-foreground mt-2">Hospital Appointment & Token Tracking</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{step === 'phone' ? 'Login to your account' : 'Verify OTP'}</CardTitle>
            <CardDescription>
              {step === 'phone'
                ? 'Enter your phone number to receive an OTP'
                : `We've sent a 6-digit code to +91 ${phone}`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {step === 'phone' ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="Enter 10-digit phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  error={error}
                  required
                />
                <Button type="submit" loading={loading} fullWidth>
                  <Phone className="w-4 h-4 mr-2" />
                  Send OTP
                </Button>

                {/* Demo credentials */}
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-2">Demo Accounts:</p>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p><code className="bg-background px-1 rounded">9876543210</code> - Patient</p>
                    <p><code className="bg-background px-1 rounded">9876543211</code> - Hospital</p>
                    <p><code className="bg-background px-1 rounded">9876543212</code> - Admin</p>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <Input
                  label="OTP Code"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  error={error}
                  required
                />
                <Button type="submit" loading={loading} fullWidth>
                  <Shield className="w-4 h-4 mr-2" />
                  Verify & Login
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setOtp('');
                    setError('');
                  }}
                  className="w-full text-sm text-primary hover:underline"
                >
                  Change phone number
                </button>
                <p className="text-center text-xs text-muted-foreground">
                  Enter any 6-digit OTP for demo
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
