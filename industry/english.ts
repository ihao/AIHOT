// Translation metadata for the framework. The site does not enable English publishing.
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  infrastructure: { label: "Infrastructure", feedLabel: "Networks and infrastructure", section: "Blockchain networks and infrastructure" },
  defi: { label: "DeFi", feedLabel: "DeFi", section: "Decentralized finance" },
  "stablecoin-rwa": { label: "Stablecoins and RWA", feedLabel: "Stablecoins and RWA", section: "Stablecoins and real-world assets" },
  security: { label: "Security", feedLabel: "Security", section: "Security incidents and responses" },
  policy: { label: "Policy", feedLabel: "Policy and regulation", section: "Policy and regulation" },
  industry: { label: "Projects", feedLabel: "Projects and business", section: "Projects and business" },
  research: { label: "Research", feedLabel: "Research and data", section: "Research and data" },
};

export const TAG_EN: Record<string, string> = {
  "公链/基础设施": "Networks and infrastructure", "DeFi/产品": "DeFi products", "稳定币/RWA": "Stablecoins and RWA",
  "安全事件": "Security incidents", "政策/监管": "Policy and regulation", "项目/商业": "Projects and business", "研究/数据": "Research and data",
  "公链": "Public blockchains", "协议升级": "Protocol upgrades", "扩容": "Scaling", "跨链": "Interoperability", "借贷": "Lending",
  "去中心化交易": "Decentralized exchanges", "稳定币": "Stablecoins", "预测市场": "Prediction markets", "安全": "Security",
  "治理": "Governance", "链上数据": "On-chain data", "研究报告": "Research reports",
};

export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  bitcoin: { name: "Bitcoin", definition: "Bitcoin network, protocol and ecosystem developments." },
  ethereum: { name: "Ethereum", definition: "Ethereum network upgrades, scaling and applications." },
  solana: { name: "Solana", definition: "Solana network, infrastructure and ecosystem news." },
  defi: { name: "DeFi", definition: "Decentralized finance, lending and trading protocols." },
  stablecoins: { name: "Stablecoins and RWA", definition: "Issuance, reserves and tokenization of real-world assets." },
  "prediction-markets": { name: "Prediction markets", definition: "Developments in prediction markets across sectors." },
  security: { name: "Security incidents", definition: "Vulnerabilities, incidents and responses." },
  regulation: { name: "Policy and regulation", definition: "Legislation, regulatory proposals and enforcement." },
  research: { name: "Research and data", definition: "On-chain data, analysis and technical research." },
};

export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Projects and institutions", blurb: "Follow projects, networks and institutions." },
  field: { name: "Sectors", blurb: "Key developments by sector." },
  genre: { name: "Coverage", blurb: "Browse by type of event and research." },
};
export const RELEASE_UNIT_EN = { one: "release", many: "releases" };
