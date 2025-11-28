import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, ShoppingBag, User, Upload, TrendingUp, ShieldCheck, 
  Code, Zap, MessageSquare, Menu, X, DollarSign, BarChart3, 
  Cpu, Package, ArrowRight, Star, Lock, CreditCard, Smartphone, Globe,
  CheckCircle2, Circle, Rocket, Server, Scale, Eye, LayoutDashboard, Wallet,
  Database, Key, Copy, Terminal, Link2, FileText, Loader2, AlertCircle, RefreshCw, Wifi, WifiOff, LogOut, Mail, CloudLightning, Globe2, Building2, Github, Command, HelpCircle, Monitor, Laptop, MousePointer, FolderUp, Download, ExternalLink, ChevronRight
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { MOCK_AGENTS, MOCK_REVENUE_DATA } from './constants';
import { generateAgentDescription, chatWithFounderCoach } from './services/geminiService';
import { supabase, isSupabaseConfigured, checkConnection } from './services/supabaseClient';
import { createClient, Session } from '@supabase/supabase-js';
import { Agent, AgentCategory, DeliveryMethod, ChatMessage } from './types';

// --- Icons & UI Elements ---

const Logo = () => (
  <div className="flex items-center gap-2 group cursor-pointer">
    <div className="w-10 h-10 bg-brand-white rounded-lg flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform duration-300">
      <div className="absolute inset-0 bg-brand-blue opacity-0 group-hover:opacity-20 transition-opacity"></div>
      <ShoppingBag className="text-brand-black w-6 h-6 z-10" strokeWidth={2.5} />
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-brand-green rounded-tl-md z-20"></div>
    </div>
    <div className="flex flex-col">
      <span className="font-black text-xl text-brand-white leading-none tracking-tighter">AGENT</span>
      <span className="font-bold text-sm text-brand-blue leading-none tracking-widest uppercase">ZONE</span>
    </div>
  </div>
);

