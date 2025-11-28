
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, ShoppingBag, User, Upload, TrendingUp, ShieldCheck, 
  Code, Zap, MessageSquare, Menu, X, DollarSign, BarChart3, 
  Cpu, Package, ArrowRight, Star, Lock, CreditCard, Smartphone, Globe,
  CheckCircle2, Circle, Rocket, Server, Scale, Eye, LayoutDashboard, Wallet,
  Database, Key, Copy, Terminal, Link2, FileText
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { MOCK_AGENTS, MOCK_REVENUE_DATA } from './constants';
import { Agent, AgentCategory, DeliveryMethod, ChatMessage } from './types';
import { generateAgentDescription, chatWithFounderCoach } from './services/geminiService';
import { supabase } from './services/supabaseClient';
import { createClient } from '@supabase/supabase-js';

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

// --- Context for View Mode (Founder vs Seller) ---
type ViewMode = 'founder' | 'seller';
const ViewModeContext = React.createContext<{
  mode: ViewMode;
  toggleMode: () => void;
}>({ mode: 'founder', toggleMode: () => {} });

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { mode, toggleMode } = React.useContext(ViewModeContext);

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
                VIEW: {mode === 'founder' ? 'FOUNDER (ADMIN)' : 'SELLER (USER)'}
              </button>

              <div className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-900/20 px-3 py-1.5 rounded-full border border-green-900">
                <ShieldCheck className="w-3 h-3" />
                SECURE
              </div>
              <button className="p-2 text-gray-400 hover:text-brand-white transition-colors relative group">
                <ShoppingBag className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white">2</span>
              </button>
              <div className="h-9 w-9 rounded-lg bg-brand-white text-brand-black flex items-center justify-center font-black text-sm cursor-pointer hover:bg-brand-blue hover:text-white transition-colors">
                ME
              </div>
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
            <button onClick={toggleMode} className="text-left w-full text-gray-300 hover:text-brand-blue block px-3 py-2 rounded-md text-base font-bold uppercase">
              SWITCH TO {mode === 'founder' ? 'SELLER' : 'FOUNDER'} VIEW
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const RazorpayModal = ({ isOpen, onClose, price, name }: { isOpen: boolean, onClose: () => void, price: number, name: string }) => {
  const [step, setStep] = useState(0); // 0: Select, 1: Processing, 2: Success

  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  useEffect(() => {
    if (step === 1) {
      const timer = setTimeout(() => setStep(2), 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white text-black w-full max-w-md rounded-xl overflow-hidden shadow-2xl animate-pop">
        {/* Header */}
        <div className="bg-[#0c2444] p-4 flex justify-between items-center border-b border-gray-700">
          <div className="flex items-center gap-2">
             <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center">
               <span className="font-bold text-white text-xs">R</span>
             </div>
             <span className="text-white font-bold tracking-tight">Razorpay Trusted</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button>
        </div>

        {/* Content */}
        <div className="p-6 min-h-[300px] flex flex-col">
          <div className="mb-6">
            <p className="text-sm text-gray-500 uppercase font-bold tracking-wider">Paying to Agent Zone</p>
            <h3 className="text-2xl font-black mt-1">₹ {(price * 85).toFixed(2)}</h3>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1"><Package className="w-3 h-3"/> {name}</p>
          </div>

          {step === 0 && (
            <div className="space-y-3 flex-1">
              <p className="text-sm font-bold text-gray-800 mb-2">Select Payment Method</p>
              <button onClick={() => setStep(1)} className="w-full flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 hover:border-blue-500 transition-all group">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold group-hover:text-blue-600">UPI / QR</div>
                  <div className="text-xs text-gray-500">GooglePay, PhonePe, Paytm</div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500" />
              </button>
              
              <button onClick={() => setStep(1)} className="w-full flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 hover:border-blue-500 transition-all group">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold group-hover:text-blue-600">Card</div>
                  <div className="text-xs text-gray-500">Visa, Mastercard, RuPay</div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500" />
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <div>
                <h4 className="font-bold text-lg">Processing Payment...</h4>
                <p className="text-xs text-gray-500">Please do not close this window.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 animate-pop">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-2">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-black text-2xl text-green-600">Payment Successful!</h4>
                <p className="text-sm text-gray-500 mt-2">Transaction ID: #RZP-{Math.floor(Math.random()*100000)}</p>
                <p className="text-xs text-gray-400 mt-4">Redirecting you to your agent...</p>
              </div>
              <button onClick={onClose} className="mt-6 bg-brand-black text-white px-8 py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors w-full">
                Access Agent Now
              </button>
            </div>
          )}
        </div>
        
        <div className="bg-gray-50 p-3 text-center border-t border-gray-100">
          <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> Secured by Razorpay & 256-bit Encryption
          </p>
        </div>
      </div>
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
           {agent.tags.map(t => <span key={t} className="text-[10px] bg-brand-black/80 text-gray-300 px-2 py-1 rounded border border-gray-700">{t}</span>)}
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
  
  const filteredAgents = selectedCategory === 'All' 
    ? MOCK_AGENTS 
    : MOCK_AGENTS.filter(a => a.category === selectedCategory);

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredAgents.map(agent => (
            <AgentCard key={agent.id} agent={agent} onBuy={setBuyingAgent} />
          ))}
        </div>
      </div>

      <RazorpayModal 
        isOpen={!!buyingAgent} 
        onClose={() => setBuyingAgent(null)} 
        price={buyingAgent?.price || 0} 
        name={buyingAgent?.name || ''} 
      />
    </div>
  );
};

const SellAgent = () => {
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

  const handleGenerate = async () => {
    if (!formData.name || !formData.features) return;
    setIsGenerating(true);
    const desc = await generateAgentDescription(formData.name, formData.category, formData.features);
    setGeneratedDesc(desc);
    setIsGenerating(false);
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
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Payout UPI/Bank</label>
                <input 
                    type="text" 
                    className="w-full bg-black border border-gray-800 rounded-lg px-4 py-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all font-bold"
                    placeholder="user@upi"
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
          <button className="bg-brand-white hover:bg-brand-green hover:text-white text-black font-black py-4 px-10 rounded-lg transition-all transform hover:scale-105 shadow-xl">
            DEPLOY TO ZONE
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
    const [activeTab, setActiveTab] = useState<'stats' | 'launchpad'>('stats');
    const [showGuide, setShowGuide] = useState<{type: string, content: string} | null>(null);

    // Supabase Connection Tester State
    const [supabaseUrl, setSupabaseUrl] = useState('');
    const [supabaseKey, setSupabaseKey] = useState('');
    const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');

    const testSupabaseConnection = async () => {
      if (!supabaseUrl || !supabaseKey) return;
      setConnectionStatus('testing');
      try {
        const tempClient = createClient(supabaseUrl, supabaseKey);
        // Try a simple operation. Auth getSession is lightweight and doesn't require table setup.
        const { error } = await tempClient.auth.getSession();
        if (error) throw error;
        
        // If we reach here, keys are valid enough to talk to Supabase
        setConnectionStatus('success');
      } catch (err) {
        console.error("Connection Failed:", err);
        setConnectionStatus('failed');
      }
    };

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
     id uuid default uuid_generate_v4() primary key,
     name text not null,
     description text,
     price numeric,
     category text,
     sales integer default 0
   );
        `,
        razorpay: `
1. Go to dashboard.razorpay.com and sign up.
2. Complete KYC (PAN Card/Business Proof).
3. Go to 'Settings' -> 'API Keys'.
4. Generate 'Test Key' for development.
5. Install SDK: npm install razorpay
6. Use the 'Razorpay Route' feature to split payments (12% to you, 88% to seller).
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
                                        Paste your keys from the screenshot you are looking at to verify the connection right now.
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
                                                'bg-brand-white text-black hover:bg-gray-200'
                                            }`}
                                        >
                                            {connectionStatus === 'testing' ? 'Connecting...' : 
                                             connectionStatus === 'success' ? 'CONNECTION ESTABLISHED' : 
                                             connectionStatus === 'failed' ? 'CONNECTION FAILED (Check Keys)' : 
                                             'TEST CONNECTION'}
                                        </button>
                                        
                                        {connectionStatus === 'success' && (
                                            <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded">
                                                <div className="flex items-center gap-2 text-green-400 text-xs font-bold mb-2">
                                                    <FileText className="w-3 h-3" /> CREDENTIALS VERIFIED
                                                </div>
                                                <p className="text-[10px] text-gray-400 mb-2">Create a <b>.env</b> file in your root folder and paste this:</p>
                                                <div className="bg-black p-2 rounded border border-gray-700 font-mono text-[10px] text-gray-300 select-all cursor-text">
                                                    REACT_APP_SUPABASE_URL={supabaseUrl}<br/>
                                                    REACT_APP_SUPABASE_ANON_KEY={supabaseKey}
                                                </div>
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
                </div>
            </div>

            {activeTab === 'stats' ? (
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
            ) : (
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
                            <LaunchpadItem title="Database (Supabase)" desc="Click to verify API Keys from Settings." status="active" onClick={() => setShowGuide({type: 'Supabase', content: guides.supabase})} />
                            <LaunchpadItem title="Auth System" desc="Enable Google/GitHub Login via Supabase." status="pending" onClick={() => {}} />
                            <LaunchpadItem title="Payment SDK" desc="Click to view Razorpay Integration." status="pending" onClick={() => setShowGuide({type: 'Razorpay', content: guides.razorpay})} />
                        </div>

                        <div className="flex items-center justify-between mt-8">
                            <h3 className="text-xl font-black text-white flex items-center gap-2">
                                <Scale className="text-brand-green" /> LEGAL & BUSINESS
                            </h3>
                            <span className="text-xs font-bold bg-green-900/20 text-green-500 px-2 py-1 rounded">0/3 DONE</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <LaunchpadItem title="Business Registration" desc="Register LLP/Sole Prop for Merchant Account." status="active" onClick={() => {}} />
                            <LaunchpadItem title="Razorpay Merchant" desc="Complete KYC to accept real money." status="pending" onClick={() => {}} />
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
                                <span className="absolute -left-[39px] bg-brand-white h-5 w-5 rounded-full border-4 border-black animate-pulse"></span>
                                <h4 className="font-bold text-white">Phase 2: The Spine (Next)</h4>
                                <p className="text-xs text-gray-500 mt-1">Connect Supabase. Store real agents. Enable Login.</p>
                            </div>
                            <div className="relative">
                                <span className="absolute -left-[39px] bg-gray-800 h-5 w-5 rounded-full border-4 border-black"></span>
                                <h4 className="font-bold text-white">Phase 3: The Engine</h4>
                                <p className="text-xs text-gray-500 mt-1">Integrate Razorpay. Test $1 transaction.</p>
                            </div>
                            <div className="relative">
                                <span className="absolute -left-[39px] bg-gray-800 h-5 w-5 rounded-full border-4 border-black"></span>
                                <h4 className="font-bold text-white">Phase 4: The Scale</h4>
                                <p className="text-xs text-gray-500 mt-1">Wrap with Capacitor. Deploy to App Store.</p>
                            </div>
                        </div>

                        <Link to="/coach" className="block w-full text-center bg-brand-blue text-white font-bold py-3 rounded-xl mt-8 hover:bg-blue-600 transition-colors">
                            ASK ARCHITECT FOR HELP
                        </Link>
                    </div>
                </div>
            )}
        </>
    );
};

const SellerDashboard = () => {
    // Mock data specific to a seller view
    const sellerRevenue = [
        { name: 'Jan', value: 120 },
        { name: 'Feb', value: 300 },
        { name: 'Mar', value: 250 },
        { name: 'Apr', value: 480 },
        { name: 'May', value: 390 },
        { name: 'Jun', value: 620 },
    ];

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
                    <span className="text-xs text-green-500 font-bold uppercase tracking-widest">Next Payout</span>
                    <span className="text-xl font-black text-white">$450.00</span>
                    <span className="text-[10px] text-gray-500">Scheduled for Friday</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">My Total Sales</h3>
                   <div className="text-3xl font-black text-white">$2,160.00</div>
                </div>
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Agents Sold</h3>
                   <div className="text-3xl font-black text-white">42</div>
                </div>
                <div className="bg-brand-gray rounded-2xl p-6 border border-gray-800 relative overflow-hidden">
                   <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Avg. Rating</h3>
                   <div className="flex items-center gap-2">
                       <div className="text-3xl font-black text-white">4.8</div>
                       <div className="flex text-yellow-500"><Star className="w-4 h-4 fill-current"/></div>
                   </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div className="bg-brand-gray rounded-2xl border border-gray-800 p-6">
                     <h3 className="text-lg font-bold text-white mb-6">Sales Performance</h3>
                     <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sellerRevenue}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                                <XAxis dataKey="name" stroke="#525252" fontSize={12} fontWeight={700} tickLine={false} axisLine={false} />
                                <Tooltip 
                                    cursor={{fill: '#262626'}}
                                    contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff' }}
                                />
                                <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                     </div>
                </div>

                <div className="bg-brand-gray rounded-2xl border border-gray-800 p-6">
                    <h3 className="text-lg font-bold text-white mb-4">My Listed Agents</h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-gray-800">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-800 rounded-lg overflow-hidden">
                                        <img src={`https://picsum.photos/100/100?random=${i+10}`} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-sm text-white">CryptoTrading Bot V{i}</div>
                                        <div className="text-xs text-green-500 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Active on Market</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-white">$120.00</div>
                                    <div className="text-xs text-gray-500">{12 * i} Sales</div>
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

const Dashboard = () => {
    const { mode } = React.useContext(ViewModeContext);
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {mode === 'founder' ? <FounderDashboard /> : <SellerDashboard />}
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
  
  const toggleMode = () => {
    setMode(prev => prev === 'founder' ? 'seller' : 'founder');
  };

  return (
    <ViewModeContext.Provider value={{ mode, toggleMode }}>
      <HashRouter>
        <div className="bg-brand-black min-h-screen text-gray-200 font-sans selection:bg-brand-blue selection:text-white">
          <Navbar />
          <Routes>
            <Route path="/" element={<Marketplace />} />
            <Route path="/sell" element={<SellAgent />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/coach" element={mode === 'founder' ? <FounderCoach /> : <div className="p-8 text-center text-gray-500">Restricted Access: Founders Only</div>} />
          </Routes>
        </div>
      </HashRouter>
    </ViewModeContext.Provider>
  );
};

export default App;
