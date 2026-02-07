import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { doctorAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/Table';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { Plus, User, Edit, Trash2 } from 'lucide-react';

const DoctorManagement = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    morningTokenLimit: 30,
    eveningTokenLimit: 30,
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await doctorAPI.getByHospital(user?.id || 5);
      setDoctors(response.data);
    } catch (error) {
      // Mock data
      setDoctors([
        { id: 1, name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist', morningTokenLimit: 30, eveningTokenLimit: 25 },
        { id: 2, name: 'Dr. Priya Sharma', specialization: 'Neurologist', morningTokenLimit: 20, eveningTokenLimit: 20 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      await doctorAPI.create({
        hospitalId: user?.id || 5,
        ...formData,
      });
      await fetchDoctors();
      setShowForm(false);
      setFormData({ name: '', specialization: '', morningTokenLimit: 30, eveningTokenLimit: 30 });
    } catch (error) {
      // Mock add
      setDoctors([...doctors, { id: Date.now(), ...formData }]);
      setShowForm(false);
      setFormData({ name: '', specialization: '', morningTokenLimit: 30, eveningTokenLimit: 30 });
    } finally {
      setFormLoading(false);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Doctor Management</h1>
          <p className="text-muted-foreground mt-1">Add and manage doctors in your hospital</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Doctor
        </Button>
      </div>

      {/* Add Doctor Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Doctor</CardTitle>
            <CardDescription>Fill in the doctor's details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Doctor Name"
                  placeholder="e.g., Dr. Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <Input
                  label="Specialization"
                  placeholder="e.g., Cardiologist"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  required
                />
                <Input
                  label="Morning Token Limit"
                  type="number"
                  value={formData.morningTokenLimit}
                  onChange={(e) => setFormData({ ...formData, morningTokenLimit: parseInt(e.target.value) })}
                  required
                />
                <Input
                  label="Evening Token Limit"
                  type="number"
                  value={formData.eveningTokenLimit}
                  onChange={(e) => setFormData({ ...formData, eveningTokenLimit: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" loading={formLoading}>
                  Add Doctor
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Doctors Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Doctor</TableHead>
            <TableHead>Specialization</TableHead>
            <TableHead>Morning Limit</TableHead>
            <TableHead>Evening Limit</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {doctors.map((doctor) => (
            <TableRow key={doctor.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground">{doctor.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="primary">{doctor.specialization}</Badge>
              </TableCell>
              <TableCell>{doctor.morningTokenLimit}</TableCell>
              <TableCell>{doctor.eveningTokenLimit}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="small">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="small" className="text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DoctorManagement;
