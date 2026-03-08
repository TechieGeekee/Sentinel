import { useState } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Link } from 'react-router-dom';
import {
  Search, ShoppingCart, User, Menu, Star, Heart, MessageSquare,
  ChevronRight, Mail, MapPin, Phone, ArrowRight, AlertTriangle,
  Shield, ExternalLink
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
  { id: 1, name: 'Wireless Noise-Cancelling Headphones', price: 299.99, rating: 4.8, reviews: 2341, image: '🎧', category: 'Electronics' },
  { id: 2, name: 'Mechanical Keyboard RGB Pro', price: 149.99, rating: 4.6, reviews: 1892, image: '⌨️', category: 'Electronics' },
  { id: 3, name: 'Ultra-Wide Curved Monitor 34"', price: 599.99, rating: 4.9, reviews: 876, image: '🖥️', category: 'Electronics' },
  { id: 4, name: 'Smart Fitness Watch', price: 249.99, rating: 4.5, reviews: 3201, image: '⌚', category: 'Wearables' },
  { id: 5, name: 'Portable Bluetooth Speaker', price: 79.99, rating: 4.3, reviews: 5123, image: '🔊', category: 'Audio' },
  { id: 6, name: 'USB-C Hub Multiport Adapter', price: 49.99, rating: 4.7, reviews: 1456, image: '🔌', category: 'Accessories' },
];

const BLOG_POSTS = [
  { id: 1, title: 'Top 10 Tech Gadgets of 2026', excerpt: 'Discover the most innovative gadgets...', date: 'Mar 5, 2026', comments: 42 },
  { id: 2, title: 'How to Build Your Dream Setup', excerpt: 'A complete guide to the perfect workspace...', date: 'Mar 3, 2026', comments: 28 },
  { id: 3, title: 'The Future of Wearable Tech', excerpt: 'Smart watches are getting smarter...', date: 'Feb 28, 2026', comments: 35 },
];

