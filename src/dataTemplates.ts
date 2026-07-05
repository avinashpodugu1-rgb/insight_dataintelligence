/**
 * Industry-Specific High-Fidelity Dataset Generators
 * InsightFlow AI - "Accelerating Decisions with Intelligent Data"
 */

export interface DatasetSchema {
  columns: string[];
  types: Record<string, string>;
  rowCount: number;
  simulatedProcessedRows: number;
}

export interface DatasetTemplate {
  id: string;
  name: string;
  industry: string;
  description: string;
  targetUser: string;
  schema: DatasetSchema;
  kpis: {
    label: string;
    value: string;
    change: string;
    trend: "up" | "down" | "neutral";
    icon: string;
  }[];
  data: any[];
  anomalies: any[];
  gpuMetrics: {
    cpuTimeSec: number;
    gpuTimeSec: number;
    speedup: number;
    rowsProcessed: string;
    gpuUtilizationPercent: number;
    costSavedUsd: number;
    timeSavedHours: number;
  };
}

// Generates simulated retail dataset
function generateRetailDataset(): { data: any[]; anomalies: any[] } {
  const categories = ["Electronics", "Apparel", "Home & Living", "Beauty & Care", "Sports & Outdoors"];
  const products: Record<string, { name: string; price: number; cost: number }> = {
    Electronics: { name: "Vortex Smart Band", price: 120, cost: 45 },
    Apparel: { name: "AeroWeave Active Hoodie", price: 65, cost: 18 },
    "Home & Living": { name: "Luna Ambient Lamp", price: 85, cost: 30 },
    "Beauty & Care": { name: "PureGlow Facial Serum", price: 45, cost: 12 },
    "Sports & Outdoors": { name: "Titan Grip Kettlebell", price: 55, cost: 22 },
  };
  const branches = ["Downtown HQ", "Northside Mall", "Metro Terminal", "Westside Annex", "Online Store"];

  const data: any[] = [];
  const anomalies: any[] = [];

  // Generate 120 historical data points (e.g. past 120 days or transactions)
  for (let i = 0; i < 120; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (120 - i));
    const formattedDate = date.toISOString().split("T")[0];

    const category = categories[Math.floor(Math.random() * categories.length)];
    const prodInfo = products[category];
    const branch = branches[Math.floor(Math.random() * branches.length)];
    
    // Normal volume
    let quantity = Math.floor(Math.random() * 30) + 10;
    let price = prodInfo.price;
    
    // Introduce seasonal dip in July (as requested in example: "Why did sales decrease in July?")
    const isJuly = date.getMonth() === 6; // July is 6 in JS Date (0-indexed)
    if (isJuly) {
      quantity = Math.floor(quantity * 0.45); // Huge drop in sales volume
    }

    let revenue = quantity * price;
    let cost = quantity * prodInfo.cost;
    let margin = revenue - cost;

    const record = {
      id: `TX-${10000 + i}`,
      date: formattedDate,
      category,
      product: prodInfo.name,
      branch,
      quantity,
      price,
      revenue,
      cost,
      margin,
      customerSatisfaction: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)), // 3.5 to 5.0
    };

    // Detect/introduce real anomaly (e.g. extremely low sales day, or a massive spike)
    if (i === 15) {
      // Outlier - Inventory stockout or system crash
      record.revenue = 120;
      record.quantity = 1;
      record.margin = -100;
      anomalies.push({
        ...record,
        reason: "Critical Anomaly: Extreme Sales Drop (Inventory/POS Outage)",
        severity: "critical",
      });
    } else if (i === 72) {
      // Massive cost spike
      record.cost = record.revenue * 1.5;
      record.margin = record.revenue - record.cost;
      anomalies.push({
        ...record,
        reason: "Cost Anomaly: Wholesale Price Shock (+150% supplier surcharge)",
        severity: "warning",
      });
    }

    data.push(record);
  }

  return { data, anomalies };
}

