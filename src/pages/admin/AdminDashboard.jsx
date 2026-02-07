import { useState, useEffect } from 'react';
import { hospitalAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/Table';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { Building2, CheckCircle, Clock, MapPin, Phone } from 'lucide-react';

// Mock pending hospitals
const mockPendingHospitals = [
  {
    id: 101,
    name: 'New Hope Medical Center',
    address: '123 Hope Street, New District',
    phone: '+91 9876543220',
    registeredAt: '2024-01-15',
    documentsVerified: true,
  },
  {
    id: 102,
    name: 'Sunrise Healthcare',
    address: '456 Sunrise Road, East Zone',
    phone: '+91 9876543221',
    registeredAt: '2024-01-18',
    documentsVerified: false,
  },
  {
    id: 103,
    name: 'Metro Care Hospital',
    address: '789 Metro Avenue, Central',
    phone: '+91 9876543222',
    registeredAt: '2024-01-20',
    documentsVerified: true,
  },
];

const AdminDashboard = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(null);

  useEffect(() => {
    fetchPendingHospitals();
  }, []);

  const fetchPendingHospitals = async () => {
    try {
      const response = await hospitalAPI.getPending();
      setHospitals(response.data);
    } catch (error) {
      console.log('Using mock pending hospitals');
      setHospitals(mockPendingHospitals);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (hospitalId) => {
    setApproving(hospitalId);
    try {
      await hospitalAPI.approve(hospitalId);
      setHospitals(hospitals.filter((h) => h.id !== hospitalId));
    } catch (error) {
      // Mock approval
      setHospitals(hospitals.filter((h) => h.id !== hospitalId));
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading pending hospitals..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Review and approve hospital registrations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 py-4">
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{hospitals.length}</p>
              <p className="text-sm text-muted-foreground">Pending Approval</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-4">
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">24</p>
              <p className="text-sm text-muted-foreground">Approved Today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">156</p>
              <p className="text-sm text-muted-foreground">Total Hospitals</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Hospitals */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Hospital Approvals</CardTitle>
          <CardDescription>Review and approve new hospital registrations</CardDescription>
        </CardHeader>
        <CardContent>
          {hospitals.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 mx-auto text-success mb-4" />
              <p className="text-muted-foreground">All caught up! No pending approvals.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hospital</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hospitals.map((hospital) => (
                  <TableRow key={hospital.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{hospital.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {hospital.address}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Phone className="w-3 h-3" />
                        {hospital.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(hospital.registeredAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={hospital.documentsVerified ? 'success' : 'warning'}>
                        {hospital.documentsVerified ? 'Verified' : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="success"
                        size="small"
                        loading={approving === hospital.id}
                        onClick={() => handleApprove(hospital.id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
