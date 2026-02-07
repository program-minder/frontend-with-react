import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { hospitalAPI } from '../../api/axios';
import Card, { CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { Building2, MapPin, Phone, Users, ArrowRight, Search, MapPinned, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

// Mock data
const mockHospitals = [
  {
    id: 1,
    name: 'City General Hospital',
    address: '123 Main Street, Downtown',
    phone: '+91 9876543210',
    doctorCount: 25,
    specializations: ['Cardiology', 'Neurology', 'Orthopedics'],
  },
  {
    id: 2,
    name: 'Apollo Healthcare',
    address: '456 Park Avenue, Westside',
    phone: '+91 9876543211',
    doctorCount: 40,
    specializations: ['General Medicine', 'Pediatrics', 'Dermatology'],
  },
  {
    id: 3,
    name: 'Sunrise Medical Center',
    address: '789 Health Blvd, Eastend',
    phone: '+91 9876543212',
    doctorCount: 18,
    specializations: ['ENT', 'Ophthalmology', 'Dental'],
  },
  {
    id: 4,
    name: 'Metro Heart Institute',
    address: '321 Cardiac Lane, Central',
    phone: '+91 9876543213',
    doctorCount: 15,
    specializations: ['Cardiology', 'Cardiac Surgery'],
  },
  {
    id: 5,
    name: 'Westside Clinic',
    address: '555 West Road, Westside',
    phone: '+91 9876543214',
    doctorCount: 10,
    specializations: ['General Medicine', 'Pediatrics'],
  },
  {
    id: 6,
    name: 'Downtown Medical Hub',
    address: '999 Central Ave, Downtown',
    phone: '+91 9876543215',
    doctorCount: 22,
    specializations: ['Orthopedics', 'Physiotherapy'],
  },
];

// Extract location from address (last part after comma)
const extractLocation = (address) => {
  const parts = address.split(',');
  return parts[parts.length - 1]?.trim() || address;
};

const PatientDashboard = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationSearchText, setLocationSearchText] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const response = await hospitalAPI.getAll();
      setHospitals(response.data);
    } catch (error) {
      console.log('Using mock hospital data');
      setHospitals(mockHospitals);
    } finally {
      setLoading(false);
    }
  };

  // Get unique locations from hospital data
  const uniqueLocations = useMemo(() => {
    const locations = hospitals.map((h) => extractLocation(h.address));
    return [...new Set(locations)].sort();
  }, [hospitals]);

  // Filter locations based on search in modal
  const filteredLocations = useMemo(() => {
    if (!locationSearchText) return uniqueLocations;
    return uniqueLocations.filter((loc) =>
      loc.toLowerCase().includes(locationSearchText.toLowerCase())
    );
  }, [uniqueLocations, locationSearchText]);

  // Filter hospitals based on search text and selected location
  const filteredHospitals = useMemo(() => {
    return hospitals.filter((hospital) => {
      const matchesSearch = hospital.name
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesLocation = selectedLocation
        ? extractLocation(hospital.address) === selectedLocation
        : true;
      return matchesSearch && matchesLocation;
    });
  }, [hospitals, searchText, selectedLocation]);

  // Search suggestions (hospital names)
  const searchSuggestions = useMemo(() => {
    if (!searchText) return [];
    return hospitals
      .filter((h) => h.name.toLowerCase().includes(searchText.toLowerCase()))
      .map((h) => h.name)
      .slice(0, 5);
  }, [hospitals, searchText]);

  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setLocationModalOpen(false);
    setLocationSearchText('');
  };

  const clearLocationFilter = () => {
    setSelectedLocation('');
  };

  const handleSuggestionClick = (name) => {
    setSearchText(name);
    setShowSuggestions(false);
  };

  const getGoogleMapsUrl = (address) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading hospitals..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Find a Hospital</h1>
        <p className="text-muted-foreground mt-1">Browse hospitals and book your appointment</p>
      </div>

      {/* Search Bar and Location Icon Row */}
      <div className="flex items-center gap-4">
        {/* Search Bar - Center */}
        <div className="flex-1 flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search hospitals..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
            
            {/* Search Suggestions Dropdown */}
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                {searchSuggestions.map((name, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(name)}
                    className="w-full px-4 py-2.5 text-left text-sm text-foreground hover:bg-accent/10 transition-colors flex items-center gap-2"
                  >
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Location Filter Info & Clear Button */}
        {selectedLocation && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">{selectedLocation}</span>
            <button
              onClick={clearLocationFilter}
              className="ml-1 p-0.5 hover:bg-primary/20 rounded-full transition-colors"
            >
              <X className="w-3.5 h-3.5 text-primary" />
            </button>
          </div>
        )}

        {/* Location Icon - Right */}
        <button
          onClick={() => setLocationModalOpen(true)}
          className="p-2.5 rounded-xl border border-border bg-background hover:bg-accent/10 transition-colors"
          title="Filter by location"
        >
          <MapPinned className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Hospital Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredHospitals.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No hospitals found matching your criteria.</p>
            {(searchText || selectedLocation) && (
              <button
                onClick={() => {
                  setSearchText('');
                  setSelectedLocation('');
                }}
                className="mt-2 text-primary hover:underline text-sm"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          filteredHospitals.map((hospital) => (
            <Card key={hospital.id} hover>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{hospital.name}</CardTitle>
                    <CardDescription className="mt-2">
                      <a
                        href={getGoogleMapsUrl(hospital.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 hover:text-primary transition-colors"
                      >
                        <MapPin className="w-3 h-3" />
                        {hospital.address}
                      </a>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <a
                    href={`tel:${hospital.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    {hospital.phone}
                  </a>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    {hospital.doctorCount} Doctors
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {hospital.specializations?.slice(0, 3).map((spec) => (
                      <span
                        key={spec}
                        className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => navigate(`/patient/doctors/${hospital.id}`)}
                >
                  View Doctors
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Location Filter Modal */}
      <Dialog open={locationModalOpen} onOpenChange={setLocationModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPinned className="w-5 h-5 text-primary" />
              Select Location
            </DialogTitle>
          </DialogHeader>
          
          {/* Location Search */}
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search locations..."
              value={locationSearchText}
              onChange={(e) => setLocationSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>

          {/* Location List */}
          <div className="mt-4 max-h-64 overflow-y-auto space-y-1">
            {filteredLocations.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No locations found</p>
            ) : (
              filteredLocations.map((location) => (
                <button
                  key={location}
                  onClick={() => handleSelectLocation(location)}
                  className={`w-full px-4 py-3 text-left rounded-lg transition-colors flex items-center gap-3 ${
                    selectedLocation === location
                      ? 'bg-primary/10 text-primary'
                      : 'hover:bg-accent/10 text-foreground'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span className="font-medium">{location}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {hospitals.filter((h) => extractLocation(h.address) === location).length} hospitals
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Clear Selection */}
          {selectedLocation && (
            <button
              onClick={() => {
                setSelectedLocation('');
                setLocationModalOpen(false);
              }}
              className="mt-4 w-full py-2.5 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              Clear Location Filter
            </button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PatientDashboard;
