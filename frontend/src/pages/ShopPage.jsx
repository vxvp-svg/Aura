import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiSliders, FiX, FiCheck, FiCamera, FiTrendingUp } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeletons';
import { productService } from '../services';
import { debounce } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  // Visual Image Search States
  const [isVisualSearch, setIsVisualSearch] = useState(false);
  const [visualSearchImageName, setVisualSearchImageName] = useState('');
  const [visualSearchLoading, setVisualSearchLoading] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    ordering: '-created_at',
    min_price: '',
    max_price: '',
    brand: '',
    in_stock: false,
    trending: false,
    featured: false,
    min_rating: '',
    size: '',
    color: '',
  });
  const [brands, setBrands] = useState([]);

  // Category-specific dynamic filter labels & options
  const getCategoryFilterConfig = (categorySlug) => {
    const slug = (categorySlug || '').toLowerCase();
    if (slug.includes('electron') || slug.includes('tech') || slug.includes('mobile')) {
      return {
        sizeLabel: 'STORAGE / MODEL',
        sizes: ['256GB', '512GB', '1TB'],
        colorLabel: 'COLOR',
        colors: [
          { name: 'Titanium', hex: '#8E8E93' },
          { name: 'Onyx Black', hex: '#1C1C1E' },
          { name: 'Space Gray', hex: '#3A3A3C' },
          { name: 'Silver', hex: '#E5E5EA' },
          { name: 'Blue', hex: '#004080' }
        ],
        showColor: true
      };
    }
    if (slug.includes('fashion') || slug.includes('cloth') || slug.includes('apparel') || slug.includes('wear')) {
      return {
        sizeLabel: 'SIZE',
        sizes: ['S', 'M', 'L', 'XL'],
        colorLabel: 'COLOR',
        colors: [
          { name: 'Black', hex: '#000000' },
          { name: 'White', hex: '#FFFFFF' },
          { name: 'Blue', hex: '#1D4ED8' },
          { name: 'Grey', hex: '#6B7280' },
          { name: 'Charcoal', hex: '#374151' },
          { name: 'Navy', hex: '#000080' }
        ],
        showColor: true
      };
    }
    if (slug.includes('sport') || slug.includes('fit') || slug.includes('gym')) {
      return {
        sizeLabel: 'SIZE / THICKNESS',
        sizes: ['6mm', '8mm', 'One Size'],
        colorLabel: 'COLOR',
        colors: [
          { name: 'Teal', hex: '#0D9488' },
          { name: 'Purple', hex: '#7C3AED' },
          { name: 'Charcoal', hex: '#4B5563' },
          { name: 'Obsidian', hex: '#1F2937' },
          { name: 'Porcelain', hex: '#F3F4F6' },
          { name: 'Coral', hex: '#F87171' }
        ],
        showColor: true
      };
    }
    if (slug.includes('home') || slug.includes('kitchen') || slug.includes('furn')) {
      return {
        sizeLabel: 'CAPACITY / SET',
        sizes: ['6-Piece', '12-Piece', '18-Piece', 'Standard', 'Pro'],
        colorLabel: 'COLOR / FINISH',
        colors: [
          { name: 'Matte White', hex: '#FFFFFF' },
          { name: 'Matte Black', hex: '#111827' },
          { name: 'Charcoal', hex: '#374151' },
          { name: 'White', hex: '#E5E7EB' }
        ],
        showColor: true
      };
    }
    if (slug.includes('book') || slug.includes('read') || slug.includes('lit')) {
      return {
        sizeLabel: 'FORMAT',
        sizes: ['Paperback', 'Hardcover', 'Kindle'],
        colorLabel: '',
        colors: [],
        showColor: false
      };
    }
    // Default fallback
    return {
      sizeLabel: 'SIZE / OPTION',
      sizes: ['S', 'M', 'L', 'XL', '256GB', '512GB', 'Paperback', 'Hardcover'],
      colorLabel: 'COLOR',
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'White', hex: '#FFFFFF' },
        { name: 'Blue', hex: '#1D4ED8' },
        { name: 'Grey', hex: '#6B7280' },
        { name: 'Titanium', hex: '#8E8E93' }
      ],
      showColor: true
    };
  };

  const fetchProducts = useCallback(
    debounce(async (f, p = 1) => {
      if (isVisualSearch) return; // Let visual search results handle state
      setLoading(true);
      try {
        const params = { page: p, ...f };
        // Clean empty values
        Object.keys(params).forEach((k) => {
          if (params[k] === '' || params[k] === false) delete params[k];
        });
        const { data } = await productService.getProducts(params);
        setProducts(p === 1 ? data.results : (prev) => [...prev, ...data.results]);
        setTotal(data.count);
      } catch {}
      setLoading(false);
    }, 400),
    [isVisualSearch]
  );

  useEffect(() => {
    productService.getCategories().then(({ data }) => setCategories(data.results || []));
    productService.getBrands().then(({ data }) => setBrands(data.results || data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isVisualSearch) {
      setPage(1);
      fetchProducts(filters, 1);
    }
  }, [filters, fetchProducts, isVisualSearch]);

  const updateFilter = (key, value) => {
    setIsVisualSearch(false); // Reset visual search on standard filter edit
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      ordering: '-created_at',
      min_price: '',
      max_price: '',
      brand: '',
      in_stock: false,
      trending: false,
      featured: false,
      min_rating: '',
      size: '',
      color: '',
    });
    setIsVisualSearch(false);
    setVisualSearchImageName('');
  };

  const handleVisualSearchUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setVisualSearchImageName(file.name);
    setVisualSearchLoading(true);
    setLoading(true);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const { data } = await productService.imageSearch(formData);
      setProducts(data || []);
      setTotal(data?.length || 0);
      setIsVisualSearch(true);
      toast.success('AI visual search completed!');
    } catch {
      toast.error('Failed to run visual search on image.');
    } finally {
      setVisualSearchLoading(false);
      setLoading(false);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const sortOptions = [
    { label: 'NEWEST FIRST', value: '-created_at' },
    { label: 'PRICE: LOW TO HIGH', value: 'current_price' },
    { label: 'PRICE: HIGH TO LOW', value: '-current_price' },
    { label: 'BEST RATED', value: '-ratings_average' },
  ];

  const FilterPanel = () => {
    const config = getCategoryFilterConfig(filters.category);

    return (
      <div className="space-y-8 font-sans">
        {/* Categories */}
        <div>
          <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">CATEGORY</h3>
          <div className="space-y-2.5">
            <button 
              onClick={() => updateFilter('category', '')}
              className={`block text-xs uppercase tracking-wider transition-colors ${!filters.category ? 'font-bold text-neutral-900 dark:text-white underline' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'}`}
            >
              All Categories
            </button>
            {categories.map((c) => (
              <button 
                key={c.id} 
                onClick={() => updateFilter('category', c.slug)}
                className={`flex justify-between w-full text-xs uppercase tracking-wider transition-colors ${filters.category === c.slug ? 'font-bold text-neutral-900 dark:text-white underline' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'}`}
              >
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Size Grid */}
        {config.sizes.length > 0 && (
          <div>
            <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">
              {config.sizeLabel}
            </h3>
            <div className="flex flex-wrap gap-2">
              {config.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => updateFilter('size', filters.size === s ? '' : s)}
                  className={`px-3 py-1.5 flex items-center justify-center text-[10px] font-bold border transition-all rounded-md
                    ${filters.size === s 
                      ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-black' 
                      : 'border-neutral-200 text-neutral-600 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-white'
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Color Grid */}
        {config.showColor && config.colors.length > 0 && (
          <div>
            <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">
              {config.colorLabel}
            </h3>
            <div className="flex flex-wrap gap-3">
              {config.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => updateFilter('color', filters.color === c.name ? '' : c.name)}
                  className="w-6 h-6 rounded-full border flex items-center justify-center relative transition-all"
                  style={{ backgroundColor: c.hex, borderColor: filters.color === c.name ? '#E60023' : '#E5E7EB' }}
                  title={c.name}
                >
                  {filters.color === c.name && (
                    <FiCheck className={`text-[10px] ${c.hex === '#FFFFFF' || c.hex === '#E5E7EB' || c.hex === '#F3F4F6' ? 'text-black' : 'text-white'}`} />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Price Range */}
      <div>
        <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">PRICE RANGE</h3>
        <div className="flex gap-2 items-center">
          <span className="text-[10px] text-neutral-400 font-bold">$</span>
          <input 
            type="number" 
            placeholder="MIN" 
            value={filters.min_price}
            onChange={(e) => updateFilter('min_price', e.target.value)}
            className="w-full px-2 py-1.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent text-xs focus:outline-none focus:border-neutral-300 placeholder-neutral-400 font-bold" 
          />
          <span className="text-neutral-300">—</span>
          <input 
            type="number" 
            placeholder="MAX" 
            value={filters.max_price}
            onChange={(e) => updateFilter('max_price', e.target.value)}
            className="w-full px-2 py-1.5 bg-neutral-100 dark:bg-neutral-900 border border-transparent text-xs focus:outline-none focus:border-neutral-300 placeholder-neutral-400 font-bold" 
          />
        </div>
      </div>

      {/* Brand Filter */}
      {brands.length > 0 && (
        <div>
          <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">BRAND</h3>
          <div className="space-y-2">
            <button
              onClick={() => updateFilter('brand', '')}
              className={`block text-xs uppercase tracking-wider transition-colors ${
                !filters.brand ? 'font-bold text-neutral-900 dark:text-white underline' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              All Brands
            </button>
            {brands.map((b) => (
              <button
                key={b.id}
                onClick={() => updateFilter('brand', filters.brand === b.slug ? '' : b.slug)}
                className={`flex justify-between w-full text-xs uppercase tracking-wider transition-colors ${
                  filters.brand === b.slug ? 'font-bold text-neutral-900 dark:text-white underline' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <span>{b.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Rating Filter */}
      <div>
        <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">CUSTOMER RATING</h3>
        <div className="space-y-2">
          {[4, 3, 2].map((r) => (
            <button
              key={r}
              onClick={() => updateFilter('min_rating', filters.min_rating === String(r) ? '' : String(r))}
              className={`flex items-center gap-2 text-xs w-full transition-colors ${
                filters.min_rating === String(r) ? 'text-primary font-bold' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < r ? 'text-amber-500' : 'text-neutral-300'}>★</span>
                ))}
              </span>
              <span className="text-[10px] uppercase tracking-wider">{r}★ & Up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Tags */}
      <div>
        <h3 className="text-[10px] font-bold text-neutral-900 dark:text-neutral-200 mb-4 uppercase tracking-[0.2em]">AVAILABILITY & TAGS</h3>
        <div className="space-y-3">
          {[
            { key: 'in_stock', label: 'In Stock Only' },
            { key: 'trending', label: 'Trending Now' },
            { key: 'featured', label: 'Featured Deals' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <div
                onClick={() => updateFilter(key, !filters[key])}
                className={`w-4 h-4 flex items-center justify-center border-2 transition-all ${
                  filters[key]
                    ? 'bg-primary border-primary'
                    : 'border-neutral-300 dark:border-neutral-700 group-hover:border-neutral-600'
                }`}
              >
                {filters[key] && <FiCheck className="text-white text-[9px]" />}
              </div>
              <span
                onClick={() => updateFilter(key, !filters[key])}
                className="text-xs uppercase tracking-wider text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors"
              >
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <button 
        onClick={clearFilters} 
        className="w-full py-2.5 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-[10px] font-bold tracking-widest uppercase transition-colors"
      >
        RESET ALL
      </button>
    </div>
    );
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
        
        {/* Breadcrumbs and Page Heading */}
        <div className="mb-10 text-left">
          <p className="text-[9px] tracking-[0.25em] font-semibold text-neutral-400 uppercase mb-3">
            <Link to="/" className="hover:text-neutral-800">HOME</Link> &gt; <span className="text-neutral-800 dark:text-neutral-200">CURATED ARCHIVE</span>
          </p>
          <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 border-b border-neutral-200 dark:border-neutral-900 pb-6">
            <h1 className="font-serif-display text-4xl sm:text-5xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase">
              THE COLLECTION ARCHIVE
            </h1>
            
            {/* Sort & Controls */}
            <div className="flex items-center gap-6 self-end md:self-auto">
              <span className="text-[10px] tracking-wider text-neutral-400 font-bold">
                SORT BY:
              </span>
              <select 
                value={filters.ordering} 
                onChange={(e) => updateFilter('ordering', e.target.value)}
                className="bg-transparent text-[10px] font-bold tracking-wider text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white focus:outline-none py-1 cursor-pointer"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value} className="bg-white dark:bg-black text-xs">{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filter - Desktop */}
          <aside className="hidden lg:block w-56 shrink-0 text-left">
            <div className="sticky top-28 space-y-6 glass-card">
              <FilterPanel />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 text-left">
            
            {/* SEARCH AND VISUAL SEARCH CONTAINER */}
            <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Text / Semantic Search box */}
              <div className="relative w-full md:max-w-md">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-sm" />
                <input
                  type="text"
                  placeholder="SEARCH CATALOG OR SEMANTIC TOPICS..."
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-neutral-100 dark:bg-neutral-900 border border-transparent focus:border-neutral-300 focus:outline-none text-xs uppercase tracking-wider font-bold"
                />
                
                {/* Visual Search Upload Button (Camera icon inside search input) */}
                <button
                  onClick={triggerFileInput}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
                  title="AI Visual Search (Upload Image)"
                >
                  <FiCamera className="text-sm" />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleVisualSearchUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <span className="text-[10px] tracking-wider text-neutral-400 font-bold uppercase hidden lg:inline-block">
                {total} PRODUCTS FOUND
              </span>
            </div>

            {/* Visual Search Status Alert */}
            {isVisualSearch && (
              <div className="mb-6 bg-neutral-100 dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FiCamera className="text-lumina-burgundy animate-pulse text-base" />
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">VISUAL SEARCH ACTIVE</p>
                    <p className="text-xs font-bold mt-0.5 text-neutral-900 dark:text-white">Showing visual matches for "{visualSearchImageName}"</p>
                  </div>
                </div>
                <button 
                  onClick={clearFilters}
                  className="p-1 border border-neutral-200 hover:border-black dark:border-neutral-800 dark:hover:border-white transition-colors"
                >
                  <FiX className="text-xs" />
                </button>
              </div>
            )}

            {/* Toolbar for mobile */}
            <div className="flex items-center justify-between lg:hidden mb-6">
              <button 
                onClick={() => setFilterOpen(!filterOpen)}
                className="flex items-center gap-2 px-4 py-2 border border-neutral-300 dark:border-neutral-800 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
              >
                <FiSliders className="text-xs" /> FILTERS
              </button>
              <span className="text-[10px] tracking-wider text-neutral-400 font-bold uppercase">
                {total} PRODUCTS FOUND
              </span>
            </div>

            {/* Mobile Filter Panel */}
            {filterOpen && (
              <div className="lg:hidden glass-card p-6 mb-8 text-left">
                <FilterPanel />
              </div>
            )}

            {/* Products Grid */}
            <div className="grid gap-x-8 gap-y-12 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {loading && products.length === 0
                ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
                : products.map((p) => <ProductCard key={p.id} product={p} />)
              }
            </div>

            {products.length === 0 && !loading && (
              <div className="text-center py-20 text-neutral-400">
                <FiSearch className="text-4xl mx-auto mb-4 opacity-20" />
                <p className="text-xs uppercase tracking-widest font-bold">No products found</p>
                <p className="mt-2 text-xs font-medium">Try adjusting your filters or search query</p>
                <button 
                  onClick={clearFilters} 
                  className="mt-6 px-6 py-2.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 text-[10px] tracking-widest font-bold uppercase hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
                >
                  CLEAR FILTERS
                </button>
              </div>
            )}

            {/* Total count display text */}
            {products.length > 0 && (
              <div className="text-center mt-16 space-y-4">
                <p className="text-[10px] tracking-wider text-neutral-400 font-bold uppercase">
                  Showing {products.length} of {total} products
                </p>
                <div className="w-48 h-0.5 bg-neutral-200 dark:bg-neutral-900 mx-auto">
                  <div 
                    className="h-full bg-neutral-900 dark:bg-white transition-all duration-500" 
                    style={{ width: `${Math.min((products.length / total) * 100, 100)}%` }}
                  />
                </div>
                
                {/* Load More Button */}
                {products.length < total && !loading && !isVisualSearch && (
                  <div className="pt-4">
                    <button
                      onClick={() => { const next = page + 1; setPage(next); fetchProducts(filters, next); }}
                      className="px-8 py-3.5 border border-neutral-900 dark:border-white text-neutral-900 dark:text-white text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                    >
                      LOAD MORE
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ShopPage;
