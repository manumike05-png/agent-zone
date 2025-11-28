export enum DeliveryMethod {
  API_KEY = "API Key Access",
  SOURCE_CODE = "Source Code (Zip/Git)",
  HOSTED_SAAS = "Hosted SaaS Integration",
  PROMPT_CONFIG = "Prompt/Config File"
}

export enum AgentCategory {
  CODING = "Coding & Dev",
  WRITING = "Content & Writing",
  DATA = "Data & Analysis",
  MARKETING = "Sales & Marketing",
  PERSONAL = "Personal Assistant",
  FINANCE = "Finance & Trading"
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  price: number;
  category: AgentCategory;
  rating: number;
  reviews: number;
  deliveryMethod: DeliveryMethod;
  imageUrl: string;
  tags: string[];
  sellerName: string;
  sales: number;
}

export interface ChartData {
  name: string;
  revenue: number;
  commission: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}