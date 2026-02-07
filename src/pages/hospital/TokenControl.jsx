import { useState, useEffect } from 'react';
import { sessionAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { ArrowRight, StopCircle, RefreshCw, Users, Clock } from 'lucide-react';

// Mock active sessions
const mockSessions = [
  { sessionId: 101, doctorName: 'Dr. Rajesh Kumar', session: 'MORNING', currentToken: 12, maxToken: 30, status: 'ACTIVE' },
  { sessionId: 102, doctorName: 'Dr. Priya Sharma', session: 'MORNING', currentToken: 8, maxToken: 20, status: 'ACTIVE' },
];

const TokenControl = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    // In real app, fetch active sessions for this hospital
    setSessions(mockSessions);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (selectedSession) {
      const session = sessions.find((s) => s.sessionId === parseInt(selectedSession));
      setSessionData(session);
    } else {
      setSessionData(null);
    }
  }, [selectedSession, sessions]);

  const handleNextToken = async () => {
    if (!sessionData) return;

    setActionLoading(true);
    try {
      await sessionAPI.nextToken(sessionData.sessionId);
      // Update local state
      setSessions(sessions.map((s) =>
        s.sessionId === sessionData.sessionId
          ? { ...s, currentToken: Math.min(s.currentToken + 1, s.maxToken) }
          : s
      ));
    } catch (error) {
      // Mock update
      setSessions(sessions.map((s) =>
        s.sessionId === sessionData.sessionId
          ? { ...s, currentToken: Math.min(s.currentToken + 1, s.maxToken) }
          : s
      ));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseSession = async () => {
    if (!sessionData) return;

    setActionLoading(true);
    try {
      await sessionAPI.close(sessionData.sessionId);
      setSessions(sessions.map((s) =>
        s.sessionId === sessionData.sessionId
          ? { ...s, status: 'CLOSED' }
          : s
      ));
    } catch (error) {
      setSessions(sessions.map((s) =>
        s.sessionId === sessionData.sessionId
          ? { ...s, status: 'CLOSED' }
          : s
      ));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading sessions..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Token Control</h1>
        <p className="text-muted-foreground mt-1">Manage active session tokens</p>
      </div>

      {/* Session Selector */}
      <Card>
        <CardContent className="py-4">
          <Select
            label="Select Active Session"
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            options={sessions.map((s) => ({
              value: s.sessionId.toString(),
              label: `${s.doctorName} - ${s.session} (Token: ${s.currentToken}/${s.maxToken})`,
            }))}
            placeholder="Choose a session to manage"
          />
        </CardContent>
      </Card>

      {sessionData && (
        <>
          {/* Token Display */}
          <Card>
            <CardContent className="text-center py-8">
              <div className="flex justify-center gap-2 mb-4">
                <Badge variant={sessionData.status === 'ACTIVE' ? 'success' : 'default'}>
                  {sessionData.status}
                </Badge>
                {sessionData.status === 'ACTIVE' && <div className="pulse-dot" />}
              </div>

              <p className="text-sm text-muted-foreground mb-2">{sessionData.doctorName}</p>
              <p className="text-sm text-muted-foreground mb-4">
                {sessionData.session === 'MORNING' ? '🌅 Morning Session' : '🌙 Evening Session'}
              </p>

              <p className="text-sm text-muted-foreground mb-2">Currently Serving</p>
              <p className="token-display mb-2">{sessionData.currentToken}</p>
              <p className="text-muted-foreground">of {sessionData.maxToken} tokens</p>
            </CardContent>
          </Card>

          {/* Progress */}
          <Card>
            <CardContent className="py-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Session Progress</span>
                <span className="font-medium text-foreground">
                  {Math.round((sessionData.currentToken / sessionData.maxToken) * 100)}%
                </span>
              </div>
              <div className="h-4 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${(sessionData.currentToken / sessionData.maxToken) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          {sessionData.status === 'ACTIVE' && (
            <div className="grid grid-cols-2 gap-4">
              <Button
                fullWidth
                size="large"
                loading={actionLoading}
                disabled={sessionData.currentToken >= sessionData.maxToken}
                onClick={handleNextToken}
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                Next Token
              </Button>
              <Button
                variant="danger"
                fullWidth
                size="large"
                loading={actionLoading}
                onClick={handleCloseSession}
              >
                <StopCircle className="w-5 h-5 mr-2" />
                Close Session
              </Button>
            </div>
          )}

          {sessionData.status === 'CLOSED' && (
            <Card>
              <CardContent className="text-center py-6">
                <StopCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">This session has been closed</p>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!selectedSession && (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Select an active session to manage tokens</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TokenControl;