// Generates simulated healthcare hospital dataset
function generateHealthcareDataset(): { data: any[]; anomalies: any[] } {
  const departments = ["Emergency Room", "Pediatrics", "Cardiology", "Orthopedics", "ICU"];
  const shifts = ["Morning (06:00 - 14:00)", "Afternoon (14:00 - 22:00)", "Night (22:00 - 06:00)"];

  const data: any[] = [];
  const anomalies: any[] = [];

  for (let i = 0; i < 120; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (120 - i));
    const formattedDate = date.toISOString().split("T")[0];

    const department = departments[Math.floor(Math.random() * departments.length)];
    const shift = shifts[Math.floor(Math.random() * shifts.length)];

    let patientsAdmitted = Math.floor(Math.random() * 45) + 15;
    let waitTimeMinutes = Math.floor(Math.random() * 40) + 15;
    let staffOnDuty = Math.floor(patientsAdmitted / 4) + Math.floor(Math.random() * 3) + 2;

    // Normal ER waiting calculations
    if (department === "Emergency Room") {
      waitTimeMinutes += 30; // ER always has longer waits
    }

    const satisfaction = parseFloat((5 - (waitTimeMinutes / 100) - (Math.random() * 0.4)).toFixed(1));

    const record = {
      id: `HC-${20000 + i}`,
      date: formattedDate,
      department,
      shift,
      patientsAdmitted,
      waitTimeMinutes,
      staffOnDuty,
      satisfaction: Math.max(1, Math.min(5, satisfaction)),
      occupancyRatePercent: Math.floor(Math.random() * 25) + 65, // 65% to 90%
    };

    // Inject anomalies
    if (i === 45) {
      // ER patient overload & severe staff shortage
      record.patientsAdmitted = 92;
      record.waitTimeMinutes = 185; // 3 hours wait!
      record.staffOnDuty = 3; // Severe shortage
      record.satisfaction = 1.2;
      anomalies.push({
        ...record,
        reason: "System Anomaly: ER Overload with Extreme Wait Times (185 mins)",
        severity: "critical",
      });
    } else if (i === 95) {
      // ICU capacity at 100%
      record.occupancyRatePercent = 100;
      record.patientsAdmitted = 28;
      anomalies.push({
        ...record,
        reason: "Capacity Threat: ICU Bed Occupancy at 100% Ceiling",
        severity: "warning",
      });
    }

    data.push(record);
  }

  return { data, anomalies };
}

// Generates simulated factory manufacturing equipment dataset
function generateManufacturingDataset(): { data: any[]; anomalies: any[] } {
  const machines = ["CNC Mill Alpha", "Laser Cutter Beta", "Assembly Robot Gamma", "3D Printer Delta", "Welder Epsilon"];
  
  const data: any[] = [];
  const anomalies: any[] = [];

  for (let i = 0; i < 120; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (120 - i));
    const formattedDate = date.toISOString().split("T")[0];

    const machine = machines[Math.floor(Math.random() * machines.length)];
    
    let temperatureC = parseFloat((Math.random() * 15 + 65).toFixed(1)); // 65C to 80C normal
    let vibrationMmS = parseFloat((Math.random() * 2 + 1.5).toFixed(2)); // 1.5 to 3.5 normal
    let efficiencyPercent = Math.floor(Math.random() * 12) + 85; // 85% to 97%
    let energyConsumptionKwh = Math.floor(Math.random() * 100) + 250;

    const record = {
      id: `MFG-${30000 + i}`,
      date: formattedDate,
      machine,
      temperatureC,
      vibrationMmS,
      efficiencyPercent,
      energyConsumptionKwh,
      errorCodesCount: 0,
    };

    // Anomalies
    if (i === 33) {
      // Overheating and extreme vibration
      record.temperatureC = 112.4;
      record.vibrationMmS = 9.85;
      record.efficiencyPercent = 42;
      record.errorCodesCount = 5;
      anomalies.push({
        ...record,
        reason: "Hardware Defect: CNC Alpha Machine Overheating & Bearing Failure Alarm",
        severity: "critical",
      });
    } else if (i === 88) {
      // Voltage surge causing efficiency drop
      record.energyConsumptionKwh = 520;
      record.efficiencyPercent = 68;
      anomalies.push({
        ...record,
        reason: "Grid Fluctuation: High Power Spike & Energy Waste Event",
        severity: "warning",
      });
    }

    data.push(record);
  }

  return { data, anomalies };
}

