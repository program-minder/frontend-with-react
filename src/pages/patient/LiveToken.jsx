import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionAPI } from '../../api/axios';
import Card, { CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { ArrowLeft, Bell, Clock, RefreshCw } from 'lucide-react';

const LiveToken = () => {
  const { sessionId, token } = useParams();
  const navigate = useNavigate();
  const myToken = parseInt(token);

  const [status, setStatus] = useState({
    currentToken: 0,
    maxToken: 30,
    status: 'ACTIVE',
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const fetchStatus = async () => {
    try {
      const response = await sessionAPI.getStatus(sessionId);
      setStatus(response.data);
    } catch (error) {
      // Mock data with progressive token
      setStatus((prev) => ({
        currentToken: Math.min(prev.currentToken + (Math.random() > 0.7 ? 1 : 0), myToken),
        maxToken: 30,
        status: 'ACTIVE',
      }));
    }
    setLoading(false);
    setLastUpdated(new Date());
  };

  const tokensAhead = Math.max(0, myToken - status.currentToken);
  const estimatedWait = tokensAhead * 5; // 5 mins per token

  const getStatusBadge = () => {
    switch (status.status) {
      case 'ACTIVE':
        return <Badge variant="success">Active</Badge>;
      case 'PAUSED':
        return <Badge variant="warning">Paused</Badge>;
      case 'CLOSED':
        return <Badge variant="default">Closed</Badge>;
      default:
        return <Badge>{status.status}</Badge>;
    }
  };

  const isYourTurn = status.currentToken === myToken;
  const isPassed = status.currentToken > myToken;

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="small" onClick={() => navigate('/patient')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-xl font-display font-bold text-foreground">Live Token Tracking</h1>
      </div>

      {/* Status Banner */}
      {isYourTurn && (
        <div className="mb-6 p-4 bg-success/10 border border-success/30 rounded-xl animate-pulse">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-success" />
            <div>
              <p className="font-semibold text-success">It's Your Turn!</p>
              <p className="text-sm text-success/80">Please proceed to the consultation room</p>
            </div>
          </div>
        </div>
      )}

      {isPassed && (
        <div className="mb-6 p-4 bg-warning/10 border border-warning/30 rounded-xl">
          <p className="font-semibold text-warning">Your token has been called</p>
          <p className="text-sm text-warning/80">Please check with the front desk</p>
        </div>
      )}

      {/* Token Display */}
      <Card className="mb-6">
        <CardContent className="text-center py-8">
          <div className="flex justify-center gap-2 mb-4">
            {getStatusBadge()}
            <div className="pulse-dot" />
          </div>

          <p className="text-sm text-muted-foreground mb-2">Currently Serving</p>
          <p className="token-display mb-8">{status.currentToken}</p>

          <div className="h-px bg-border my-6" />

          <p className="text-sm text-muted-foreground mb-2">Your Token</p>
          <p className="text-5xl font-bold text-foreground">{myToken}</p>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-1">Tokens Ahead</p>
            <p className="text-2xl font-bold text-foreground">{tokensAhead}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-1">Est. Wait Time</p>
            <p className="text-2xl font-bold text-foreground">{estimatedWait} min</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Session Progress</span>
            <span className="font-medium text-foreground">
              {status.currentToken} / {status.maxToken}
            </span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(status.currentToken / status.maxToken) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Last Updated */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <RefreshCw className="w-4 h-4" />
        <span>
          Last updated: {lastUpdated.toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
};

export default LiveToken;
