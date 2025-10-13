import { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, LogOut, Laptop as LaptopIcon, Eye, EyeOff } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DeveloperPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [fieldVisibility, setFieldVisibility] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchFieldVisibility();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/auth/login`, { username, password });
      if (response.data.role === 'developer') {
        setToken(response.data.token);
        setIsAuthenticated(true);
        toast.success('Logged in successfully!');
      } else {
        toast.error('Developer access only');
      }
    } catch (error) {
      toast.error('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setToken(null);
    setUsername('');
    setPassword('');
    toast.success('Logged out successfully');
  };

  const fetchFieldVisibility = async () => {
    try {
      const response = await axios.get(`${API}/field-visibility`);
      setFieldVisibility(response.data);
    } catch (error) {
      console.error('Error fetching field visibility:', error);
      toast.error('Failed to load field visibility');
    }
  };

  const toggleFieldVisibility = (fieldName) => {
    setFieldVisibility(prevFields =>
      prevFields.map(field =>
        field.field_name === fieldName ? { ...field, visible: !field.visible } : field
      )
    );
  };

  const handleSave = async () => {
    try {
      await axios.put(
        `${API}/field-visibility`,
        { fields: fieldVisibility },
        { headers: { Authorization: token } }
      );
      toast.success('Field visibility updated successfully!');
    } catch (error) {
      console.error('Error updating field visibility:', error);
      toast.error('Failed to update field visibility');
    }
  };

  const getFieldLabel = (fieldName) => {
    const labels = {
      image: 'Image',
      name: 'Name',
      brand: 'Brand',
      processor: 'Processor',
      ram: 'RAM',
      storage: 'Storage',
      screen_size: 'Screen Size',
      graphics: 'Graphics',
      price: 'Price',
      condition: 'Condition',
      description: 'Description'
    };
    return labels[fieldName] || fieldName;
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="w-full max-w-md glass border-2 border-purple-200 shadow-2xl">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Settings className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl text-center bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent" data-testid="developer-login-title">
              Developer Login
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  data-testid="developer-username-input"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="mt-1 border-2 border-purple-100"
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  data-testid="developer-password-input"
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1 border-2 border-purple-100"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white" data-testid="developer-login-btn">
                Login
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={() => window.location.href = '/'} data-testid="back-home-btn">
                Back to Home
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="glass sticky top-0 z-50 border-b border-purple-100">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                <Settings className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent" data-testid="developer-dashboard-title">
                  Developer Dashboard
                </h1>
                <p className="text-sm text-gray-600">Customize field visibility</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} data-testid="developer-logout-btn">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Card className="glass border-2 border-purple-200 shadow-lg animate-fade-in">
          <CardHeader>
            <CardTitle data-testid="field-visibility-title">Field Visibility Control</CardTitle>
            <p className="text-sm text-gray-600 mt-2">
              Toggle the visibility of laptop fields on the user page. Hidden fields will not be displayed to users.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {fieldVisibility.map((field) => (
                <div
                  key={field.field_name}
                  className="flex items-center justify-between p-4 bg-white rounded-lg border-2 border-purple-100 hover:border-purple-300 transition-colors"
                  data-testid={`field-toggle-${field.field_name}`}
                >
                  <div className="flex items-center gap-3">
                    {field.visible ? (
                      <Eye className="w-5 h-5 text-purple-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    )}
                    <div>
                      <Label className="text-base font-medium cursor-pointer" data-testid={`field-label-${field.field_name}`}>
                        {getFieldLabel(field.field_name)}
                      </Label>
                      <p className="text-sm text-gray-500">
                        {field.visible ? 'Visible to users' : 'Hidden from users'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    data-testid={`field-switch-${field.field_name}`}
                    checked={field.visible}
                    onCheckedChange={() => toggleFieldVisibility(field.field_name)}
                    className="data-[state=checked]:bg-purple-600"
                  />
                </div>
              ))}
            </div>

            <div className="mt-8 flex gap-3">
              <Button
                onClick={handleSave}
                className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white"
                data-testid="save-visibility-btn"
              >
                Save Changes
              </Button>
              <Button
                variant="outline"
                onClick={() => window.location.href = '/'}
                data-testid="preview-site-btn"
              >
                Preview Site
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview Info */}
        <Card className="mt-6 glass border-2 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg">Default Credentials</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-purple-900">Admin Login</p>
                <p className="text-sm text-purple-700">Username: <code className="bg-white px-2 py-1 rounded">admin</code></p>
                <p className="text-sm text-purple-700">Password: <code className="bg-white px-2 py-1 rounded">admin123</code></p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-purple-900">Developer Login</p>
                <p className="text-sm text-purple-700">Username: <code className="bg-white px-2 py-1 rounded">developer</code></p>
                <p className="text-sm text-purple-700">Password: <code className="bg-white px-2 py-1 rounded">dev123</code></p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DeveloperPage;