export default function TestSitePage() {
  const { analyzeUrl } = useSecurityContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [commentText, setCommentText] = useState('');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [fetchUrl, setFetchUrl] = useState('');
  const [attackLog, setAttackLog] = useState<{ action: string; detected: boolean; type: string }[]>([]);
  const [showAttackLog, setShowAttackLog] = useState(false);
  const [activeTab, setActiveTab] = useState<'shop' | 'blog' | 'login'>('shop');

  const simulateAttack = (url: string, action: string) => {
    const result = analyzeUrl(url, '192.168.1.' + Math.floor(Math.random() * 255), 'GET');
    setAttackLog(prev => [{ action, detected: result.isAttack, type: result.attackType || 'SAFE' }, ...prev].slice(0, 20));
    return result;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      simulateAttack(VULN_ACTIONS.search(searchQuery), `Search: "${searchQuery}"`);
    }
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      simulateAttack(VULN_ACTIONS.comment(commentText), `Comment: "${commentText}"`);
      setCommentText('');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUser.trim()) {
      simulateAttack(VULN_ACTIONS.login(loginUser), `Login attempt: "${loginUser}"`);
    }
  };

  const handleFetchUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (fetchUrl.trim()) {
      simulateAttack(VULN_ACTIONS.fetch(fetchUrl), `Fetch URL: "${fetchUrl}"`);
      setFetchUrl('');
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc', color: '#0f172a' }}>
      {/* Sentinel Detection Banner */}
      <div className="sticky top-0 z-50 bg-card border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-xs font-mono text-primary font-bold">SENTINEL MONITORING ACTIVE</span>
          <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAttackLog(!showAttackLog)}
            className="text-xs font-mono text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            <AlertTriangle className="w-3 h-3" />
            {attackLog.filter(a => a.detected).length} detected
          </button>
          <Link to="/" className="text-xs font-mono text-primary hover:underline flex items-center gap-1">
            <ExternalLink className="w-3 h-3" /> Dashboard
          </Link>
        </div>
      </div>

      {/* Attack Log Overlay */}
      {showAttackLog && attackLog.length > 0 && (
        <div className="fixed top-12 right-4 z-40 w-80 bg-card border border-border rounded-xl shadow-2xl p-4 animate-fade-in max-h-80 overflow-auto">
          <h4 className="text-xs font-mono text-muted-foreground uppercase mb-2">Detection Log</h4>
          {attackLog.map((log, i) => (
            <div key={i} className="flex items-center gap-2 py-1.5 border-b border-border/30 last:border-0">
              <span className={cn(
                "w-2 h-2 rounded-full flex-shrink-0",
                log.detected ? "bg-destructive" : "bg-cyber-green"
              )} />
              <span className="text-[10px] font-mono text-foreground truncate flex-1">{log.action}</span>
              <span className={cn(
                "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded",
                log.detected ? "bg-destructive/20 text-destructive" : "bg-cyber-green/20 text-cyber-green"
              )}>
                {log.detected ? log.type : 'SAFE'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Main Website Header */}
      <header style={{ background: '#1e293b' }} className="text-white">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-lg font-bold tracking-tight">🛒 TechShop</h1>
            <nav className="hidden md:flex items-center gap-4 text-sm">
              <button onClick={() => setActiveTab('shop')} className={cn("transition-colors", activeTab === 'shop' ? 'text-white' : 'text-white/60 hover:text-white')}>Shop</button>
              <button onClick={() => setActiveTab('blog')} className={cn("transition-colors", activeTab === 'blog' ? 'text-white' : 'text-white/60 hover:text-white')}>Blog</button>
              <button onClick={() => setActiveTab('login')} className={cn("transition-colors", activeTab === 'login' ? 'text-white' : 'text-white/60 hover:text-white')}>Account</button>
            </nav>
          </div>
          {/* Search Bar — VULNERABLE */}
          <form onSubmit={handleSearch} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 w-64">
            <Search className="w-4 h-4 text-white/50" />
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
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ background: '#ef4444' }}>3</span>
            </button>
            <button><User className="w-5 h-5 text-white/80" /></button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === 'shop' && (
          <div className="space-y-8">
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
                  <div
                    key={product.id}
                    className="rounded-xl border p-5 hover:shadow-lg transition-shadow cursor-pointer"
                    style={{ background: 'white', borderColor: '#e2e8f0' }}
                    onClick={() => simulateAttack(VULN_ACTIONS.product(String(product.id)), `View product #${product.id}`)}
                  >
                    <div className="text-4xl mb-3">{product.image}</div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ background: '#f1f5f9', color: '#64748b' }}>{product.category}</span>
                    <h4 className="font-semibold mt-2 text-sm" style={{ color: '#0f172a' }}>{product.name}</h4>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-0.5">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-medium" style={{ color: '#0f172a' }}>{product.rating}</span>
                      </div>
                      <span className="text-xs" style={{ color: '#94a3b8' }}>({product.reviews.toLocaleString()})</span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-lg font-bold" style={{ color: '#0f172a' }}>${product.price}</span>
                      <button className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors" style={{ background: '#6366f1' }}>
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* URL Fetcher — VULNERABLE TO SSRF */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>🔗 Product Preview from URL</h3>
              <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Paste a product URL to preview it (vulnerable to SSRF)</p>
              <form onSubmit={handleFetchUrl} className="flex gap-2">
                <input
                  value={fetchUrl}
                  onChange={e => setFetchUrl(e.target.value)}
                  placeholder="https://example.com/product..."
                  className="flex-1 px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                  style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-medium text-white" style={{ background: '#6366f1' }}>
                  Fetch
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'blog' && (
          <div className="space-y-8">
            <h3 className="text-lg font-bold" style={{ color: '#0f172a' }}>Latest Posts</h3>
            <div className="space-y-4">
              {BLOG_POSTS.map(post => (
                <div
                  key={post.id}
                  className="rounded-xl border p-5 hover:shadow-md transition-shadow cursor-pointer"
                  style={{ background: 'white', borderColor: '#e2e8f0' }}
                  onClick={() => simulateAttack(VULN_ACTIONS.page(`post-${post.id}.php`), `View post: "${post.title}"`)}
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

            {/* Comments — VULNERABLE TO XSS */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-3" style={{ color: '#0f172a' }}>💬 Leave a Comment</h3>
              <form onSubmit={handleComment} className="space-y-3">
                <textarea
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Write your comment... (try injecting <script> tags)"
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 resize-none"
                  style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-medium text-white" style={{ background: '#6366f1' }}>
                  Post Comment
                </button>
              </form>
            </div>

            {/* File download — VULNERABLE TO DIRECTORY TRAVERSAL */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>📁 Download Resources</h3>
              <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>Free downloadable guides (vulnerable to path traversal)</p>
              <div className="flex gap-2 flex-wrap">
                {['guide.pdf', '../../../etc/passwd', '../../config/database.yml'].map(file => (
                  <button
                    key={file}
                    onClick={() => simulateAttack(VULN_ACTIONS.file(file), `Download: "${file}"`)}
                    className="px-3 py-1.5 rounded-lg text-xs border hover:shadow-sm transition-shadow font-mono"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc', color: '#0f172a' }}
                  >
                    📄 {file}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'login' && (
          <div className="max-w-sm mx-auto space-y-6">
            {/* Login Form — VULNERABLE TO SQL INJECTION */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-lg font-bold mb-1" style={{ color: '#0f172a' }}>Welcome Back</h3>
              <p className="text-xs mb-5" style={{ color: '#94a3b8' }}>Sign in to your account (vulnerable to SQL/LDAP injection)</p>
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: '#374151' }}>Username</label>
                  <input
                    value={loginUser}
                    onChange={e => setLoginUser(e.target.value)}
                    placeholder="admin' OR '1'='1"
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block" style={{ color: '#374151' }}>Password</label>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    placeholder="password"
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: '#e2e8f0', background: '#f8fafc' }}
                  />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-lg text-sm font-medium text-white" style={{ background: '#6366f1' }}>
                  Sign In
                </button>
              </form>
            </div>

            {/* Redirect Test — VULNERABLE TO OPEN REDIRECT */}
            <div className="rounded-xl border p-6" style={{ background: 'white', borderColor: '#e2e8f0' }}>
              <h3 className="text-sm font-bold mb-1" style={{ color: '#0f172a' }}>🔗 Quick Links</h3>
              <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>External links (vulnerable to open redirect)</p>
              <div className="space-y-2">
                {[
                  { label: 'Partner Site', url: '//evil.com' },
                  { label: 'Help Center', url: 'https://help.example.com' },
                  { label: 'Phishing Link', url: '//phishing-site.com/login' },
                ].map(link => (
                  <button
                    key={link.label}
                    onClick={() => simulateAttack(VULN_ACTIONS.redirect(link.url), `Redirect: "${link.url}"`)}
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
            <p>Your one-stop shop for premium tech gadgets and accessories. This is a simulated vulnerable website for security testing.</p>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Contact</h4>
            <div className="space-y-2">
              <p className="flex items-center gap-2"><Mail className="w-3 h-3" /> support@techshop.test</p>
              <p className="flex items-center gap-2"><Phone className="w-3 h-3" /> +1 (555) 123-4567</p>
              <p className="flex items-center gap-2"><MapPin className="w-3 h-3" /> 123 Test Street, Demo City</p>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold text-sm mb-3">⚠️ Security Notice</h4>
            <p>This website is intentionally vulnerable for testing Sentinel's attack detection. All interactions are monitored.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