// Generates simulated finance logs (credit and transactions)
function generateFinanceDataset(): { data: any[]; anomalies: any[] } {
  const channels = ["ATM Withdrawal", "Online Gateway", "POS Swipe", "Wire Transfer", "Mobile Check-In"];
  const locations = ["New York, NY", "San Francisco, CA", "London, UK", "Tokyo, JP", "Remote Server"];

  const data: any[] = [];
  const anomalies: any[] = [];

  for (let i = 0; i < 120; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (120 - i));
    const formattedDate = date.toISOString().split("T")[0];

    const channel = channels[Math.floor(Math.random() * channels.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];

    let amount = parseFloat((Math.random() * 450 + 10).toFixed(2));
    let processingTimeMs = Math.floor(Math.random() * 120) + 30;
    let fraudRiskScore = parseFloat((Math.random() * 15).toFixed(1)); // 0 to 15 normal

    const record = {
      id: `FIN-${40000 + i}`,
      date: formattedDate,
      channel,
      location,
      amount,
      processingTimeMs,
      fraudRiskScore,
      status: "approved",
    };

    // Anomalies
    if (i === 52) {
      // Huge wire transfer from suspicious remote server
      record.channel = "Wire Transfer";
      record.location = "Remote Server (Proxy: RU)";
      record.amount = 89500.00;
      record.fraudRiskScore = 98.4;
      record.status = "flagged_review";
      anomalies.push({
        ...record,
        reason: "Security Alert: High-Value Russian IP Wire Transfer Fraud Risk (Risk: 98.4%)",
        severity: "critical",
      });
    } else if (i === 104) {
      // Rapid ATM transactions (velocity attack)
      record.channel = "ATM Withdrawal";
      record.amount = 1200.00;
      record.processingTimeMs = 850; // delayed response
      record.fraudRiskScore = 72.1;
      record.status = "approved"; // let it slide to simulate missed fraud
      anomalies.push({
        ...record,
        reason: "Velocity Warning: Concurrent ATM Withdrawal Alerts (Risk: 72.1%)",
        severity: "warning",
      });
    }

    data.push(record);
  }

  return { data, anomalies };
}