const Badge = ({ children, color = 'blue' }: { children?: React.ReactNode, color?: 'blue' | 'green' | 'red' }) => {
  const colors = {
    blue: 'bg-blue-900/30 text-blue-400 border-blue-500/30',
    green: 'bg-green-900/30 text-green-400 border-green-500/30',
    red: 'bg-red-900/30 text-red-400 border-red-500/30'
  };
  return (
    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${colors[color]}`}>
      {children}
    </span>
  );
};

// --- Contexts ---
type ViewMode = 'founder' | 'seller';
const ViewModeContext = React.createContext<{
  mode: ViewMode;
  toggleMode: () => void;
}>({ mode: 'founder', toggleMode: () => {} });

// --- Components ---

const AuthPage = ({ onLogin }: { onLogin: () => void }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // SAFETY GUARD: Prevent login attempt if Supabase is not configured
    if (!isSupabaseConfigured) {
        setError("DEMO MODE: Database disconnected. Please connect Supabase in the Dashboard to login.");
        return;
    }

    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert("Account created! You are now logged in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      onLogin(); // Trigger parent refresh if needed
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-brand-gray border border-gray-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-20 pointer-events-none"></div>
        
        <div className="relative z-10 text-center mb-8">
          <div className="w-16 h-16 bg-brand-blue/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-brand-blue/30">
            <Lock className="w-8 h-8 text-brand-blue" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">IDENTITY CHECK</h2>
          <p className="text-gray-500 text-sm mt-2">SECURE END-TO-END ENCRYPTED LOGIN</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6 relative z-10">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">User Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
                placeholder="agent@example.com"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Passcode</label>
            <div className="relative">
              <Key className="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-brand-white hover:bg-brand-blue hover:text-white text-black font-black py-4 rounded-lg transition-all transform active:scale-95 disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : (isSignUp ? 'ESTABLISH IDENTITY' : 'ACCESS TERMINAL')}
          </button>
        </form>

        <div className="mt-6 text-center relative z-10">
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-gray-500 hover:text-brand-white text-xs font-bold uppercase tracking-widest transition-colors"
          >
            {isSignUp ? "Already Verified? Login" : "New User? Create Identity"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ session }: { session: Session | null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { mode, toggleMode } = React.useContext(ViewModeContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
        await supabase.auth.signOut();
    }
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path ? "text-brand-blue font-bold" : "text-gray-400 hover:text-brand-white";

  return (
    <nav className="bg-brand-black/90 backdrop-blur-xl border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <Link to="/">
              <Logo />
            </Link>
            <div className="hidden md:block">
              <div className="ml-12 flex items-baseline space-x-8">
                <Link to="/" className={`text-sm transition-colors ${isActive('/')}`}>MARKET</Link>
                <Link to="/sell" className={`text-sm transition-colors ${isActive('/sell')}`}>SELL AGENT</Link>
                <Link to="/dashboard" className={`text-sm transition-colors ${isActive('/dashboard')}`}>
                  {mode === 'founder' ? 'COMMAND CENTER' : 'CREATOR STUDIO'}
                </Link>
                {mode === 'founder' && (
                   <Link to="/coach" className={`text-sm transition-colors ${isActive('/coach')}`}>ARCHITECT</Link>
                )}
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6 space-x-6">
              
              {/* Persona Switcher */}
              <button 
                onClick={toggleMode}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all ${
                  mode === 'founder' 
                    ? 'bg-purple-900/20 border-purple-500/50 text-purple-400 hover:bg-purple-900/30' 
                    : 'bg-orange-900/20 border-orange-500/50 text-orange-400 hover:bg-orange-900/30'
                }`}
              >
                <Eye className="w-3 h-3" />
                VIEW: {mode === 'founder' ? 'FOUNDER' : 'SELLER'}
              </button>

              <div className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-900/20 px-3 py-1.5 rounded-full border border-green-900">
                <ShieldCheck className="w-3 h-3" />
                SECURE
              </div>
              
              {session ? (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-gray-500 uppercase">Logged In</div>
                    <div className="text-xs font-bold text-white max-w-[100px] truncate">{session.user.email}</div>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 bg-gray-800 hover:bg-red-900/20 hover:text-red-500 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link to="/sell" className="px-4 py-2 bg-brand-white text-black text-xs font-bold rounded hover:bg-brand-blue hover:text-white transition-colors">
                  LOGIN
                </Link>
              )}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none">
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-brand-black border-b border-gray-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" className="text-gray-300 hover:text-brand-blue block px-3 py-2 rounded-md text-base font-bold">MARKET</Link>
            <Link to="/sell" className="text-gray-300 hover:text-brand-blue block px-3 py-2 rounded-md text-base font-bold">SELL AGENT</Link>
            <Link to="/dashboard" className="text-gray-300 hover:text-brand-blue block px-3 py-2 rounded-md text-base font-bold">STATS</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

// --- PAYMENT INTEGRATION (STRIPE GLOBAL) ---

const StripeModal = ({ isOpen, onClose, price, name }: { isOpen: boolean, onClose: () => void, price: number, name: string }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handlePayment = async () => {
    setLoading(true);
    // Simulate API call to Stripe Backend
    setTimeout(() => {
        setLoading(false);
        setStep(2); // Success State
        // Simulate DB Update
        setTimeout(() => {
            onClose();
            setStep(1);
        }, 3000);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      {step === 1 ? (
          <div className="bg-white text-black w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl animate-pop flex flex-col md:flex-row h-[500px]">
            {/* LEFT: Product Info */}
            <div className="md:w-1/2 bg-gray-50 p-8 flex flex-col justify-between border-r border-gray-200">
                <div>
                    <div className="flex items-center gap-2 text-gray-500 font-bold mb-6">
                        <div className="w-8 h-8 bg-black text-white rounded flex items-center justify-center font-bold">A</div>
                        The Agent Zone Inc.
                    </div>
                    <p className="text-gray-500 text-sm uppercase font-bold tracking-widest mb-1">Payable Amount</p>
                    <div className="text-5xl font-black text-black tracking-tight mb-8">${price.toFixed(2)}</div>
                    
                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Package className="text-brand-blue" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg">{name}</h4>
                            <p className="text-sm text-gray-500 leading-tight">License: Commercial Standard</p>
                            <p className="text-sm text-gray-500 leading-tight">Delivery: Instant Cloud Access</p>
                        </div>
                    </div>
                </div>
                <div className="text-xs text-gray-400">
                    Powered by <span className="font-bold text-slate-800">Stripe</span> | Global Secure Checkout
                </div>
            </div>

            {/* RIGHT: Form */}
            <div className="md:w-1/2 p-8 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg">Pay with Card</h3>
                    <button onClick={onClose}><X className="text-gray-400 hover:text-black"/></button>
                </div>

                <div className="space-y-4 flex-1">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Email</label>
                        <input type="email" placeholder="you@company.com" className="w-full border border-gray-300 rounded p-3 text-sm focus:border-brand-blue outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Card Information</label>
                        <div className="border border-gray-300 rounded overflow-hidden">
                            <input type="text" placeholder="1234 4242 4242 4242" className="w-full p-3 text-sm outline-none border-b border-gray-300" />
                            <div className="flex">
                                <input type="text" placeholder="MM / YY" className="w-1/2 p-3 text-sm outline-none border-r border-gray-300" />
                                <input type="text" placeholder="CVC" className="w-1/2 p-3 text-sm outline-none" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Cardholder Name</label>
                        <input type="text" placeholder="Full Name" className="w-full border border-gray-300 rounded p-3 text-sm focus:border-brand-blue outline-none" />
                    </div>
                </div>

                <button 
                    onClick={handlePayment}
                    disabled={loading}
                    className="w-full bg-[#635bff] hover:bg-[#4b43c5] text-white font-bold py-4 rounded-lg mt-6 flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-4 h-4" />}
                    {loading ? 'Processing...' : `Pay $${price.toFixed(2)}`}
                </button>
            </div>
          </div>
      ) : (
          <div className="bg-white text-black p-8 rounded-2xl flex flex-col items-center animate-pop max-w-sm w-full text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-black mb-2">Payment Successful</h3>
              <p className="text-gray-500 text-sm mb-6">Your agent license has been transferred to your account vault.</p>
              <button className="text-xs font-bold text-gray-400">Redirecting to Dashboard...</button>
          </div>
      )}
    </div>
  );
};

const AgentCard: React.FC<{ agent: Agent, onBuy: (agent: Agent) => void }> = ({ agent, onBuy }) => {
  return (
    <div className="group relative bg-brand-gray border border-gray-800 rounded-2xl overflow-hidden hover:border-brand-blue transition-all duration-300 hover:shadow-2xl hover:shadow-brand-blue/20">
      <div className="relative h-48 overflow-hidden bg-gray-900">
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black to-transparent z-10"></div>
        <img src={agent.imageUrl} alt={agent.name} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700 group-hover:opacity-100" />
        <div className="absolute top-3 right-3 z-20">
          <Badge color="blue">{agent.category}</Badge>
        </div>
        <div className="absolute bottom-3 left-3 z-20 flex gap-1">
           {agent.tags?.map(t => <span key={t} className="text-[10px] bg-brand-black/80 text-gray-300 px-2 py-1 rounded border border-gray-700">{t}</span>)}
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-black text-brand-white group-hover:text-brand-blue transition-colors">{agent.name}</h3>
        </div>
        
        <div className="flex items-center gap-2 mb-4">
           <div className="flex text-yellow-500">
             {[...Array(5)].map((_, i) => (
               <Star key={i} className={`w-3 h-3 ${i < Math.floor(agent.rating) ? 'fill-current' : 'text-gray-700'}`} />
             ))}
           </div>
           <span className="text-xs text-gray-500">({agent.reviews} verified)</span>
        </div>

        <p className="text-gray-400 text-sm mb-6 line-clamp-2 h-10 leading-relaxed font-light">{agent.description}</p>
        
        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">License</span>
            <span className="text-xl font-black text-brand-white">${agent.price}</span>
          </div>
          <button 
            onClick={() => onBuy(agent)}
            className="bg-brand-white hover:bg-brand-blue hover:text-white text-brand-black text-sm font-bold py-3 px-6 rounded-lg transition-all flex items-center gap-2 group/btn"
          >
            BUY <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Pages ---

const Marketplace = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [buyingAgent, setBuyingAgent] = useState<Agent | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  
  // FETCH REAL DATA FROM SUPABASE
  useEffect(() => {
    const fetchAgents = async () => {
      // IF KEYS ARE MISSING, SKIP NETWORK CALL AND USE MOCKS
      if (!isSupabaseConfigured) {
        console.warn("Supabase not configured. Using Mock Data.");
        setAgents(MOCK_AGENTS);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // "select *" means "get everything"
        // REMOVED .order('created_at') to prevent crashes if column is missing
        const { data, error } = await supabase
          .from('agents')
          .select('*');

        if (error) {
            // Check if table missing
            if (error.code === '42P01') {
                console.warn("Table not found. DB needs seed.");
                setAgents([]); // Real DB is empty/broken, so show empty state
            } else {
                throw error;
            }
        }

        if (data && data.length > 0) {
          // MAP SNAKE_CASE (DB) TO CAMELCASE (APP)
          const mappedAgents: Agent[] = data.map((d: any) => ({
            id: d.id,
            name: d.name,
            description: d.description,
            price: d.price,
            category: d.category as AgentCategory,
            rating: 4.8, // Default for new agents
            reviews: d.sales || 0, // Use sales as review count proxy for now
            deliveryMethod: d.delivery_method as DeliveryMethod,
            imageUrl: d.image_url || `https://picsum.photos/400/300?random=${d.id}`,
            tags: d.tags || ['AI', 'Agent'],
            sellerName: d.seller_name || 'Anonymous',
            sales: d.sales || 0
          }));
          setAgents(mappedAgents);
        } else {
             // DB IS CONNECTED BUT EMPTY
             setAgents([]);
        }
      } catch (err: any) {
        console.error('Error fetching agents:', err.message || JSON.stringify(err));
        // If error is strictly network, keep empty
        setAgents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  const seedDatabase = async () => {
        if (!isSupabaseConfigured) {
            alert("Cannot seed database in Demo Mode. Connect Supabase first.");
            return;
        }
        setSeeding(true);
        try {
            // Loop through mock agents and insert them
            for (const agent of MOCK_AGENTS) {
                await supabase.from('agents').insert({
                    name: agent.name,
                    description: agent.description,
                    price: agent.price,
                    category: agent.category,
                    seller_name: agent.sellerName,
                    image_url: agent.imageUrl,
                    delivery_method: agent.deliveryMethod,
                    tags: agent.tags,
                    sales: agent.sales
                });
            }
            alert("Database Seeded Successfully! Refreshing...");
            window.location.reload();
        } catch (e: any) {
            console.error(e);
            alert("Seeding failed: " + (e.message || "Unknown error"));
        } finally {
            setSeeding(false);
        }
    }

  const filteredAgents = selectedCategory === 'All' 
    ? agents 
    : agents.filter(a => a.category === selectedCategory);

  return (
    <div className="min-h-screen bg-brand-black pb-20">
      {/* Hero Section */}
      <div className="relative border-b border-gray-800 bg-brand-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-blue text-xs font-bold uppercase tracking-widest mb-6">
              <Globe className="w-3 h-3" /> The Global Monolith for AI
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-brand-white tracking-tighter mb-6 leading-none">
              DEPLOY <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-green">INTELLIGENCE</span><br/>
              IN SECONDS.
            </h1>
            <p className="text-xl text-gray-400 mb-10 max-w-2xl font-light">
              The Agent Zone is the world's premier marketplace for buying, selling, and deploying autonomous agents. Verified code, secure delivery, instant access.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="px-8 py-4 bg-brand-blue hover:bg-blue-600 text-white rounded-lg font-bold text-lg transition-all transform hover:-translate-y-1">
                Explore The Zone
              </button>
              <Link to="/sell" className="px-8 py-4 bg-transparent border border-gray-700 hover:border-brand-white text-white rounded-lg font-bold text-lg transition-all">
                Start Selling
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative Grid */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-[linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 pointer-events-none mask-image-gradient"></div>
      </div>

      {/* Filter & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!isSupabaseConfigured && (
             <div className="mb-8 p-4 bg-orange-900/10 border border-orange-500/30 rounded-xl flex items-center justify-between">
                 <div className="flex items-center gap-3">
                     <AlertCircle className="w-5 h-5 text-orange-500" />
                     <div>
                         <p className="text-orange-400 font-bold text-sm">Demo Mode Active</p>
                         <p className="text-gray-500 text-xs">You are viewing local mock data. Connect Supabase in Dashboard to see real agents.</p>
                     </div>
                 </div>
                 {/* NAVIGATION FIX: Pass URL params to open Guide automatically */}
                 <Link to="/dashboard?tab=launchpad&guide=supabase" className="text-xs font-bold text-white bg-orange-600 px-3 py-1.5 rounded hover:bg-orange-500">CONNECT DB</Link>
             </div>
        )}

        <div className="flex overflow-x-auto pb-4 mb-10 gap-3 no-scrollbar items-center">
          <span className="text-gray-500 text-xs font-bold uppercase tracking-widest mr-4">Filter:</span>
          <button 
            onClick={() => setSelectedCategory('All')}
            className={`px-6 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all border ${selectedCategory === 'All' ? 'bg-brand-white text-brand-black border-brand-white' : 'bg-transparent text-gray-500 border-gray-800 hover:border-gray-600'}`}
          >
            ALL ZONES
          </button>
          {Object.values(AgentCategory).map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all border ${selectedCategory === cat ? 'bg-brand-white text-brand-black border-brand-white' : 'bg-transparent text-gray-500 border-gray-800 hover:border-gray-600'}`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {loading ? (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-brand-blue animate-spin" />
            </div>
        ) : filteredAgents.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-800 rounded-2xl">
                <p className="text-gray-500 font-bold text-lg">NO AGENTS DEPLOYED YET.</p>
                {isSupabaseConfigured ? (
                    <div className="mt-6">
                        <p className="text-gray-400 text-sm mb-4">The Zone is empty. Initialize the database with starter agents.</p>
                        <button 
                            onClick={seedDatabase} 
                            disabled={seeding}
                            className="bg-brand-blue hover:bg-blue-600 text-white font-black py-3 px-8 rounded-lg shadow-lg shadow-brand-blue/20 transition-all flex items-center gap-2 mx-auto"
                        >
                            {seeding ? <Loader2 className="w-4 h-4 animate-spin"/> : <Database className="w-4 h-4"/>}
                            {seeding ? 'SEEDING...' : 'SEED DATABASE'}
                        </button>
                    </div>
                ) : (
                    <p className="text-xs text-gray-600 mt-2">Go to Dashboard to Connect Database.</p>
                )}
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAgents.map(agent => (
                <AgentCard key={agent.id} agent={agent} onBuy={setBuyingAgent} />
            ))}
            </div>
        )}
      </div>

      <StripeModal 
        isOpen={!!buyingAgent} 
        onClose={() => setBuyingAgent(null)} 
        price={buyingAgent?.price || 0} 
        name={buyingAgent?.name || ''} 
      />
      
      {/* STATUS BAR FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 bg-brand-black border-t border-gray-800 p-2 z-50 flex items-center justify-between text-[10px] font-mono text-gray-500 px-4">
         <div className="flex items-center gap-4">
             <div className="flex items-center gap-2">
                 {isSupabaseConfigured ? <Wifi className="w-3 h-3 text-green-500" /> : <WifiOff className="w-3 h-3 text-red-500" />}
                 <span className={isSupabaseConfigured ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                     {isSupabaseConfigured ? "DATABASE CONNECTED" : "OFFLINE / DEMO MODE"}
                 </span>
             </div>
             <span>v1.0.0-GLOBAL</span>
         </div>
         <div>
             AGENT ZONE INFRASTRUCTURE
         </div>
      </div>
    </div>
  );
};

const SellAgent = ({ session }: { session: Session | null }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    category: AgentCategory.CODING,
    features: '',
    price: '',
    deliveryMethod: DeliveryMethod.API_KEY,
    payoutDetails: ''
  });
  const [generatedDesc, setGeneratedDesc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If not logged in, show Auth Screen
  if (!session) {
      return (
          <div className="max-w-7xl mx-auto py-12">
               <AuthPage onLogin={() => window.location.reload()} />
          </div>
      )
  }

  const handleGenerate = async () => {
    if (!formData.name || !formData.features) return;
    setIsGenerating(true);
    const desc = await generateAgentDescription(formData.name, formData.category, formData.features);
    setGeneratedDesc(desc);
    setIsGenerating(false);
  };

  const handleDeploy = async () => {
      if (!formData.name || !formData.price) return;
      
      if (!isSupabaseConfigured) {
          alert("DEMO MODE: Agent would be saved to database.\n\nConnect Supabase in Dashboard to make this real.");
          return;
      }

      setIsSubmitting(true);
      
      try {
          // INSERT INTO SUPABASE
          const { error } = await supabase.from('agents').insert({
              name: formData.name,
              category: formData.category,
              description: generatedDesc || formData.features,
              price: parseFloat(formData.price),
              delivery_method: formData.deliveryMethod,
              seller_name: session.user.email, // USE REAL USER IDENTITY
              image_url: `https://picsum.photos/400/300?random=${Math.floor(Math.random() * 1000)}`,
              tags: ['New', formData.category],
              sales: 0
          });

          if (error) throw error;
          
          alert('Agent Deployed Successfully!');
          navigate('/'); // Go back to market
      } catch (err: any) {
          console.error("Deploy failed:", err.message || JSON.stringify(err));
          alert('Deployment failed. ' + err.message);
      } finally {
          setIsSubmitting(false);
      }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h2 className="text-4xl font-black text-brand-white mb-2">INITIALIZE AGENT SALE</h2>
           <p className="text-gray-500 font-mono">/root/sellers/new_listing</p>
        </div>
        <div className="bg-brand-blue/10 border border-brand-blue/30 px-4 py-2 rounded text-brand-blue text-sm font-bold">
          12% PLATFORM FEE APPLIES
        </div>
      </div>

      <div className="bg-brand-gray border border-gray-800 rounded-2xl p-8 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="group">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Agent Designation</label>
              <input 
                type="text" 
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all font-bold"
                placeholder="e.g. CORE_LOGIC_V1"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="group">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Functional Category</label>
              <select 
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-blue font-bold appearance-none"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value as AgentCategory})}
              >
                {Object.values(AgentCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div className="group">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Transfer Protocol (Delivery)</label>
              <select 
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-blue font-bold appearance-none"
                value={formData.deliveryMethod}
                onChange={(e) => setFormData({...formData, deliveryMethod: e.target.value as DeliveryMethod})}
              >
                {Object.values(DeliveryMethod).map(method => <option key={method} value={method}>{method}</option>)}
              </select>
            </div>

            <div className="flex gap-4">
               <div className="group flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Valuation (USD)</label>
                <div className="relative">
                    <span className="absolute left-4 top-4 text-gray-500 font-bold">$</span>
                    <input 
                    type="number" 
                    className="w-full bg-black border border-gray-800 rounded-lg pl-8 pr-4 py-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all font-bold"
                    placeholder="99.00"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    />
                </div>
               </div>
               <div className="group flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Payout Account</label>
                <input 
                    type="text" 
                    className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all font-bold"
                    placeholder="Stripe Connect ID / IBAN"
                    value={formData.payoutDetails}
                    onChange={(e) => setFormData({...formData, payoutDetails: e.target.value})}
                    />
               </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="group">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Core Capabilities</label>
              <textarea 
                className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-blue transition-all h-32 resize-none font-mono text-sm"
                placeholder="> Input capabilities..."
                value={formData.features}
                onChange={(e) => setFormData({...formData, features: e.target.value})}
              />
            </div>

            <div className="bg-gradient-to-br from-brand-blue/10 to-transparent border border-brand-blue/20 rounded-xl p-1">
              <div className="bg-black/50 p-4 rounded-lg h-full">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-xs font-bold text-brand-blue uppercase tracking-widest flex items-center gap-2">
                     <Zap className="w-3 h-3" /> AI Copy Generator
                  </label>
                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="text-[10px] bg-brand-blue hover:bg-blue-600 text-white px-3 py-1.5 rounded font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                     {isGenerating ? 'PROCESSING...' : 'GENERATE'}
                  </button>
                </div>
                <textarea 
                  className="w-full bg-transparent border-none text-gray-300 text-sm focus:outline-none h-40 resize-none font-light leading-relaxed"
                  value={generatedDesc}
                  onChange={(e) => setGeneratedDesc(e.target.value)}
                  placeholder="AI generated description will appear here..."
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex justify-end items-center gap-6">
          <span className="text-xs text-gray-600 font-bold uppercase tracking-widest flex items-center gap-1">
            <Lock className="w-3 h-3" /> Encrypted Upload
          </span>
          <button 
            onClick={handleDeploy}
            disabled={isSubmitting}
            className="bg-brand-white hover:bg-brand-green hover:text-white text-black font-black py-4 px-10 rounded-lg transition-all transform hover:scale-105 shadow-xl disabled:opacity-50"
          >
            {isSubmitting ? 'UPLOADING...' : 'DEPLOY TO ZONE'}
          </button>
        </div>
      </div>
    </div>
  );
};

const LaunchpadItem = ({ title, desc, status, onClick }: { title: string, desc: string, status: 'done' | 'pending' | 'active', onClick: () => void }) => {
    return (
        <div onClick={onClick} className={`p-4 rounded-xl border cursor-pointer transition-all ${
            status === 'active' 
            ? 'bg-brand-blue/10 border-brand-blue' 
            : status === 'done'
            ? 'bg-green-900/10 border-green-900/30'
            : 'bg-brand-gray border-gray-800 hover:border-gray-600'
        }`}>
            <div className="flex justify-between items-start mb-2">
                <h4 className={`font-bold ${status === 'active' ? 'text-brand-blue' : 'text-white'}`}>{title}</h4>
                {status === 'done' ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Circle className={`w-5 h-5 ${status === 'active' ? 'text-brand-blue' : 'text-gray-600'}`} />}
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
        </div>
    )
}

// --- Specific Dashboard Views ---

const FounderDashboard = () => {
    const [activeTab, setActiveTab] = useState<'stats' | 'launchpad' | 'production'>('stats');
    const [showGuide, setShowGuide] = useState<{type: string, content: string} | null>(null);
    const [searchParams] = useSearchParams();
    const [deployStep, setDeployStep] = useState(1);

    // Supabase Connection Tester State
    const [supabaseUrl, setSupabaseUrl] = useState('');
    const [supabaseKey, setSupabaseKey] = useState('');
    const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed' | 'table_missing'>('idle');
    const [seeding, setSeeding] = useState(false);
    
    // NAVIGATION LOGIC: Handle direct links to specific guides
    useEffect(() => {
        if (searchParams.get('tab') === 'launchpad') {
            setActiveTab('launchpad');
        }
        if (searchParams.get('guide') === 'supabase') {
            setShowGuide({type: 'Supabase', content: guides.supabase});
        }
    }, [searchParams]);

    // Load keys from LocalStorage on mount if they exist
    useEffect(() => {
        const storedUrl = localStorage.getItem('supabase_url');
        const storedKey = localStorage.getItem('supabase_key');
        if (storedUrl) setSupabaseUrl(storedUrl);
        if (storedKey) setSupabaseKey(storedKey);
    }, []);

    const testSupabaseConnection = async () => {
      if (!supabaseUrl || !supabaseKey) return;
      setConnectionStatus('testing');
      try {
        const tempClient = createClient(supabaseUrl, supabaseKey);
        
        // Basic connectivity check
        const { count, error } = await tempClient.from('agents').select('*', { count: 'exact', head: true });
        
        if (error) {
            // Check if error is 'Relation does not exist' (42P01) -> Means Connected but Table Missing
            if (error.code === '42P01') {
                 setConnectionStatus('table_missing');
                 return;
            }
            throw error;
        }
        
        setConnectionStatus('success');
      } catch (err) {
        console.error("Connection Failed:", err);
        setConnectionStatus('failed');
      }
    };

    const saveAndReboot = () => {
        if (!supabaseUrl || !supabaseKey) return;
        localStorage.setItem('supabase_url', supabaseUrl);
        localStorage.setItem('supabase_key', supabaseKey);
        window.location.reload();
    }

    const seedDatabase = async () => {
        if (!isSupabaseConfigured) {
            alert("Cannot seed database in Demo Mode. Connect Supabase first.");
            return;
        }
        setSeeding(true);
        try {
            // Loop through mock agents and insert them
            for (const agent of MOCK_AGENTS) {
                await supabase.from('agents').insert({
                    name: agent.name,
                    description: agent.description,
                    price: agent.price,
                    category: agent.category,
                    seller_name: agent.sellerName,
                    image_url: agent.imageUrl,
                    delivery_method: agent.deliveryMethod,
                    tags: agent.tags,
                    sales: agent.sales
                });
            }
            alert("Database Seeded Successfully! Refreshing...");
            window.location.reload();
        } catch (e: any) {
            console.error(e);
            alert("Seeding failed: " + (e.message || "Unknown error"));
        } finally {
            setSeeding(false);
        }
    }

    const guides = {
        supabase: `
1. Create a file named ".env" in the root directory.
2. Copy the keys you successfully tested.
3. Paste them in this exact format:

REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJh...

4. Restart the application.
5. Go to 'SQL Editor' in Supabase dashboard and run:
   
   create table agents (
     id uuid default gen_random_uuid() primary key,
     created_at timestamp with time zone default timezone('utc'::text, now()) not null,
     name text not null,
     description text,
     price numeric,
     category text,
     sales integer default 0,
     image_url text,
     delivery_method text,
     tags text[],
     seller_name text
   );

   -- Repair Command (Run if you get 'created_at' error):
   alter table agents add column if not exists created_at timestamp with time zone default timezone('utc'::text, now()) not null;
        `,
        stripe: `
1. Go to stripe.com and create a 'Platform' account.
2. Enable 'Stripe Connect' (This allows you to split payments).
3. Use 'Stripe Atlas' if you need to register a US Company from abroad ($500 fee, handles everything).
4. In your code, you will swap the simulated modal for 'Stripe Checkout' Sessions.
5. Currency: Set default to USD. Stripe handles conversion for buyers worldwide.
        `
    };

    return (
        <>
            {showGuide && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4">
                    <div className="bg-gray-900 w-full max-w-2xl rounded-2xl border border-gray-800 overflow-hidden">
                        <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-black">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Terminal className="w-5 h-5 text-brand-blue"/> Implementation Guide: {showGuide.type}
                            </h3>
                            <button onClick={() => {setShowGuide(null); setConnectionStatus('idle');}}><X className="text-gray-500 hover:text-white"/></button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[70vh]">
                            {showGuide.type === 'Supabase' && (
                                <div className="mb-6 p-4 bg-blue-900/10 border border-blue-500/20 rounded-xl">
                                    <h4 className="text-brand-blue font-bold mb-2 flex items-center gap-2">
                                        <Link2 className="w-4 h-4" /> Live Connection Tester
                                    </h4>
                                    <p className="text-xs text-gray-400 mb-4">
                                        Paste your keys to verify and connect instantly without restarting server.
                                    </p>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Project URL</label>
                                            <input 
                                                type="text" 
                                                value={supabaseUrl}
                                                onChange={(e) => setSupabaseUrl(e.target.value)}
                                                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white text-xs font-mono"
                                                placeholder="https://xyz.supabase.co"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Anon / Public Key</label>
                                            <input 
                                                type="text" 
                                                value={supabaseKey}
                                                onChange={(e) => setSupabaseKey(e.target.value)}
                                                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white text-xs font-mono"
                                                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                                            />
                                        </div>
                                        <button 
                                            onClick={testSupabaseConnection}
                                            disabled={connectionStatus === 'testing' || connectionStatus === 'success'}
                                            className={`w-full py-2 rounded font-bold text-xs transition-colors ${
                                                connectionStatus === 'success' ? 'bg-green-600 text-white cursor-default' : 
                                                connectionStatus === 'failed' ? 'bg-red-600 text-white' : 
                                                connectionStatus === 'table_missing' ? 'bg-orange-500 text-white' :
                                                'bg-brand-white text-black hover:bg-gray-200'
                                            }`}
                                        >
                                            {connectionStatus === 'testing' ? 'Connecting...' : 
                                             connectionStatus === 'success' ? 'CONNECTION ESTABLISHED' : 
                                             connectionStatus === 'table_missing' ? 'CONNECTED BUT TABLE MISSING' :
                                             connectionStatus === 'failed' ? 'CONNECTION FAILED (Check Keys)' : 
                                             'TEST CONNECTION'}
                                        </button>
                                        
                                        {connectionStatus === 'table_missing' && (
                                            <div className="mt-4 p-3 bg-orange-900/20 border border-orange-500/30 rounded">
                                                <div className="flex items-center gap-2 text-orange-400 text-xs font-bold mb-2">
                                                    <AlertCircle className="w-3 h-3" /> DATABASE EMPTY
                                                </div>
                                                <p className="text-[10px] text-gray-400 mb-2">
                                                    Keys are correct, but the 'agents' table is missing. 
                                                    Please run the SQL script in Supabase dashboard (Step 5 below).
                                                </p>
                                            </div>
                                        )}

                                        {connectionStatus === 'success' && (
                                            <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded">
                                                <div className="flex items-center gap-2 text-green-400 text-xs font-bold mb-2">
                                                    <FileText className="w-3 h-3" /> CREDENTIALS VERIFIED
                                                </div>
                                                <p className="text-[10px] text-gray-400 mb-2">Click below to save these keys and restart the app interface to Go Live.</p>
                                                <button 
                                                    onClick={saveAndReboot}
                                                    className="w-full bg-brand-blue hover:bg-blue-600 text-white py-2 rounded font-bold text-xs flex items-center justify-center gap-2"
                                                >
                                                    <RefreshCw className="w-3 h-3" /> SAVE & REBOOT
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                            <pre className="text-sm font-mono text-gray-300 whitespace-pre-wrap">{showGuide.content}</pre>
                        </div>
                        <div className="p-4 bg-gray-950 text-right">
                             <button onClick={() => {setShowGuide(null); setConnectionStatus('idle');}} className="px-6 py-2 bg-brand-white text-black font-bold rounded hover:bg-gray-200">Close Guide</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-gradient-to-br from-brand-blue to-purple-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-brand-blue/20">
                        JS
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-white">COMMAND CENTER</h2>
                        <div className="flex gap-2 mt-1">
                        <Badge color="blue">FOUNDER (ADMIN)</Badge>
                        <Badge color="green">SYSTEM ACTIVE</Badge>
                        </div>
                    </div>
                </div>
                <div className="flex bg-brand-gray p-1 rounded-lg border border-gray-800">
                    <button 
                        onClick={() => setActiveTab('stats')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${activeTab === 'stats' ? 'bg-brand-white text-black' : 'text-gray-500 hover:text-white'}`}
                    >
                        GLOBAL STATS
                    </button>
                    <button 
                        onClick={() => setActiveTab('launchpad')}
                        className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'launchpad' ? 'bg-brand-white text-black' : 'text-gray-500 hover:text-white'}`}
                    >
                        <Rocket className="w-4 h-4" /> LAUNCHPAD
                    </button>
                    <button 
                        onClick={() => setActiveTab('production')}
                        className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'production' ? 'bg-brand-blue text-white' : 'text-gray-500 hover:text-white'}`}
                    >
                        <Globe2 className="w-4 h-4" /> GO LIVE
                    </button>
                </div>
            </div>

            {activeTab === 'stats' && (
                <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Globe className="w-24 h-24 text-brand-green" />
                    </div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Total Platform Volume</h3>
                    <div className="text-4xl font-black text-white tracking-tight">$145,200</div>
                    <div className="text-brand-green text-sm font-bold mt-2 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> +12% this cycle
                    </div>
                    </div>

                    <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Wallet className="w-24 h-24 text-brand-blue" />
                    </div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Platform Fees (12%)</h3>
                    <div className="text-4xl font-black text-white tracking-tight">$17,424</div>
                    <div className="text-brand-blue text-sm font-bold mt-2">Net Profit</div>
                    </div>

                    <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Cpu className="w-24 h-24 text-white" />
                    </div>
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Active Agents</h3>
                    <div className="text-4xl font-black text-white tracking-tight">842</div>
                    <div className="text-gray-400 text-sm font-bold mt-2">Global Deployments</div>
                    </div>
                </div>

                <div className="bg-brand-gray rounded-2xl border border-gray-800 p-6 mb-8">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-brand-blue" /> REVENUE VELOCITY
                    </h3>
                    <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={MOCK_REVENUE_DATA}>
                        <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                        <XAxis dataKey="name" stroke="#525252" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} />
                        <YAxis stroke="#525252" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff', borderRadius: '8px' }}
                            itemStyle={{ color: '#2563eb', fontWeight: 'bold' }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                    </ResponsiveContainer>
                    </div>
                </div>
                </>
            )}

            {activeTab === 'launchpad' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black text-white flex items-center gap-2">
                                <Server className="text-brand-blue" /> TECHNICAL INFRASTRUCTURE
                            </h3>
                            <span className="text-xs font-bold bg-brand-blue/20 text-brand-blue px-2 py-1 rounded">2/4 DONE</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <LaunchpadItem title="Frontend Logic" desc="React + Tailwind UI components complete." status="done" onClick={() => {}} />
                            <LaunchpadItem title="Database (Supabase)" desc="Click to verify API Keys from Settings." status={isSupabaseConfigured ? "done" : "active"} onClick={() => setShowGuide({type: 'Supabase', content: guides.supabase})} />
                            <LaunchpadItem title="Auth System" desc="Enable Google/GitHub Login via Supabase." status="done" onClick={() => {}} />
                            <LaunchpadItem title="Global Payment Rail" desc="Click to view Stripe Connect Integration." status="pending" onClick={() => setShowGuide({type: 'stripe', content: guides.stripe})} />
                        </div>

                        <div className="flex items-center justify-between mt-8">
                            <h3 className="text-xl font-black text-white flex items-center gap-2">
                                <Scale className="text-brand-green" /> LEGAL & BUSINESS (GLOBAL)
                            </h3>
                            <span className="text-xs font-bold bg-green-900/20 text-green-500 px-2 py-1 rounded">0/3 DONE</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <LaunchpadItem title="Stripe Atlas" desc="Form US C-Corp from anywhere." status="active" onClick={() => {}} />
                            <LaunchpadItem title="Stripe Connect" desc="Enable automated payouts to 135+ countries." status="pending" onClick={() => {}} />
                            <LaunchpadItem title="Terms & Privacy" desc="Draft policies for marketplace liability." status="pending" onClick={() => {}} />
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-brand-blue/5 to-transparent border border-brand-blue/20 rounded-2xl p-8">
                        <h3 className="text-2xl font-black text-white mb-4">ZERO TO ONE PLAN</h3>
                        <p className="text-gray-400 mb-6 leading-relaxed">
                            You are a one-man army. Efficiency is key. 
                            Follow this exact sequence to minimize cost and maximize speed.
                        </p>
                        
                        <div className="relative border-l-2 border-brand-blue/30 pl-8 space-y-8">
                            <div className="relative">
                                <span className="absolute -left-[39px] bg-brand-blue h-5 w-5 rounded-full border-4 border-black"></span>
                                <h4 className="font-bold text-white">Phase 1: The Shell (Current)</h4>
                                <p className="text-xs text-gray-500 mt-1">Complete UI/UX. Mock Data. Validation.</p>
                            </div>
                            <div className="relative">
                                <span className="absolute -left-[39px] bg-brand-blue h-5 w-5 rounded-full border-4 border-black"></span>
                                <h4 className="font-bold text-white">Phase 2: The Spine (Current)</h4>
                                <p className="text-xs text-gray-500 mt-1">Connect Supabase. Store real agents. Enable Login.</p>
                            </div>
                            <div className="relative">
                                <span className={`absolute -left-[39px] h-5 w-5 rounded-full border-4 border-black ${isSupabaseConfigured ? 'bg-brand-blue' : 'bg-brand-white animate-pulse'}`}></span>
                                <h4 className="font-bold text-white">Phase 3: The Engine (Next)</h4>
                                <p className="text-xs text-gray-500 mt-1">Integrate Stripe Connect. Test $1 transaction.</p>
                            </div>
                            <div className="relative">
                                <span className="absolute -left-[39px] bg-gray-800 h-5 w-5 rounded-full border-4 border-black"></span>
                                <h4 className="font-bold text-white">Phase 4: The Scale</h4>
                                <p className="text-xs text-gray-500 mt-1">Wrap with Capacitor. Deploy to App Store.</p>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button 
                                onClick={seedDatabase} 
                                disabled={seeding || !isSupabaseConfigured}
                                className={`flex-1 font-bold py-3 rounded-xl transition-colors text-sm border ${isSupabaseConfigured ? 'bg-green-900/50 hover:bg-green-800 text-green-300 border-green-700' : 'bg-gray-800 text-gray-500 border-gray-700 cursor-not-allowed'}`}
                            >
                                {seeding ? 'SEEDING...' : 'SEED DATABASE'}
                            </button>
                            <Link to="/coach" className="flex-1 text-center bg-brand-blue text-white font-bold py-3 rounded-xl hover:bg-blue-600 transition-colors text-sm flex items-center justify-center">
                                ASK ARCHITECT
                            </Link>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-2 text-center">Click "Seed Database" after connecting .env to fill market with mock agents.</p>
                    </div>
                </div>
            )}

            {activeTab === 'production' && (
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-10">
                        <h2 className="text-4xl font-black text-white mb-4">DEPLOY TO THE WORLD</h2>
                        <p className="text-gray-400">The missing link between your AI Chat and Vercel.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                         <div className={`p-4 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${deployStep === 1 ? 'bg-blue-900/20 border-brand-blue' : 'bg-brand-gray border-gray-800 opacity-50'}`} onClick={() => setDeployStep(1)}>
                             <div className="w-10 h-10 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold mb-3">1</div>
                             <h4 className="font-bold text-white mb-1">Download</h4>
                             <p className="text-xs text-gray-500">Get code from AI</p>
                         </div>
                         <div className={`p-4 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${deployStep === 2 ? 'bg-blue-900/20 border-brand-blue' : 'bg-brand-gray border-gray-800 opacity-50'}`} onClick={() => setDeployStep(2)}>
                             <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold mb-3">2</div>
                             <h4 className="font-bold text-white mb-1">GitHub</h4>
                             <p className="text-xs text-gray-500">Upload to Cloud</p>
                         </div>
                         <div className={`p-4 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${deployStep === 3 ? 'bg-blue-900/20 border-brand-blue' : 'bg-brand-gray border-gray-800 opacity-50'}`} onClick={() => setDeployStep(3)}>
                             <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold mb-3">3</div>
                             <h4 className="font-bold text-white mb-1">Vercel</h4>
                             <p className="text-xs text-gray-500">Connect & Live</p>
                         </div>
                    </div>

                    <div className="bg-brand-gray border border-gray-800 p-8 rounded-2xl relative overflow-hidden min-h-[400px]">
                        {deployStep === 1 && (
                            <div className="animate-pop">
                                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                                    <Download className="text-brand-blue"/> Step 1: Secure the Asset
                                </h3>
                                <p className="text-gray-400 mb-6">
                                    You cannot deploy what you don't have. You must download the code from this AI interface to your computer first.
                                </p>
                                <div className="bg-black/50 p-6 rounded-xl border border-gray-700 text-center">
                                    <p className="text-white font-bold mb-4">Look for the DOWNLOAD or EXPORT button</p>
                                    <div className="inline-block px-4 py-2 bg-gray-800 rounded text-xs text-gray-400 font-mono mb-4">
                                        Usually located in the top-right corner of this chat window
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        It will save a folder (or zip) to your computer. <br/>
                                        <strong>Unzip it if necessary.</strong>
                                    </p>
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button onClick={() => setDeployStep(2)} className="bg-brand-white text-black font-bold px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gray-200">
                                        I have the files <ChevronRight className="w-4 h-4"/>
                                    </button>
                                </div>
                            </div>
                        )}

                        {deployStep === 2 && (
                            <div className="animate-pop">
                                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                                    <Github className="text-white"/> Step 2: Cloud Storage
                                </h3>
                                <p className="text-gray-400 mb-6">
                                    Vercel needs a place to read your code from. That place is GitHub.
                                </p>
                                <ol className="space-y-4 mb-8">
                                    <li className="flex gap-4 items-start">
                                        <span className="w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                                        <div>
                                            <p className="text-white font-bold">Create a Repository</p>
                                            <p className="text-sm text-gray-500">Go to <a href="https://github.com/new" target="_blank" className="text-brand-blue underline">github.com/new</a>. Name it <code>agent-zone</code>.</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4 items-start">
                                        <span className="w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                                        <div>
                                            <p className="text-white font-bold">Upload Files</p>
                                            <p className="text-sm text-gray-500">Look for the link <strong>"uploading an existing file"</strong> on the next screen.</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4 items-start">
                                        <span className="w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                                        <div>
                                            <p className="text-white font-bold">Drag & Drop</p>
                                            <p className="text-sm text-gray-500">Drag ALL the files you downloaded in Step 1 into the browser window.</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-4 items-start">
                                        <span className="w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</span>
                                        <div>
                                            <p className="text-white font-bold">Commit & Copy</p>
                                            <p className="text-sm text-gray-500">Click the green "Commit" button. Then <strong>COPY the URL</strong> from your browser bar.</p>
                                        </div>
                                    </li>
                                </ol>
                                <div className="mt-8 flex justify-end">
                                    <button onClick={() => setDeployStep(3)} className="bg-brand-white text-black font-bold px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gray-200">
                                        I copied the URL <ChevronRight className="w-4 h-4"/>
                                    </button>
                                </div>
                            </div>
                        )}

                        {deployStep === 3 && (
                            <div className="animate-pop">
                                <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                                    <Globe className="text-white"/> Step 3: Vercel Connection
                                </h3>
                                <p className="text-gray-400 mb-6">
                                    Now we are back at the screen you were stuck on.
                                </p>
                                <div className="p-4 border border-brand-blue rounded-xl bg-blue-900/10 mb-6">
                                    <h4 className="text-brand-blue font-bold mb-2">The Magic Box</h4>
                                    <p className="text-sm text-gray-300">
                                        In Vercel, paste your GitHub URL into the top box that says: <br/>
                                        <span className="font-mono bg-black px-2 py-1 rounded text-white">Enter a Git repository URL...</span>
                                    </p>
                                </div>
                                <p className="text-sm text-gray-500 mb-8">
                                    Click <strong>Continue</strong>. Vercel will detect the <code>package.json</code> file I created for you and deploy the site automatically.
                                </p>
                                <div className="mt-8 flex justify-center">
                                    <a href="https://vercel.com/new" target="_blank" className="bg-brand-blue hover:bg-blue-600 text-white font-bold px-8 py-4 rounded-xl flex items-center gap-2 shadow-lg shadow-brand-blue/20 transition-all">
                                        OPEN VERCEL & PASTE URL <ExternalLink className="w-4 h-4"/>
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

const SellerDashboard = ({ session }: { session: Session | null }) => {
    // REAL DATA FETCHING
    const [myAgents, setMyAgents] = useState<Agent[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!session?.user?.email) {
            setLoading(false);
            return;
        }

        const fetchMyAgents = async () => {
             const { data } = await supabase.from('agents').select('*').eq('seller_name', session.user.email);
             if (data) {
                 const mapped = data.map((d: any) => ({
                    id: d.id,
                    name: d.name,
                    description: d.description,
                    price: d.price,
                    category: d.category as AgentCategory,
                    rating: 5.0,
                    reviews: d.sales || 0,
                    deliveryMethod: d.delivery_method as DeliveryMethod,
                    imageUrl: d.image_url,
                    tags: d.tags || [],
                    sellerName: d.seller_name,
                    sales: d.sales || 0
                  }));
                 setMyAgents(mapped);
             }
             setLoading(false);
        }
        fetchMyAgents();
    }, [session]);

    if (!session) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-white">ACCESS DENIED</h2>
                <p className="text-gray-500 mb-6">You must be logged in to view your Creator Studio.</p>
                <Link to="/sell" className="px-6 py-3 bg-brand-white text-black font-bold rounded-lg">LOGIN NOW</Link>
            </div>
        )
    }

    const totalSales = myAgents.reduce((acc, curr) => acc + (curr.sales * curr.price), 0);
    const totalVolume = myAgents.reduce((acc, curr) => acc + curr.sales, 0);

    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-orange-500/20">
                        Me
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-white">CREATOR STUDIO</h2>
                        <div className="flex gap-2 mt-1">
                          <Badge color="red">SELLER ACCOUNT</Badge>
                          <Badge color="green">VERIFIED</Badge>
                        </div>
                    </div>
                </div>
                <div className="bg-green-900/10 border border-green-900/30 px-6 py-2 rounded-xl flex flex-col items-end">
                    <span className="text-xs text-green-500 font-bold uppercase tracking-widest">Est. Payout</span>
                    <span className="text-xl font-black text-white">${(totalSales * 0.88).toFixed(2)}</span>
                    <span className="text-[10px] text-gray-500">88% of Total Revenue</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">My Total Sales</h3>
                   <div className="text-3xl font-black text-white">${totalSales.toFixed(2)}</div>
                </div>
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Agents Sold</h3>
                   <div className="text-3xl font-black text-white">{totalVolume}</div>
                </div>
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">My Identity</h3>
                   <div className="text-sm font-bold text-white truncate">{session.user.email}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-brand-gray rounded-2xl border border-gray-800 p-6">
                     <h3 className="text-lg font-bold text-white mb-6">Sales Performance</h3>
                     <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
                         Insufficient data to generate graph.
                     </div>
                </div>

                <div className="bg-brand-gray rounded-2xl border border-gray-800 p-6">
                    <h3 className="text-lg font-bold text-white mb-4">My Listed Agents</h3>
                    <div className="space-y-4 max-h-80 overflow-y-auto">
                        {loading ? <div className="text-center p-4">Loading...</div> : myAgents.length === 0 ? (
                            <div className="text-center p-8 text-gray-500 text-sm">
                                No agents deployed yet. Start selling!
                            </div>
                        ) : myAgents.map((agent) => (
                            <div key={agent.id} className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-gray-800">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-800 rounded-lg overflow-hidden">
                                        <img src={agent.imageUrl} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-sm text-white">{agent.name}</div>
                                        <div className="text-xs text-green-500 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Active on Market</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-white">${agent.price}</div>
                                    <div className="text-xs text-gray-500">{agent.sales} Sales</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Link to="/sell" className="block w-full text-center mt-6 border border-gray-700 text-gray-300 hover:text-white hover:border-white py-3 rounded-xl font-bold transition-all text-sm">
                        + LIST NEW AGENT
                    </Link>
                </div>
            </div>
        </>
    );
};

const Dashboard = ({ session }: { session: Session | null }) => {
    const { mode } = React.useContext(ViewModeContext);
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {mode === 'founder' ? <FounderDashboard /> : <SellerDashboard session={session} />}
        </div>
    );
};

const FounderCoach = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Identity verified: Founder. I am The Architect. I see you are looking at the Supabase Integration screen. That is the correct next step. Paste the keys into the Launchpad Tester to verify the connection.', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Prepare history for Gemini
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
    history.push({ role: 'user', parts: [{ text: input }] });

    const responseText = await chatWithFounderCoach(history, input);
    
    setMessages(prev => [...prev, { role: 'model', text: responseText, timestamp: new Date() }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-80px)] bg-brand-black flex flex-col max-w-6xl mx-auto border-x border-gray-800">
      <div className="bg-brand-gray p-4 border-b border-gray-800 flex items-center gap-4">
        <div className="p-3 bg-brand-blue rounded-xl shadow-lg shadow-brand-blue/20">
          <MessageSquare className="text-white w-6 h-6" />
        </div>
        <div>
          <h2 className="text-white font-black text-lg">THE ARCHITECT</h2>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <p className="text-xs text-gray-400 font-mono">ONLINE // GEMINI-2.5-FLASH</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-6 py-4 text-sm leading-relaxed shadow-md ${
              msg.role === 'user' 
                ? 'bg-brand-blue text-white rounded-br-none' 
                : 'bg-brand-gray border border-gray-700 text-gray-200 rounded-bl-none'
            }`}>
               {msg.role === 'model' && <div className="text-[10px] text-gray-500 font-bold uppercase mb-2">Architect System</div>}
              {msg.text.split('\n').map((line, i) => <p key={i} className="mb-2 last:mb-0">{line}</p>)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-brand-gray border border-gray-700 rounded-2xl rounded-bl-none px-6 py-4">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-brand-blue rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-brand-blue rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-brand-blue rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-brand-gray border-t border-gray-800">
        <div className="flex gap-3">
          <input 
            type="text" 
            className="flex-1 bg-black border border-gray-700 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-brand-blue transition-all font-medium"
            placeholder="Ask about app deployment, copyrights, or payment gateways..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="bg-brand-white hover:bg-brand-blue hover:text-white disabled:opacity-50 text-black font-black px-6 rounded-xl transition-all"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App = () => {
  const [mode, setMode] = useState<ViewMode>('founder');
  const [session, setSession] = useState<Session | null>(null);
  
  const toggleMode = () => {
    setMode(prev => prev === 'founder' ? 'seller' : 'founder');
  };

  useEffect(() => {
    // SAFETY GUARD: Prevent Auth Check on load if Supabase is not configured (Demo Mode)
    if (!isSupabaseConfigured) return;

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // 2. Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <ViewModeContext.Provider value={{ mode, toggleMode }}>
      <HashRouter>
        <div className="bg-brand-black min-h-screen text-gray-200 font-sans selection:bg-brand-blue selection:text-white">
          <Navbar session={session} />
          <Routes>
            <Route path="/" element={<Marketplace />} />
            <Route path="/sell" element={<SellAgent session={session} />} />
            <Route path="/dashboard" element={<Dashboard session={session} />} />
            <Route path="/coach" element={mode === 'founder' ? <FounderCoach /> : <div className="p-8 text-center text-gray-500">Restricted Access: Founders Only</div>} />
          </Routes>
        </div>
      </HashRouter>
    </ViewModeContext.Provider>
  );
};

export default App;