import { Agent, AgentCategory, DeliveryMethod } from './types';

export const MOCK_AGENTS: Agent[] = [
  {
    id: '1',
    name: 'DevOps Auto-Pilot',
    description: 'Autonomous CI/CD pipeline manager that detects build failures and auto-patches common errors.',
    price: 49.99,
    category: AgentCategory.CODING,
    rating: 4.8,
    reviews: 124,
    deliveryMethod: DeliveryMethod.SOURCE_CODE,
    imageUrl: 'https://picsum.photos/400/300?random=1',
    tags: ['Python', 'Docker', 'DevOps'],
    sellerName: 'CloudMasters',
    sales: 1500
  },
  {
    id: '2',
    name: 'MarketTrend Alpha',
    description: 'Scrapes 50+ financial news sources and provides sentiment analysis and trade signals in real-time.',
    price: 199.00,
    category: AgentCategory.FINANCE,
    rating: 4.9,
    reviews: 89,
    deliveryMethod: DeliveryMethod.API_KEY,
    imageUrl: 'https://picsum.photos/400/300?random=2',
    tags: ['Finance', 'Trading', 'Analytics'],
    sellerName: 'QuantifyAI',
    sales: 420
  },
  {
    id: '3',
    name: 'CopyWriter Pro X',
    description: 'Generates SEO-optimized blog posts, tweets, and LinkedIn articles from a single keyword.',
    price: 29.00,
    category: AgentCategory.WRITING,
    rating: 4.5,
    reviews: 2100,
    deliveryMethod: DeliveryMethod.HOSTED_SAAS,
    imageUrl: 'https://picsum.photos/400/300?random=3',
    tags: ['Marketing', 'SEO', 'Content'],
    sellerName: 'WriteFast',
    sales: 5200
  },
  {
    id: '4',
    name: 'LegalEagle Contract Review',
    description: 'Scans PDF contracts for risky clauses and suggests redlines based on standard legal frameworks.',
    price: 350.00,
    category: AgentCategory.DATA,
    rating: 4.7,
    reviews: 45,
    deliveryMethod: DeliveryMethod.API_KEY,
    imageUrl: 'https://picsum.photos/400/300?random=4',
    tags: ['Legal', 'PDF', 'Analysis'],
    sellerName: 'LawTech Solutions',
    sales: 120
  },
  {
    id: '5',
    name: 'Personal Recruiter Agent',
    description: 'Automates LinkedIn outreach and initial screening interviews for HR teams.',
    price: 89.00,
    category: AgentCategory.MARKETING,
    rating: 4.2,
    reviews: 312,
    deliveryMethod: DeliveryMethod.HOSTED_SAAS,
    imageUrl: 'https://picsum.photos/400/300?random=5',
    tags: ['HR', 'Recruiting', 'LinkedIn'],
    sellerName: 'HireSmart',
    sales: 890
  },
  {
    id: '6',
    name: 'Python Tutor Bot',
    description: 'Interactive coding tutor that runs in your terminal and explains errors in plain English.',
    price: 15.00,
    category: AgentCategory.PERSONAL,
    rating: 4.9,
    reviews: 560,
    deliveryMethod: DeliveryMethod.SOURCE_CODE,
    imageUrl: 'https://picsum.photos/400/300?random=6',
    tags: ['Education', 'Python', 'Tutoring'],
    sellerName: 'CodeAcademy',
    sales: 2300
  }
];

export const MOCK_REVENUE_DATA = [
  { name: 'Jan', revenue: 4000, commission: 480 },
  { name: 'Feb', revenue: 3000, commission: 360 },
  { name: 'Mar', revenue: 2000, commission: 240 },
  { name: 'Apr', revenue: 2780, commission: 333 },
  { name: 'May', revenue: 1890, commission: 226 },
  { name: 'Jun', revenue: 2390, commission: 286 },
  { name: 'Jul', revenue: 3490, commission: 418 },
];