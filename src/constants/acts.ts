export interface BareAct {
  id: string;
  title: string;
  category: string;
  year: number;
  description: string;
}

export const BARE_ACTS: BareAct[] = [
  { 
    id: "const", 
    title: "Constitution of India", 
    category: "Constitutional", 
    year: 1950, 
    description: "The supreme law of India, laying down the framework of fundamental political code, structure, procedures, powers, and duties of government institutions." 
  },
  { 
    id: "ipc", 
    title: "Indian Penal Code (IPC)", 
    category: "Criminal", 
    year: 1860, 
    description: "The official criminal code of India, covering all substantive aspects of criminal law." 
  },
  { 
    id: "crpc", 
    title: "Code of Criminal Procedure (CrPC)", 
    category: "Criminal", 
    year: 1973, 
    description: "The main legislation on procedure for administration of substantive criminal law in India." 
  },
  { 
    id: "iea", 
    title: "Indian Evidence Act", 
    category: "Criminal", 
    year: 1872, 
    description: "Contains a set of rules and allied issues governing admissibility of evidence in the Indian courts of law." 
  },
  { 
    id: "ica", 
    title: "Indian Contract Act", 
    category: "Civil", 
    year: 1872, 
    description: "The law relating to contracts in India, defining the rules for agreements and their enforcement." 
  },
  { 
    id: "tpa", 
    title: "Transfer of Property Act", 
    category: "Civil", 
    year: 1882, 
    description: "Regulates the transfer of property in India, containing specific provisions regarding what constitutes a transfer and the conditions attached to it." 
  },
  { 
    id: "hma", 
    title: "Hindu Marriage Act", 
    category: "Family", 
    year: 1955, 
    description: "An Act of the Parliament of India enacted to amend and codify the law relating to marriage among Hindus." 
  },
  { 
    id: "nia", 
    title: "Negotiable Instruments Act", 
    category: "Commercial", 
    year: 1881, 
    description: "Governs negotiable instruments like promissory notes, bills of exchange, and cheques." 
  },
  { 
    id: "ita", 
    title: "Information Technology Act", 
    category: "Cyber", 
    year: 2000, 
    description: "The primary law in India dealing with cybercrime and electronic commerce." 
  },
  { 
    id: "cpa", 
    title: "Consumer Protection Act", 
    category: "Civil", 
    year: 2019, 
    description: "Enacted to protect the interests of consumers in India and for the purpose of establishing authorities for timely and effective administration and settlement of consumers' disputes." 
  },
  {
    id: "bns",
    title: "Bharatiya Nyaya Sanhita (BNS)",
    category: "Criminal",
    year: 2023,
    description: "The new criminal code of India replacing the Indian Penal Code (IPC), focusing on modernizing criminal justice."
  },
  {
    id: "bnss",
    title: "Bharatiya Nagarik Suraksha Sanhita (BNSS)",
    category: "Criminal",
    year: 2023,
    description: "The new procedural law replacing the Code of Criminal Procedure (CrPC)."
  },
  {
    id: "bsa",
    title: "Bharatiya Sakshya Adhiniyam (BSA)",
    category: "Criminal",
    year: 2023,
    description: "The new evidence law replacing the Indian Evidence Act."
  }
];

export const CATEGORIES = ["All", "Criminal", "Civil", "Constitutional", "Family", "Commercial", "Cyber"];