export const getTemplates = (): DatasetTemplate[] => {
  const retail = generateRetailDataset();
  const healthcare = generateHealthcareDataset();
  const manufacturing = generateManufacturingDataset();
  const finance = generateFinanceDataset();

  return [
    {
      id: "retail_sales",
      name: "Global Retail & E-Commerce Hub",
      industry: "Retail & Sales",
      description: "Aggregated sales channels, seasonal pricing, inventory levels, margins, and branch feedback.",
      targetUser: "Retail Managers & Supply Chain Planners",
      schema: {
        columns: ["id", "date", "category", "product", "branch", "quantity", "price", "revenue", "cost", "margin", "customerSatisfaction"],
        types: {
          id: "STRING",
          date: "DATE",
          category: "STRING",
          product: "STRING",
          branch: "STRING",
          quantity: "INTEGER",
          price: "FLOAT",
          revenue: "FLOAT",
          cost: "FLOAT",
          margin: "FLOAT",
          customerSatisfaction: "FLOAT",
        },
        rowCount: retail.data.length,
        simulatedProcessedRows: 12450820, // 12.4M rows simulated in rapids speed test!
      },
      kpis: [
        { label: "Total Revenue", value: "$412,480", change: "+14.2% MoM", trend: "up", icon: "DollarSign" },
        { label: "Average Margin", value: "62.4%", change: "+2.1% MoM", trend: "up", icon: "TrendingUp" },
        { label: "Active Restock Items", value: "14 SKUs", change: "-4 SKUs drop", trend: "down", icon: "Package" },
        { label: "Customer Satisfaction", value: "4.3 / 5", change: "+0.3 improvement", trend: "up", icon: "Smile" },
      ],
      data: retail.data,
      anomalies: retail.anomalies,
      gpuMetrics: {
        cpuTimeSec: 24.8,
        gpuTimeSec: 1.3,
        speedup: 19.1,
        rowsProcessed: "12,450,820",
        gpuUtilizationPercent: 94.2,
        costSavedUsd: 148.50,
        timeSavedHours: 12.5,
      },
    },
    {
      id: "hospital_ops",
      name: "Metropolitan ER & Patient Flow",
      industry: "Healthcare & Hospitals",
      description: "Emergency room waiting times, department admissions, doctor ratios, staff-on-duty logs, and bed occupancy rates.",
      targetUser: "Hospital & ER Clinical Administrators",
      schema: {
        columns: ["id", "date", "department", "shift", "patientsAdmitted", "waitTimeMinutes", "staffOnDuty", "satisfaction", "occupancyRatePercent"],
        types: {
          id: "STRING",
          date: "DATE",
          department: "STRING",
          shift: "STRING",
          patientsAdmitted: "INTEGER",
          waitTimeMinutes: "INTEGER",
          staffOnDuty: "INTEGER",
          satisfaction: "FLOAT",
          occupancyRatePercent: "INTEGER",
        },
        rowCount: healthcare.data.length,
        simulatedProcessedRows: 8640220,
      },
      kpis: [
        { label: "Total Admissions", value: "4,820 Patients", change: "+8.4% WoW", trend: "up", icon: "Activity" },
        { label: "Avg Wait Time", value: "42 mins", change: "-12 mins reduction", trend: "up", icon: "Clock" },
        { label: "ICU Occupancy Rate", value: "88.2%", change: "+4.1% over capacity", trend: "down", icon: "Users" },
        { label: "Discharge Efficiency", value: "92.5%", change: "+1.2% faster", trend: "up", icon: "Zap" },
      ],
      data: healthcare.data,
      anomalies: healthcare.anomalies,
      gpuMetrics: {
        cpuTimeSec: 18.2,
        gpuTimeSec: 0.9,
        speedup: 20.2,
        rowsProcessed: "8,640,220",
        gpuUtilizationPercent: 91.8,
        costSavedUsd: 94.20,
        timeSavedHours: 8.2,
      },
    },
    {
      id: "mfg_telemetry",
      name: "Automated Assembly Line Telemetry",
      industry: "Manufacturing & Factories",
      description: "Sensor metrics capturing spindle temperatures, localized vibration metrics, electric power loads, and bearing error logs.",
      targetUser: "Factory Maintenance & Operational Engineers",
      schema: {
        columns: ["id", "date", "machine", "temperatureC", "vibrationMmS", "efficiencyPercent", "energyConsumptionKwh", "errorCodesCount"],
        types: {
          id: "STRING",
          date: "DATE",
          machine: "STRING",
          temperatureC: "FLOAT",
          vibrationMmS: "FLOAT",
          efficiencyPercent: "INTEGER",
          energyConsumptionKwh: "INTEGER",
          errorCodesCount: "INTEGER",
        },
        rowCount: manufacturing.data.length,
        simulatedProcessedRows: 15410990,
      },
      kpis: [
        { label: "Overall Equipment Effectiveness (OEE)", value: "91.4%", change: "+2.4% optimization", trend: "up", icon: "Activity" },
        { label: "Mean Time to Failure (MTTF)", value: "420 hrs", change: "+15 hrs extension", trend: "up", icon: "Shield" },
        { label: "Vibration Standard Dev", value: "2.1 mm/s", change: "Stable drift", trend: "neutral", icon: "GitBranch" },
        { label: "Avg Energy Waste", value: "12.4 KWh", change: "-2.1% green shift", trend: "up", icon: "Zap" },
      ],
      data: manufacturing.data,
      anomalies: manufacturing.anomalies,
      gpuMetrics: {
        cpuTimeSec: 32.5,
        gpuTimeSec: 1.4,
        speedup: 23.2,
        rowsProcessed: "15,410,990",
        gpuUtilizationPercent: 96.5,
        costSavedUsd: 215.10,
        timeSavedHours: 18.4,
      },
    },
    {
      id: "fin_ledger",
      name: "Secure Banking Ledger & Fraud Risks",
      industry: "Finance & Credit Ledger",
      description: "High-frequency credit ledger records, transactional verification, IP address geolocation, and automated fraud score flagging.",
      targetUser: "Fraud Analysts & Risk Officers",
      schema: {
        columns: ["id", "date", "channel", "location", "amount", "processingTimeMs", "fraudRiskScore", "status"],
        types: {
          id: "STRING",
          date: "DATE",
          channel: "STRING",
          location: "STRING",
          amount: "FLOAT",
          processingTimeMs: "INTEGER",
          fraudRiskScore: "FLOAT",
          status: "STRING",
        },
        rowCount: finance.data.length,
        simulatedProcessedRows: 10840110,
      },
      kpis: [
        { label: "Total Ledger Volume", value: "$12.45M", change: "+18.9% MoM", trend: "up", icon: "TrendingUp" },
        { label: "Declined Transactions", value: "1,248 cases", change: "+42 risk flags", trend: "up", icon: "ShieldAlert" },
        { label: "Avg Processing Speed", value: "48ms", change: "-12ms acceleration", trend: "up", icon: "Cpu" },
        { label: "Risk Mitigation Ratio", value: "99.98%", change: "+0.01% secure", trend: "up", icon: "CheckCircle" },
      ],
      data: finance.data,
      anomalies: finance.anomalies,
      gpuMetrics: {
        cpuTimeSec: 21.4,
        gpuTimeSec: 1.1,
        speedup: 19.5,
        rowsProcessed: "10,840,110",
        gpuUtilizationPercent: 93.4,
        costSavedUsd: 112.80,
        timeSavedHours: 10.1,
      },
    },
  ];
};
