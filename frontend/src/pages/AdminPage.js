import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Upload, LogOut, Laptop as LaptopIcon } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(null);
  const [laptops, setLaptops] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    processor: '',
    ram: '',
    storage: '',
    screen_size: '',
    graphics: '',
    price: '',
    condition: '',
    description: '',
    image_path: ''
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchLaptops();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/auth/login`, { username, password });
      if (response.data.role === 'admin') {
        setToken(response.data.token);
        setIsAuthenticated(true);
        toast.success('Logged in successfully!');
      } else {
        toast.error('Admin access only');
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

  const fetchLaptops = async () => {
    try {
      const response = await axios.get(`${API}/laptops`);
      setLaptops(response.data);
    } catch (error) {
      console.error('Error fetching laptops:', error);
      toast.error('Failed to load laptops');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    try {
      const response = await axios.post(`${API}/laptops/upload-image`, uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setFormData({ ...formData, image_path: response.data.image_path });
      toast.success('Image uploaded successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API}/laptops`,
        { ...formData, price: parseFloat(formData.price) },
        { headers: { Authorization: token } }
      );
      toast.success('Laptop added successfully!');
      setShowForm(false);
      resetForm();
      fetchLaptops();
    } catch (error) {
      console.error('Error adding laptop:', error);
      toast.error('Failed to add laptop');
    }
  };

  const handleDelete = async (laptopId) => {
    if (!window.confirm('Are you sure you want to delete this laptop?')) return;

    try {
      await axios.delete(`${API}/laptops/${laptopId}`, {
        headers: { Authorization: token }
      });
      toast.success('Laptop deleted successfully!');
      fetchLaptops();
    } catch (error) {
      console.error('Error deleting laptop:', error);
      toast.error('Failed to delete laptop');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      brand: '',
      processor: '',
      ram: '',
      storage: '',
      screen_size: '',
      graphics: '',
      price: '',
      condition: '',
      description: '',
      image_path: ''
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="w-full max-w-md glass border-2 border-orange-200 shadow-2xl">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <LaptopIcon className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl text-center bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent" data-testid="admin-login-title">
              Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  data-testid="admin-username-input"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="mt-1 border-2 border-orange-100"
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  data-testid="admin-password-input"
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1 border-2 border-orange-100"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white" data-testid="admin-login-btn">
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
      <header className="glass sticky top-0 z-50 border-b border-orange-100">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                <LaptopIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent" data-testid="admin-dashboard-title">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600">Manage your inventory</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setShowForm(!showForm)} className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600" data-testid="add-laptop-btn">
                <Plus className="w-4 h-4 mr-2" />
                Add Laptop
              </Button>
              <Button variant="outline" onClick={handleLogout} data-testid="admin-logout-btn">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Add Laptop Form */}
        {showForm && (
          <Card className="mb-8 glass border-2 border-orange-200 shadow-lg animate-fade-in">
            <CardHeader>
              <CardTitle data-testid="add-laptop-form-title">Add New Laptop</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <div>
                  <Label>Laptop Image</Label>
                  <div className="mt-2 flex items-center gap-4">
                    <Input
                      data-testid="image-upload-input"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="border-2 border-orange-100"
                    />
                    {uploading && <span className="text-sm text-gray-600">Uploading...</span>}
                    {formData.image_path && (
                      <img
                        src={`${BACKEND_URL}${formData.image_path}`}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-lg border-2 border-orange-200"
                        data-testid="image-preview"
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      data-testid="laptop-name-input"
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., MacBook Pro 16"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand *</Label>
                    <Input
                      data-testid="laptop-brand-input"
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      placeholder="e.g., Apple"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="processor">Processor *</Label>
                    <Input
                      data-testid="laptop-processor-input"
                      id="processor"
                      value={formData.processor}
                      onChange={(e) => setFormData({ ...formData, processor: e.target.value })}
                      placeholder="e.g., Intel Core i7"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="ram">RAM *</Label>
                    <Input
                      data-testid="laptop-ram-input"
                      id="ram"
                      value={formData.ram}
                      onChange={(e) => setFormData({ ...formData, ram: e.target.value })}
                      placeholder="e.g., 16GB"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="storage">Storage *</Label>
                    <Input
                      data-testid="laptop-storage-input"
                      id="storage"
                      value={formData.storage}
                      onChange={(e) => setFormData({ ...formData, storage: e.target.value })}
                      placeholder="e.g., 512GB SSD"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="screen_size">Screen Size *</Label>
                    <Input
                      data-testid="laptop-screen-input"
                      id="screen_size"
                      value={formData.screen_size}
                      onChange={(e) => setFormData({ ...formData, screen_size: e.target.value })}
                      placeholder="e.g., 16 inch"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="graphics">Graphics *</Label>
                    <Input
                      data-testid="laptop-graphics-input"
                      id="graphics"
                      value={formData.graphics}
                      onChange={(e) => setFormData({ ...formData, graphics: e.target.value })}
                      placeholder="e.g., NVIDIA GTX 1650"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price ($) *</Label>
                    <Input
                      data-testid="laptop-price-input"
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="e.g., 1299.99"
                      className="border-2 border-orange-100"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="condition">Condition *</Label>
                    <Select value={formData.condition} onValueChange={(value) => setFormData({ ...formData, condition: value })}>
                      <SelectTrigger data-testid="laptop-condition-select" className="border-2 border-orange-100">
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Brand New">Brand New</SelectItem>
                        <SelectItem value="Like New">Like New</SelectItem>
                        <SelectItem value="Excellent">Excellent</SelectItem>
                        <SelectItem value="Good">Good</SelectItem>
                        <SelectItem value="Fair">Fair</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    data-testid="laptop-description-input"
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the laptop..."
                    rows={4}
                    className="border-2 border-orange-100"
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="submit" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600" data-testid="submit-laptop-btn">
                    Add Laptop
                  </Button>
                  <Button type="button" variant="outline" onClick={() => { setShowForm(false); resetForm(); }} data-testid="cancel-form-btn">
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Laptops List */}
        <div>
          <h2 className="text-2xl font-bold mb-6" data-testid="inventory-title">Current Inventory ({laptops.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {laptops.map((laptop) => (
              <Card key={laptop.id} className="laptop-card overflow-hidden border-2 border-orange-100 hover:border-orange-400" data-testid={`admin-laptop-card-${laptop.id}`}>
                {laptop.image_path && (
                  <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    <img
                      src={`${BACKEND_URL}${laptop.image_path}`}
                      alt={laptop.name}
                      className="w-full h-full object-cover"
                      data-testid={`admin-laptop-image-${laptop.id}`}
                    />
                  </div>
                )}
                <CardContent className="p-4">
                  <h3 className="text-lg font-bold mb-2" data-testid={`admin-laptop-name-${laptop.id}`}>{laptop.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{laptop.brand}</p>
                  <p className="text-2xl font-bold text-orange-600 mb-3" data-testid={`admin-laptop-price-${laptop.id}`}>${laptop.price}</p>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(laptop.id)}
                    className="w-full"
                    data-testid={`delete-laptop-btn-${laptop.id}`}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;