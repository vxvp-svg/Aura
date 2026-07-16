import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { 
  FiTrendingUp, FiShoppingBag, FiUsers, FiAlertTriangle, FiArrowLeft, 
  FiTrash2, FiEdit2, FiX, FiSearch 
} from 'react-icons/fi';
import { analyticsService, productService } from '../services';
import { formatPrice, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  
  // Dashboard & Navigation state
  const [activeTab, setActiveTab] = useState('analytics');
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  // Products Catalog Management state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Modals state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  // Form states
  const [productForm, setProductForm] = useState({
    title: '',
    category: '',
    brand: '',
    base_price: '',
    current_price: '',
    stock: '0',
    description: '',
    is_featured: false,
    is_trending: false,
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Fetch Dashboard Stats
  const normaliseDashboardData = (raw) => ({
    stats: {
      revenue: raw.overview?.total_revenue ?? raw.stats?.revenue ?? 0,
      orders: raw.overview?.total_orders ?? raw.stats?.orders ?? 0,
      customers: raw.overview?.total_customers ?? raw.stats?.customers ?? 0,
      low_stock_count: raw.overview?.low_stock_count ?? raw.stats?.low_stock_count ?? 0,
    },
    sales_forecast: raw.sales_forecast ?? {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      actual: [0, 0, 0, 0],
      forecast: [0, 0, 0, 0],
    },
    inventory_demand: {
      labels: raw.inventory_prediction?.map((p) => p.product__title ?? p.title ?? '–') ?? raw.inventory_demand?.labels ?? [],
      current_stock: raw.inventory_prediction?.map((p) => p.current_stock ?? 0) ?? raw.inventory_demand?.current_stock ?? [],
      recommended_restock: raw.inventory_prediction?.map((p) => p.recommended_restock ?? 0) ?? raw.inventory_demand?.recommended_restock ?? [],
    },
    low_stock_items: raw.low_stock_items ?? [],
    top_products: raw.top_products ?? [],
  });

  const loadDashboard = () => {
    setLoadingDashboard(true);
    analyticsService.getDashboard()
      .then(({ data }) => {
        setDashboardData(normaliseDashboardData(data));
        setLoadingDashboard(false);
      })
      .catch(() => {
        // Fallback mock data when API is unavailable
        setDashboardData({
          stats: { revenue: 124500, orders: 1420, customers: 840, low_stock_count: 5 },
          sales_forecast: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Forecast W5', 'Forecast W6'],
            actual: [12000, 15000, 14000, 18000, null, null],
            forecast: [null, null, null, 18000, 21000, 23000],
          },
          inventory_demand: {
            labels: ['Laptops', 'Audio', 'Smartphones', 'Cameras', 'Sneakers'],
            current_stock: [45, 120, 15, 8, 85],
            recommended_restock: [20, 0, 40, 15, 10],
          },
          low_stock_items: [
            { id: 1, title: 'Pro Camera Lens', stock: 2, brand: 'Sony' },
            { id: 2, title: 'Aura Phone 15', stock: 4, brand: 'Aura' },
            { id: 3, title: 'Wireless ANC Earbuds', stock: 1, brand: 'AudioMax' },
          ],
          top_products: [],
        });
        setLoadingDashboard(false);
      });
  };

  // Fetch products catalog
  const loadProducts = useCallback(() => {
    setProductsLoading(true);
    const params = {};
    if (searchQuery) params.search = searchQuery;
    if (selectedCategoryFilter) params.category = selectedCategoryFilter;
    
    productService.getProducts(params)
      .then(({ data }) => {
        setProducts(data.results || []);
        setProductsLoading(false);
      })
      .catch(() => {
        setProducts([]);
        setProductsLoading(false);
      });
  }, [searchQuery, selectedCategoryFilter]);

  // Load configuration details (categories, brands)
  const loadConfig = () => {
    productService.getCategories().then(({ data }) => setCategories(data.results || []));
    productService.getBrands().then(({ data }) => setBrands(data.results || []));
  };

  useEffect(() => {
    if (!isAuthenticated || user?.user_type !== 'ADMIN') {
      toast.error('Access denied. Admin account required.');
      navigate('/');
      return;
    }
    loadDashboard();
    loadConfig();
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (activeTab === 'products') {
      loadProducts();
    }
  }, [activeTab, loadProducts]);

  // Open Modal to Create Product
  const openCreateModal = () => {
    setEditingProduct(null);
    setProductForm({
      title: '',
      category: categories[0]?.id || '',
      brand: brands[0]?.id || '',
      base_price: '',
      current_price: '',
      stock: '0',
      description: '',
      is_featured: false,
      is_trending: false,
    });
    setSelectedFile(null);
    setProductModalOpen(true);
  };

  // Open Modal to Edit Product
  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      title: prod.title,
      category: prod.category || '',
      brand: prod.brand || '',
      base_price: prod.base_price,
      current_price: prod.current_price,
      stock: prod.stock.toString(),
      description: prod.description,
      is_featured: prod.is_featured,
      is_trending: prod.is_trending,
    });
    setSelectedFile(null);
    setProductModalOpen(true);
  };

  // Submit Product Form (Create/Edit)
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    Object.keys(productForm).forEach((key) => {
      formData.append(key, productForm[key]);
    });
    if (selectedFile) {
      formData.append('image', selectedFile);
    } else if (!editingProduct) {
      toast.error('Product image is required');
      return;
    }

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.slug, formData);
        toast.success('Product updated successfully!');
      } else {
        await productService.createProduct(formData);
        toast.success('Product created successfully!');
      }
      setProductModalOpen(false);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error saving product. Please verify fields.');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this product? This action is permanent.')) return;
    try {
      await productService.deleteProduct(slug);
      toast.success('Product deleted successfully');
      loadProducts();
    } catch {
      toast.error('Error deleting product');
    }
  };

  // Create Category
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await productService.createCategory({ name: newCategoryName });
      toast.success(`Category "${newCategoryName}" created!`);
      setNewCategoryName('');
      setCategoryModalOpen(false);
      loadConfig();
    } catch {
      toast.error('Error creating category');
    }
  };

  if (loadingDashboard) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-[60vh]">
          <div className="w-8 h-8 border-2 border-neutral-900 border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  // Lumina Aesthetics Chart datasets configuration
  const salesData = {
    labels: dashboardData.sales_forecast.labels,
    datasets: [
      {
        label: 'Actual Revenue ($)',
        data: dashboardData.sales_forecast.actual,
        borderColor: '#111111',
        backgroundColor: '#111111',
        tension: 0.2,
      },
      {
        label: 'AI Forecasted Revenue ($)',
        data: dashboardData.sales_forecast.forecast,
        borderColor: '#B90020',
        backgroundColor: '#B90020',
        borderDash: [4, 4],
        tension: 0.2,
      },
    ],
  };

  const inventoryData = {
    labels: dashboardData.inventory_demand.labels,
    datasets: [
      {
        label: 'Current Stock',
        data: dashboardData.inventory_demand.current_stock,
        backgroundColor: '#707070',
      },
      {
        label: 'Recommended Restock (AI)',
        data: dashboardData.inventory_demand.recommended_restock,
        backgroundColor: '#B90020',
      },
    ],
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left font-sans">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-neutral-200 dark:border-neutral-900 pb-6 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition rounded-none">
              <FiArrowLeft className="text-sm text-neutral-800 dark:text-neutral-200" />
            </button>
            <div>
              <h1 className="font-serif-display text-3xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase">
                Lumina Operations Control
              </h1>
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 mt-0.5">Store management & AI logistics forecasts</p>
            </div>
          </div>

          {/* Action Tabs selector */}
          <div className="flex border border-neutral-200 dark:border-neutral-800 p-1">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 text-[10px] tracking-wider font-bold uppercase transition-all
                ${activeTab === 'analytics' 
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-black' 
                  : 'text-neutral-500 hover:text-neutral-900'
                }`}
            >
              ANALYTICS & FORECASTS
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 text-[10px] tracking-wider font-bold uppercase transition-all
                ${activeTab === 'products' 
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-black' 
                  : 'text-neutral-500 hover:text-neutral-900'
                }`}
            >
              MANAGE PRODUCTS
            </button>
          </div>
        </div>

        {/* Tab 1: Analytics & Charts */}
        {activeTab === 'analytics' && (
          <div className="space-y-10">
            {/* Minimalist Stats Summary widgets */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Revenue', value: formatPrice(dashboardData.stats.revenue), icon: <FiTrendingUp className="text-emerald-600" /> },
                { label: 'Total Orders', value: dashboardData.stats.orders, icon: <FiShoppingBag className="text-neutral-800 dark:text-neutral-200" /> },
                { label: 'Active Customers', value: dashboardData.stats.customers, icon: <FiUsers className="text-neutral-800 dark:text-neutral-200" /> },
                { label: 'Low Stock Alerts', value: dashboardData.stats.low_stock_count, icon: <FiAlertTriangle className="text-lumina-burgundy animate-pulse" /> },
              ].map((stat) => (
                <div key={stat.label} className="border border-neutral-200 dark:border-neutral-900 p-6 bg-white dark:bg-[#0b0a0a] flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5">{stat.value}</h3>
                  </div>
                  <div className="w-10 h-10 border border-neutral-100 dark:border-neutral-900 flex items-center justify-center">
                    {stat.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Forecast & Logistics Charts */}
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="border border-neutral-200 dark:border-neutral-900 p-6 bg-white dark:bg-[#0b0a0a]">
                <h3 className="text-xs font-bold tracking-widest text-neutral-900 dark:text-neutral-100 uppercase mb-6">Revenue Forecast Model</h3>
                <div className="h-80">
                  <Line data={salesData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
              <div className="border border-neutral-200 dark:border-neutral-900 p-6 bg-white dark:bg-[#0b0a0a]">
                <h3 className="text-xs font-bold tracking-widest text-neutral-900 dark:text-neutral-100 uppercase mb-6">Inventory Restock Optimization</h3>
                <div className="h-80">
                  <Bar data={inventoryData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>

            {/* Low stock recommendations log */}
            <div className="border border-neutral-200 dark:border-neutral-900 p-6 bg-white dark:bg-[#0b0a0a]">
              <h3 className="text-xs font-bold tracking-widest text-neutral-900 dark:text-neutral-100 uppercase mb-4">Stock warnings logs</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-neutral-900 text-neutral-400">
                      <th className="pb-3 tracking-widest uppercase">Product</th>
                      <th className="pb-3 tracking-widest uppercase">Brand</th>
                      <th className="pb-3 tracking-widest uppercase">Units</th>
                      <th className="pb-3 tracking-widest uppercase">Severity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.low_stock_items.map((item) => (
                      <tr key={item.id} className="border-b border-neutral-100 dark:border-neutral-900 last:border-b-0">
                        <td className="py-4 font-bold text-neutral-900 dark:text-neutral-200">{item.title}</td>
                        <td className="py-4 text-neutral-500 uppercase tracking-wider">{item.brand}</td>
                        <td className="py-4 font-bold text-neutral-800 dark:text-neutral-200">{item.stock}</td>
                        <td className="py-4">
                          <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-lumina-burgundy uppercase tracking-wider">
                            <FiAlertTriangle /> Critical Low
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Catalog Products Manager (CRUD) */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            {/* Action Bar (Search, Category filters, Buttons) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-4 py-2 border border-neutral-300 dark:border-neutral-800 bg-transparent text-xs focus:outline-none focus:border-neutral-900 placeholder-neutral-400 w-48 focus:w-64 transition-all"
                  />
                </div>

                <select 
                  value={selectedCategoryFilter} 
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-neutral-300 dark:border-neutral-800 bg-transparent text-xs font-bold uppercase tracking-wider focus:outline-none"
                >
                  <option value="" className="bg-white dark:bg-black">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug} className="bg-white dark:bg-black">{c.name}</option>
                  ))}
                </select>

                <button 
                  onClick={loadProducts}
                  className="px-4 py-2 bg-neutral-900 dark:bg-white text-white dark:text-black text-[10px] font-bold uppercase tracking-widest hover:bg-neutral-800"
                >
                  FILTER
                </button>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setCategoryModalOpen(true)}
                  className="flex-1 sm:flex-initial px-6 py-2 border border-neutral-900 dark:border-white text-neutral-900 dark:text-white text-[10px] font-bold uppercase tracking-widest hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  + NEW CATEGORY
                </button>
                <button
                  onClick={openCreateModal}
                  className="flex-1 sm:flex-initial px-6 py-2 bg-lumina-burgundy hover:bg-[#8e0018] text-white text-[10px] font-bold uppercase tracking-widest"
                >
                  + ADD PRODUCT
                </button>
              </div>
            </div>

            {/* Products List Table */}
            <div className="border border-neutral-200 dark:border-neutral-900 bg-white dark:bg-[#0b0a0a]">
              <div className="overflow-x-auto">
                {productsLoading ? (
                  <div className="py-20 flex justify-center">
                    <div className="w-6 h-6 border border-neutral-900 border-t-transparent animate-spin" />
                  </div>
                ) : products.length > 0 ? (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-900 text-neutral-400 uppercase tracking-widest text-[9px]">
                        <th className="p-4">Thumbnail</th>
                        <th className="p-4">Title</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id} className="border-b border-neutral-100 dark:border-neutral-900 last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-900/40 transition-colors">
                          <td className="p-4">
                            <div className="w-10 aspect-[3/4] bg-neutral-100 overflow-hidden">
                              <img src={imgUrl(p.image)} alt="" className="w-full h-full object-cover" />
                            </div>
                          </td>
                          <td className="p-4 font-bold text-neutral-900 dark:text-neutral-200 uppercase tracking-wider">{p.title}</td>
                          <td className="p-4 text-neutral-500 uppercase tracking-wider">{p.category_name}</td>
                          <td className="p-4 font-bold">{formatPrice(p.current_price)}</td>
                          <td className="p-4">
                            <span className={`font-semibold ${p.stock === 0 ? 'text-lumina-burgundy font-bold' : 'text-neutral-800 dark:text-neutral-300'}`}>
                              {p.stock}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button 
                              onClick={() => openEditModal(p)}
                              className="p-1.5 border border-neutral-200 hover:border-neutral-800 dark:border-neutral-800 dark:hover:border-white transition-colors"
                              title="Edit Product"
                            >
                              <FiEdit2 className="text-neutral-600 dark:text-neutral-400 hover:text-black text-[10px]" />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(p.slug)}
                              className="p-1.5 border border-neutral-200 hover:border-lumina-burgundy dark:border-neutral-800 dark:hover:border-lumina-burgundy transition-colors"
                              title="Delete Product"
                            >
                              <FiTrash2 className="text-lumina-burgundy text-[10px]" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-20 text-center text-neutral-400">
                    <p className="text-xs uppercase tracking-widest font-bold">No products cataloged.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal: Product Form (Create / Edit) */}
        <AnimatePresence>
          {productModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 relative space-y-6"
              >
                <button 
                  onClick={() => setProductModalOpen(false)}
                  className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 transition-colors"
                >
                  <FiX className="text-lg" />
                </button>

                <h3 className="font-serif-display text-xl font-bold uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-900 pb-3">
                  {editingProduct ? 'EDIT WARDROBE PRODUCT' : 'CREATE WARDROBE PRODUCT'}
                </h3>

                <form onSubmit={handleProductSubmit} className="space-y-5 text-xs text-left">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">PRODUCT TITLE</label>
                      <input 
                        type="text" 
                        required 
                        value={productForm.title}
                        onChange={(e) => setProductForm({...productForm, title: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">CATEGORY</label>
                      <select 
                        required
                        value={productForm.category}
                        onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none font-bold uppercase tracking-wider"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">BRAND (OPTIONAL)</label>
                      <select 
                        value={productForm.brand}
                        onChange={(e) => setProductForm({...productForm, brand: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none font-bold uppercase tracking-wider"
                      >
                        <option value="">None</option>
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">INVENTORY UNITS (STOCK)</label>
                      <input 
                        type="number" 
                        required 
                        min="0"
                        value={productForm.stock}
                        onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">BASE PRICE ($)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        required 
                        min="0"
                        value={productForm.base_price}
                        onChange={(e) => setProductForm({...productForm, base_price: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">CURRENT SELLING PRICE ($)</label>
                      <input 
                        type="number" 
                        step="0.01" 
                        required 
                        min="0"
                        value={productForm.current_price}
                        onChange={(e) => setProductForm({...productForm, current_price: e.target.value})}
                        className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">DESCRIPTION</label>
                    <textarea 
                      rows="4" 
                      required 
                      value={productForm.description}
                      onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                      className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">PRODUCT IMAGE FILE</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => setSelectedFile(e.target.files[0])}
                      className="w-full text-xs" 
                    />
                    {editingProduct && (
                      <p className="text-[10px] text-neutral-400 mt-1 uppercase">Leave blank to keep existing image</p>
                    )}
                  </div>

                  <div className="flex gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={productForm.is_featured}
                        onChange={(e) => setProductForm({...productForm, is_featured: e.target.checked})}
                        className="w-4 h-4 rounded-none border-neutral-300 bg-neutral-100 text-neutral-900 focus:ring-0" 
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">FEATURED PRODUCT</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={productForm.is_trending}
                        onChange={(e) => setProductForm({...productForm, is_trending: e.target.checked})}
                        className="w-4 h-4 rounded-none border-neutral-300 bg-neutral-100 text-neutral-900 focus:ring-0" 
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">TRENDING PRODUCT</span>
                    </label>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-900">
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-lumina-burgundy hover:bg-[#8e0018] text-white text-[10px] font-bold tracking-widest uppercase transition-colors"
                    >
                      SAVE PRODUCT
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductModalOpen(false)}
                      className="px-8 py-3 border border-neutral-200 hover:border-neutral-800 text-neutral-800 dark:text-neutral-200 text-[10px] font-bold uppercase tracking-widest"
                    >
                      CANCEL
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal: Create Category */}
        <AnimatePresence>
          {categoryModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-900 w-full max-w-sm p-6 relative space-y-6"
              >
                <button 
                  onClick={() => setCategoryModalOpen(false)}
                  className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-900 transition-colors"
                >
                  <FiX className="text-lg" />
                </button>

                <h3 className="font-serif-display text-xs font-bold uppercase tracking-widest border-b border-neutral-200 dark:border-neutral-900 pb-2">
                  NEW CATEGORY
                </h3>

                <form onSubmit={handleCreateCategory} className="space-y-4 text-xs text-left">
                  <div>
                    <label className="block text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-1.5">CATEGORY NAME</label>
                    <input 
                      type="text" 
                      required 
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g. Electronics, Books"
                      className="w-full p-2.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none text-xs font-bold uppercase tracking-widest placeholder-neutral-400"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-neutral-900 dark:bg-white text-white dark:text-black text-[9px] font-bold tracking-widest uppercase hover:bg-neutral-800"
                    >
                      CREATE
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryModalOpen(false)}
                      className="px-4 py-2.5 border border-neutral-200 text-neutral-600 text-[9px] font-bold uppercase tracking-widest"
                    >
                      CANCEL
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </AppLayout>
  );
};

export default AdminDashboard;
