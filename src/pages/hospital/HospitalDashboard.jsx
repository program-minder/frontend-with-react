import { useNavigate } from 'react-router-dom';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import { Users, Play, Ticket, TrendingUp, Calendar, Clock } from 'lucide-react';

const HospitalDashboard = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Active Doctors', value: '12', icon: Users, color: 'text-primary' },
    { label: 'Today\'s Sessions', value: '8', icon: Play, color: 'text-success' },
    { label: 'Tokens Served', value: '156', icon: Ticket, color: 'text-warning' },
    { label: 'Avg Wait Time', value: '12 min', icon: Clock, color: 'text-accent' },
  ];

  const quickActions = [
    { title: 'Manage Doctors', description: 'Add or edit doctor profiles', icon: Users, path: '/hospital/doctors' },
    { title: 'Start Session', description: 'Begin a new consultation session', icon: Play, path: '/hospital/sessions' },
    { title: 'Token Control', description: 'Manage live token queue', icon: Ticket, path: '/hospital/tokens' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Hospital Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your hospital operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 py-4">
              <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-display font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Card
              key={action.title}
              hover
              onClick={() => navigate(action.path)}
              className="cursor-pointer"
            >
              <CardContent className="py-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <action.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg mb-1">{action.title}</CardTitle>
                <CardDescription>{action.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Today's Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Today's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { doctor: 'Dr. Rajesh Kumar', session: 'Morning', status: 'Active', tokens: '12/30' },
              { doctor: 'Dr. Priya Sharma', session: 'Morning', status: 'Completed', tokens: '25/25' },
              { doctor: 'Dr. Amit Patel', session: 'Evening', status: 'Scheduled', tokens: '0/30' },
            ].map((schedule, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-foreground">{schedule.doctor}</p>
                  <p className="text-sm text-muted-foreground">{schedule.session} Session</p>
                </div>
                <div className="text-right">
                  <span className={`
                    text-sm font-medium px-2 py-1 rounded-full
                    ${schedule.status === 'Active' ? 'bg-success/10 text-success' : ''}
                    ${schedule.status === 'Completed' ? 'bg-muted text-muted-foreground' : ''}
                    ${schedule.status === 'Scheduled' ? 'bg-primary/10 text-primary' : ''}
                  `}>
                    {schedule.status}
                  </span>
                  <p className="text-sm text-muted-foreground mt-1">{schedule.tokens}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalDashboard;
