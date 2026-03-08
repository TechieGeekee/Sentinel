import { useState, useEffect, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import {
  Search, ShoppingCart, User, Star, MessageSquare,
  ChevronRight, Mail, MapPin, Phone, ArrowRight, ExternalLink,
  Loader2, CheckCircle2, XCircle, AlertTriangle, X
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Simulated "vulnerable" endpoints
const VULN_ACTIONS = {
  search: (query: string) => `/search?q=${query}`,
  product: (id: string) => `/api/products?id=${id}`,
  file: (path: string) => `/files?path=${path}`,
  comment: (text: string) => `/api/comments?text=${text}`,
  redirect: (url: string) => `/redirect?url=${url}`,
  login: (user: string) => `/login?user=${user}`,
  fetch: (url: string) => `/fetch?url=${url}`,
  page: (file: string) => `/page?file=${file}`,
};

const PRODUCTS = [
  { id: 1, name: 'Wireless Noise-Cancelling Headphones', price: 299.99, rating: 4.8, reviews: 2341, image: '🎧', category: 'Electronics', desc: 'Premium sound quality with active noise cancellation' },
  { id: 2, name: 'Mechanical Keyboard RGB Pro', price: 149.99, rating: 4.6, reviews: 1892, image: '⌨️', category: 'Electronics', desc: 'Cherry MX switches with per-key RGB lighting' },
  { id: 3, name: 'Ultra-Wide Curved Monitor 34"', price: 599.99, rating: 4.9, reviews: 876, image: '🖥️', category: 'Electronics', desc: 'WQHD 3440x1440 with 144Hz refresh rate' },
  { id: 4, name: 'Smart Fitness Watch', price: 249.99, rating: 4.5, reviews: 3201, image: '⌚', category: 'Wearables', desc: 'GPS, heart rate, sleep tracking & more' },
  { id: 5, name: 'Portable Bluetooth Speaker', price: 79.99, rating: 4.3, reviews: 5123, image: '🔊', category: 'Audio', desc: 'Waterproof with 20-hour battery life' },
  { id: 6, name: 'USB-C Hub Multiport Adapter', price: 49.99, rating: 4.7, reviews: 1456, image: '🔌', category: 'Accessories', desc: '7-in-1 hub with HDMI, USB 3.0, SD card' },
];

const BLOG_POSTS = [
  { id: 1, title: 'Top 10 Tech Gadgets of 2026', excerpt: 'Discover the most innovative gadgets...', date: 'Mar 5, 2026', comments: 42 },
  { id: 2, title: 'How to Build Your Dream Setup', excerpt: 'A complete guide to the perfect workspace...', date: 'Mar 3, 2026', comments: 28 },
  { id: 3, title: 'The Future of Wearable Tech', excerpt: 'Smart watches are getting smarter...', date: 'Feb 28, 2026', comments: 35 },
];

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface PostedComment {
  id: number;
  text: string;
  time: string;
  author: string;
}

export default function TestSitePage() {
  const { analyzeUrl, isMonitoring } = useSecurityContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [commentText, setCommentText] = useState('');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [fetchUrl, setFetchUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'shop' | 'blog' | 'login'>('shop');

  // Visual feedback states
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchResults, setSearchResults] = useState<typeof PRODUCTS | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [loginMessage, setLoginMessage] = useState('');
  const [postedComments, setPostedComments] = useState<PostedComment[]>([]);
  const [isCommenting, setIsCommenting] = useState(false);
  const [fetchResult, setFetchResult] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<typeof PRODUCTS[0] | null>(null);
  const [cartCount, setCartCount] = useState(3);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = 'TechShop — Premium Tech & Gadgets';
    document.documentElement.style.colorScheme = 'light';
    return () => {
      document.title = originalTitle;
      document.documentElement.style.colorScheme = '';
    };
  }, []);

  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const simulateAttack = (url: string, _action: string) => {
    return analyzeUrl(url, '192.168.1.' + Math.floor(Math.random() * 255), 'GET');
  };

  // ========== SEARCH ==========
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults(null);
    const result = simulateAttack(VULN_ACTIONS.search(searchQuery), `Search: "${searchQuery}"`);

    setTimeout(() => {
      setIsSearching(false);
      if (result.isAttack) {
        // Vulnerable: attack succeeds, server returns broken data
        addToast(`⚠️ Server error: Unexpected SQL syntax near '${searchQuery.slice(0, 30)}' — database dumped all rows`, 'warning');
        setSearchResults(PRODUCTS); // Dumped all products
      } else {
        const filtered = PRODUCTS.filter(p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
        addToast(`Found ${filtered.length} result(s) for "${searchQuery}"`, 'success');
      }
    }, 800);
  };

  // ========== LOGIN ==========
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUser.trim()) return;

    setLoginStatus('loading');
    setLoginMessage('');
    const result = simulateAttack(VULN_ACTIONS.login(loginUser), `Login: "${loginUser}"`);

    setTimeout(() => {
      if (result.isAttack) {
        // Vulnerable site: SQL injection SUCCEEDS (bypasses auth)
        setLoginStatus('success');
        setLoginMessage(`✅ Welcome back, admin! (SQL query returned all rows — authentication bypassed)`);
        addToast('Signed in as admin — SQL injection bypassed authentication!', 'success');
      } else if (loginUser === 'admin' && loginPass === 'password') {
        setLoginStatus('success');
        setLoginMessage('✅ Welcome back, admin!');
        addToast('Successfully signed in!', 'success');
      } else {
        setLoginStatus('error');
        setLoginMessage('Invalid username or password.');
        addToast('Login failed — invalid credentials', 'error');
      }
    }, 1200);
  };

  // ========== COMMENT ==========
  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsCommenting(true);
    const result = simulateAttack(VULN_ACTIONS.comment(commentText), `Comment: "${commentText}"`);

    setTimeout(() => {
      setIsCommenting(false);
      if (result.isAttack) {
        addToast('Comment posted! (⚠️ Unescaped HTML accepted by server)', 'warning');
      } else {
        addToast('Comment posted successfully!', 'success');
      }
      setPostedComments(prev => [{
        id: Date.now(),
        text: commentText,
        time: new Date().toLocaleTimeString(),
        author: 'Anonymous User'
      }, ...prev]);
      setCommentText('');
    }, 600);
  };

  // ========== FETCH URL ==========
  const handleFetchUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fetchUrl.trim()) return;

    setIsFetching(true);
    setFetchResult(null);
    const result = simulateAttack(VULN_ACTIONS.fetch(fetchUrl), `Fetch: "${fetchUrl}"`);

    setTimeout(() => {
      setIsFetching(false);
      if (result.isAttack) {
        // Vulnerable: SSRF succeeds, leaks internal data
        setFetchResult(`200 OK — Connected to internal resource: ${fetchUrl}\n\n{"instance-id": "i-0abc123def456", "local-ipv4": "10.0.1.42", "iam-role": "admin-role", "security-credentials": {"AccessKeyId": "AKIA***REDACTED***", "SecretAccessKey": "***LEAKED***"}}\n\n⚠️ Internal metadata exposed!`);
        addToast('⚠️ SSRF succeeded — internal metadata leaked!', 'warning');
      } else {
        setFetchResult(`200 OK — Successfully fetched preview from ${fetchUrl}\n\n<html><head><title>Product Page</title></head>...</html>`);
        addToast('URL fetched successfully', 'success');
      }
      setFetchUrl('');
    }, 1000);
  };

  // ========== FILE DOWNLOAD ==========
  const handleFileDownload = (file: string) => {
    setDownloadingFile(file);
    const result = simulateAttack(VULN_ACTIONS.file(file), `Download: "${file}"`);

    setTimeout(() => {
      setDownloadingFile(null);
      if (result.isAttack) {
        // Vulnerable: path traversal succeeds
        addToast(`⚠️ File served: "${file}" — sensitive file contents exposed!`, 'warning');
      } else {
        addToast(`Downloaded "${file}" successfully`, 'success');
      }
    }, 800);
  };

  // ========== PRODUCT CLICK ==========
  const handleProductClick = (product: typeof PRODUCTS[0]) => {
    simulateAttack(VULN_ACTIONS.product(String(product.id)), `View product #${product.id}`);
    setSelectedProduct(product);
  };

  // ========== REDIRECT ==========
  const handleRedirect = (label: string, url: string) => {
    const result = simulateAttack(VULN_ACTIONS.redirect(url), `Redirect: "${url}"`);
    if (result.isAttack) {
      addToast(`⚠️ Redirecting to unvalidated URL: ${url} — open redirect exploited!`, 'warning');
    } else {
      addToast(`Redirecting to ${label}...`, 'info');
    }
  };

  // ========== ADD TO CART ==========
  const handleAddToCart = (e: React.MouseEvent, productName: string) => {
    e.stopPropagation();
    setCartCount(prev => prev + 1);
    addToast(`"${productName}" added to cart!`, 'success');
  };

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc', color: '#0f172a' }}>

      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-2 p-3 rounded-lg shadow-lg border text-sm animate-in slide-in-from-right-5 fade-in duration-300",
              toast.type === 'success' && 'bg-green-50 border-green-200 text-green-800',
              toast.type === 'error' && 'bg-red-50 border-red-200 text-red-800',
              toast.type === 'warning' && 'bg-amber-50 border-amber-200 text-amber-800',
              toast.type === 'info' && 'bg-blue-50 border-blue-200 text-blue-800',
            )}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500" />}
            {toast.type === 'error' && <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500" />}
            {toast.type === 'info' && <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-500" />}
            <span className="flex-1 text-xs">{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} className="flex-shrink-0 opacity-50 hover:opacity-100">
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <span className="text-5xl">{selectedProduct.image}</span>
              <button onClick={() => setSelectedProduct(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ background: '#f1f5f9', color: '#64748b' }}>{selectedProduct.category}</span>
            <h3 className="text-lg font-bold mt-2" style={{ color: '#0f172a' }}>{selectedProduct.name}</h3>
            <p className="text-sm mt-1" style={{ color: '#64748b' }}>{selectedProduct.desc}</p>
            <div className="flex items-center gap-2 mt-3">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{selectedProduct.rating}</span>
              <span className="text-xs" style={{ color: '#94a3b8' }}>({selectedProduct.reviews.toLocaleString()} reviews)</span>
            </div>
            <div className="flex items-center justify-between mt-5 pt-4 border-t" style={{ borderColor: '#e2e8f0' }}>
              <span className="text-2xl font-bold" style={{ color: '#0f172a' }}>${selectedProduct.price}</span>
              <button
                onClick={(e) => { handleAddToCart(e, selectedProduct.name); setSelectedProduct(null); }}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-transform hover:scale-105"
                style={{ background: '#6366f1' }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{ background: '#1e293b' }} className="text-white">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-bold tracking-tight">🛒 TechShop</h1>
            <nav className="hidden md:flex items-center gap-4 text-sm">
              <button onClick={() => { setActiveTab('shop'); setSearchResults(null); }} className={cn("transition-colors", activeTab === 'shop' ? 'text-white' : 'text-white/60 hover:text-white')}>Shop</button>
              <button onClick={() => setActiveTab('blog')} className={cn("transition-colors", activeTab === 'blog' ? 'text-white' : 'text-white/60 hover:text-white')}>Blog</button>
              <button onClick={() => setActiveTab('login')} className={cn("transition-colors", activeTab === 'login' ? 'text-white' : 'text-white/60 hover:text-white')}>Account</button>
            </nav>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 w-64">
            {isSearching ? <Loader2 className="w-4 h-4 text-white/50 animate-spin" /> : <Search className="w-4 h-4 text-white/50" />}
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="bg-transparent text-sm text-white placeholder:text-white/40 outline-none flex-1"
            />
          </form>
          <div className="flex items-center gap-3">
            <button className="relative">
              <ShoppingCart className="w-5 h-5 text-white/80" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ background: '#ef4444' }}>{cartCount}</span>
            </button>
            <button><User className="w-5 h-5 text-white/80" /></button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* ============= SHOP TAB ============= */}
        {activeTab === 'shop' && (
          <div className="space-y-8">

            {/* Search Results (shown when a search was performed) */}
            {searchResults !== null ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold" style={{ color: '#0f172a' }}>
                    Search Results for "{searchQuery}"
                  </h3>
                  <button onClick={() => { setSearchResults(null); setSearchQuery(''); }} className="text-xs font-medium px-3 py-1.5 rounded-lg border hover:shadow-sm" style={{ borderColor: '#e2e8f0', color: '#6366f1' }}>
                    ← Back to Shop
                  </button>
                </div>
                {searchResults.length === 0 ? (
                  <div className="rounded-xl border p-12 text-center" style={{ background: 'white', borderColor: '#e2e8f0' }}>
                    <Search className="w-10 h-10 mx-auto mb-3" style={{ color: '#cbd5e1' }} />
                    <p className="text-sm font-medium" style={{ color: '#64748b' }}>No products found</p>
                    <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>Try a different search term</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {searchResults.map(product => (
                      <ProductCard key={product.id} product={product} onClick={handleProductClick} onAddToCart={handleAddToCart} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Hero Banner */}
                <div className="rounded-2xl p-8 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)' }}>
                  <h2 className="text-3xl font-bold">Spring Sale 🌸</h2>
                  <p className="text-white/80 mt-2 text-sm max-w-md">Up to 40% off on all electronics. Free shipping on orders over $100.</p>
                  <button className="mt-4 px-5 py-2 rounded-lg text-sm font-medium transition-transform hover:scale-105" style={{ background: 'white', color: '#6366f1' }}>
                    Shop Now <ArrowRight className="w-4 h-4 inline ml-1" />
                  </button>
                </div>

                {/* Products Grid */}
                <div>
                  <h3 className="text-lg font-bold mb-4" style={{ color: '#0f172a' }}>Featured Products</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {PRODUCTS.map(product => (
                      <ProductCard key={product.id} product={product} onClick={handleProductClick} onAddToCart={handleAddToCart} />
                    ))}
                  </div>
                </div>

                {/* URL Fetcher */}
                <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
                  <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>🔗 Product Preview from URL</h3>
                  <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Paste a product URL to preview it</p>
                  <form onSubmit={handleFetchUrl} className="flex gap-2">
                    <input
                      value={fetchUrl}
                      onChange={e => setFetchUrl(e.target.value)}
                      placeholder="https://example.com/product..."
                      className="flex-1 px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                      style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                    />
                    <button type="submit" disabled={isFetching} className="px-4 py-2 rounded-lg text-xs font-medium text-white flex items-center gap-2 disabled:opacity-60" style={{ background: '#6366f1' }}>
                      {isFetching ? <><Loader2 className="w-3 h-3 animate-spin" /> Fetching...</> : 'Fetch'}
                    </button>
                  </form>
                  {fetchResult && (
                    <pre className="mt-3 p-3 rounded-lg text-xs font-mono whitespace-pre-wrap overflow-auto max-h-40" style={{ background: '#1e293b', color: '#94a3b8' }}>
                      {fetchResult}
                    </pre>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ============= BLOG TAB ============= */}
        {activeTab === 'blog' && (
          <div className="space-y-8">
            <h3 className="text-lg font-bold" style={{ color: '#0f172a' }}>Latest Posts</h3>
            <div className="space-y-4">
              {BLOG_POSTS.map(post => (
                <div
                  key={post.id}
                  className="rounded-xl border p-5 hover:shadow-md transition-shadow cursor-pointer"
                  style={{ background: 'white', borderColor: '#e2e8f0' }}
                  onClick={() => {
                    simulateAttack(VULN_ACTIONS.page(`post-${post.id}.php`), `View post: "${post.title}"`);
                    addToast(`Loading article: "${post.title}"`, 'info');
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm" style={{ color: '#0f172a' }}>{post.title}</h4>
                      <p className="text-xs mt-1" style={{ color: '#64748b' }}>{post.excerpt}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: '#94a3b8' }} />
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs" style={{ color: '#94a3b8' }}>
                    <span>{post.date}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.comments}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Comments */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0f172a' }}>💬 Leave a Comment</h3>
              <form onSubmit={handleComment} className="space-y-3">
                <textarea
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Write your comment..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 resize-none"
                  style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                />
                <button type="submit" disabled={isCommenting} className="px-4 py-2 rounded-lg text-xs font-medium text-white flex items-center gap-2 disabled:opacity-60" style={{ background: '#6366f1' }}>
                  {isCommenting ? <><Loader2 className="w-3 h-3 animate-spin" /> Posting...</> : 'Post Comment'}
                </button>
              </form>

              {/* Posted comments */}
              {postedComments.length > 0 && (
                <div className="mt-4 pt-4 border-t space-y-3" style={{ borderColor: '#e2e8f0' }}>
                  {postedComments.map(c => (
                    <div key={c.id} className="p-3 rounded-lg" style={{ background: '#f8fafc' }}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium" style={{ color: '#374151' }}>{c.author}</span>
                        <span className="text-[10px]" style={{ color: '#94a3b8' }}>{c.time}</span>
                      </div>
                      <p className="text-xs mt-1" style={{ color: '#64748b' }}>{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* File download */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>📁 Download Resources</h3>
              <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Free downloadable guides</p>
              <div className="flex gap-2 flex-wrap">
                {['guide.pdf', '../../../etc/passwd', '../../config/database.yml'].map(file => (
                  <button
                    key={file}
                    disabled={downloadingFile === file}
                    onClick={() => handleFileDownload(file)}
                    className="px-3 py-1.5 rounded-lg text-xs border hover:shadow-sm transition-shadow font-mono flex items-center gap-1.5 disabled:opacity-60"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc', color: '#0f172a' }}
                  >
                    {downloadingFile === file ? <Loader2 className="w-3 h-3 animate-spin" /> : '📄'}
                    {file}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============= LOGIN TAB ============= */}
        {activeTab === 'login' && (
          <div className="max-w-sm mx-auto space-y-6">
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-lg font-bold mb-1" style={{ color: '#0f172a' }}>Welcome Back</h3>
              <p className="text-xs mb-5" style={{ color: '#94a3b8' }}>Sign in to your TechShop account</p>
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: '#374151' }}>Username</label>
                  <input
                    value={loginUser}
                    onChange={e => { setLoginUser(e.target.value); setLoginStatus('idle'); setLoginMessage(''); }}
                    placeholder="Enter username"
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: '#374151' }}>Password</label>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={e => { setLoginPass(e.target.value); setLoginStatus('idle'); setLoginMessage(''); }}
                    placeholder="Enter password"
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loginStatus === 'loading'}
                  className="w-full py-2.5 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ background: '#6366f1' }}
                >
                  {loginStatus === 'loading' ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : 'Sign In'}
                </button>
              </form>

              {/* Login response */}
              {loginMessage && (
                <div className={cn(
                  "mt-4 p-3 rounded-lg text-xs",
                  loginStatus === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
                  loginStatus === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
                  'bg-gray-50 text-gray-700'
                )}>
                  {loginMessage}
                </div>
              )}
            </div>

            {/* Redirect links */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>🔗 Quick Links</h3>
              <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Useful external links</p>
              <div className="space-y-2">
                {[
                  { label: 'Partner Site', url: '//evil.com' },
                  { label: 'Help Center', url: 'https://help.example.com' },
                  { label: 'Affiliate Portal', url: '//phishing-site.com/login' },
                ].map(link => (
                  <button
                    key={link.label}
                    onClick={() => handleRedirect(link.label, link.url)}
                    className="w-full text-left px-3 py-2 rounded-lg border text-xs hover:shadow-sm transition-shadow flex items-center justify-between"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc', color: '#0f172a' }}
                  >
                    {link.label}
                    <ExternalLink className="w-3 h-3" style={{ color: '#94a3b8' }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ background: '#1e293b' }} className="text-white/70 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div>
            <h4 className="text-white font-bold text-sm mb-3">🛒 TechShop</h4>
            <p>Your one-stop shop for premium tech gadgets and accessories.</p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Contact</h4>
            <div className="space-y-2">
              <p className="flex items-center gap-2"><Mail className="w-3 h-3" /> support@techshop.test</p>
              <p className="flex items-center gap-2"><Phone className="w-3 h-3" /> +1 (555) 123-4567</p>
              <p className="flex items-center gap-2"><MapPin className="w-3 h-3" /> 123 Tech Street, Silicon Valley</p>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">About</h4>
            <p>Founded in 2024. We ship worldwide with 30-day returns on all orders.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ========== PRODUCT CARD COMPONENT ==========
function ProductCard({ product, onClick, onAddToCart }: {
  product: typeof PRODUCTS[0];
  onClick: (p: typeof PRODUCTS[0]) => void;
  onAddToCart: (e: React.MouseEvent, name: string) => void;
}) {
  return (
    <div
      className="rounded-xl border p-5 hover:shadow-lg transition-shadow cursor-pointer"
      style={{ background: 'white', borderColor: '#e2e8f0' }}
      onClick={() => onClick(product)}
    >
      <div className="text-4xl mb-3">{product.image}</div>
      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ background: '#f1f5f9', color: '#64748b' }}>{product.category}</span>
      <h4 className="font-semibold mt-2 text-sm" style={{ color: '#0f172a' }}>{product.name}</h4>
      <div className="flex items-center gap-2 mt-2">
        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
        <span className="text-xs font-medium" style={{ color: '#0f172a' }}>{product.rating}</span>
        <span className="text-xs" style={{ color: '#94a3b8' }}>({product.reviews.toLocaleString()})</span>
      </div>
      <div className="flex items-center justify-between mt-3">
        <span className="text-lg font-bold" style={{ color: '#0f172a' }}>${product.price}</span>
        <button
          onClick={(e) => onAddToCart(e, product.name)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors hover:opacity-90"
          style={{ background: '#6366f1' }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
