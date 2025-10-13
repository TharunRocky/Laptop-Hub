import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, ShoppingCart, Laptop as LaptopIcon } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const UserPage = () => {
  const [laptops, setLaptops] = useState([]);
  const [filteredLaptops, setFilteredLaptops] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [fieldVisibility, setFieldVisibility] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLaptops();
    fetchFieldVisibility();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [laptops, searchQuery, brandFilter, priceFilter]);

  const fetchLaptops = async () => {
    try {
      const response = await axios.get(`${API}/laptops`);
      setLaptops(response.data);
      setFilteredLaptops(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching laptops:', error);
      toast.error('Failed to load laptops');
      setLoading(false);
    }
  };

  const fetchFieldVisibility = async () => {
    try {
      const response = await axios.get(`${API}/field-visibility`);
      const visibilityMap = {};
      response.data.forEach(field => {
        visibilityMap[field.field_name] = field.visible;
      });
      setFieldVisibility(visibilityMap);
    } catch (error) {
      console.error('Error fetching field visibility:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...laptops];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(laptop =>
        laptop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        laptop.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        laptop.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Brand filter
    if (brandFilter !== 'all') {
      filtered = filtered.filter(laptop => laptop.brand === brandFilter);
    }

    // Price filter
    if (priceFilter !== 'all') {
      switch (priceFilter) {
        case 'under-500':
          filtered = filtered.filter(laptop => laptop.price < 500);
          break;
        case '500-1000':
          filtered = filtered.filter(laptop => laptop.price >= 500 && laptop.price < 1000);
          break;
        case '1000-1500':
          filtered = filtered.filter(laptop => laptop.price >= 1000 && laptop.price < 1500);
          break;
        case 'over-1500':
          filtered = filtered.filter(laptop => laptop.price >= 1500);
          break;
        default:
          break;
      }
    }

    setFilteredLaptops(filtered);
  };

  const uniqueBrands = [...new Set(laptops.map(laptop => laptop.brand))];

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="glass sticky top-0 z-50 border-b border-teal-100">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                <LaptopIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent" data-testid="site-title">
                  LaptopHub
                </h1>
                <p className="text-sm text-gray-600">Your trusted reseller</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => window.location.href = '/admin'} data-testid="admin-link">
                Admin
              </Button>
              <Button variant="outline" onClick={() => window.location.href = '/developer'} data-testid="developer-link">
                Developer
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="container mx-auto px-4 py-8">
        <div className="glass rounded-2xl p-6 mb-8 shadow-lg animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                data-testid="search-input"
                placeholder="Search laptops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 border-2 border-teal-100 focus:border-teal-500"
              />
            </div>

            {/* Brand Filter */}
            <Select value={brandFilter} onValueChange={setBrandFilter}>
              <SelectTrigger data-testid="brand-filter" className="h-12 border-2 border-teal-100">
                <SelectValue placeholder="All Brands" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Brands</SelectItem>
                {uniqueBrands.map(brand => (
                  <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Price Filter */}
            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger data-testid="price-filter" className="h-12 border-2 border-teal-100">
                <SelectValue placeholder="All Prices" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="under-500">Under $500</SelectItem>
                <SelectItem value="500-1000">$500 - $1000</SelectItem>
                <SelectItem value="1000-1500">$1000 - $1500</SelectItem>
                <SelectItem value="over-1500">Over $1500</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600 text-lg" data-testid="results-count">
            Showing <span className="font-semibold text-teal-600">{filteredLaptops.length}</span> laptops
          </p>
        </div>

        {/* Laptop Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading laptops...</p>
          </div>
        ) : filteredLaptops.length === 0 ? (
          <div className="text-center py-20">
            <LaptopIcon className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No laptops found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="laptops-grid">
            {filteredLaptops.map((laptop, index) => (
              <Card key={laptop.id} className="laptop-card overflow-hidden border-2 border-teal-100 hover:border-teal-400" style={{ animationDelay: `${index * 0.1}s` }} data-testid={`laptop-card-${laptop.id}`}>
                {fieldVisibility.image !== false && laptop.image_path && (
                  <div className="h-56 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    <img
                      data-testid={`laptop-image-${laptop.id}`}
                      src={`${BACKEND_URL}${laptop.image_path}`}
                      alt={laptop.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <CardContent className="p-6">
                  {fieldVisibility.brand !== false && (
                    <p className="text-sm font-medium text-teal-600 mb-2" data-testid={`laptop-brand-${laptop.id}`}>{laptop.brand}</p>
                  )}
                  {fieldVisibility.name !== false && (
                    <h3 className="text-xl font-bold text-gray-800 mb-3" data-testid={`laptop-name-${laptop.id}`}>{laptop.name}</h3>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    {fieldVisibility.processor !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Processor:</span>
                        <span className="font-medium text-gray-800" data-testid={`laptop-processor-${laptop.id}`}>{laptop.processor}</span>
                      </div>
                    )}
                    {fieldVisibility.ram !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">RAM:</span>
                        <span className="font-medium text-gray-800" data-testid={`laptop-ram-${laptop.id}`}>{laptop.ram}</span>
                      </div>
                    )}
                    {fieldVisibility.storage !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Storage:</span>
                        <span className="font-medium text-gray-800" data-testid={`laptop-storage-${laptop.id}`}>{laptop.storage}</span>
                      </div>
                    )}
                    {fieldVisibility.screen_size !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Screen:</span>
                        <span className="font-medium text-gray-800" data-testid={`laptop-screen-${laptop.id}`}>{laptop.screen_size}</span>
                      </div>
                    )}
                    {fieldVisibility.graphics !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Graphics:</span>
                        <span className="font-medium text-gray-800" data-testid={`laptop-graphics-${laptop.id}`}>{laptop.graphics}</span>
                      </div>
                    )}
                    {fieldVisibility.condition !== false && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Condition:</span>
                        <span className="font-medium text-teal-600" data-testid={`laptop-condition-${laptop.id}`}>{laptop.condition}</span>
                      </div>
                    )}
                  </div>

                  {fieldVisibility.description !== false && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2" data-testid={`laptop-description-${laptop.id}`}>{laptop.description}</p>
                  )}

                  {fieldVisibility.price !== false && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <span className="text-3xl font-bold text-teal-600" data-testid={`laptop-price-${laptop.id}`}>${laptop.price}</span>
                      <Button className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white" data-testid={`contact-btn-${laptop.id}`}>
                        Contact
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPage;