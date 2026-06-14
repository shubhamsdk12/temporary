// ============================================================
// AEGIS APK Intelligence — Chart Data
// ============================================================

// ---- Analysis Trend (30 days) ----
export const analysisTrendData = [
  { date: "May 14", submissions: 3, avgRisk: 45 },
  { date: "May 15", submissions: 2, avgRisk: 52 },
  { date: "May 16", submissions: 4, avgRisk: 61 },
  { date: "May 17", submissions: 1, avgRisk: 38 },
  { date: "May 18", submissions: 5, avgRisk: 72 },
  { date: "May 19", submissions: 3, avgRisk: 55 },
  { date: "May 20", submissions: 2, avgRisk: 48 },
  { date: "May 21", submissions: 6, avgRisk: 78 },
  { date: "May 22", submissions: 4, avgRisk: 65 },
  { date: "May 23", submissions: 3, avgRisk: 58 },
  { date: "May 24", submissions: 1, avgRisk: 42 },
  { date: "May 25", submissions: 2, avgRisk: 51 },
  { date: "May 26", submissions: 5, avgRisk: 73 },
  { date: "May 27", submissions: 3, avgRisk: 62 },
  { date: "May 28", submissions: 4, avgRisk: 68 },
  { date: "May 29", submissions: 2, avgRisk: 45 },
  { date: "May 30", submissions: 3, avgRisk: 55 },
  { date: "May 31", submissions: 1, avgRisk: 41 },
  { date: "Jun 1", submissions: 4, avgRisk: 66 },
  { date: "Jun 2", submissions: 6, avgRisk: 79 },
  { date: "Jun 3", submissions: 3, avgRisk: 54 },
  { date: "Jun 4", submissions: 5, avgRisk: 71 },
  { date: "Jun 5", submissions: 2, avgRisk: 48 },
  { date: "Jun 6", submissions: 3, avgRisk: 57 },
  { date: "Jun 7", submissions: 4, avgRisk: 69 },
  { date: "Jun 8", submissions: 1, avgRisk: 35 },
  { date: "Jun 9", submissions: 3, avgRisk: 62 },
  { date: "Jun 10", submissions: 5, avgRisk: 74 },
  { date: "Jun 11", submissions: 2, avgRisk: 51 },
  { date: "Jun 12", submissions: 4, avgRisk: 67 },
];

// ---- Severity Distribution ----
export const severityDistribution = [
  { name: "Critical", value: 7, color: "#ef4444" },
  { name: "High", value: 10, color: "#f97316" },
  { name: "Medium", value: 18, color: "#eab308" },
  { name: "Low", value: 7, color: "#22c55e" },
];

// ---- Malware Family Distribution ----
export const malwareFamilyDistribution = [
  { name: "Anatsa", count: 6 },
  { name: "Cerberus", count: 5 },
  { name: "TeaBot", count: 5 },
  { name: "S.O.V.A.", count: 4 },
  { name: "Anubis", count: 4 },
  { name: "FluBot", count: 3 },
  { name: "GodFather", count: 3 },
  { name: "Hydra", count: 3 },
  { name: "Medusa", count: 3 },
  { name: "Xenomorph", count: 2 },
  { name: "SharkBot", count: 2 },
  { name: "Octo", count: 2 },
];

// ---- Monthly Risk Score Trend ----
export const monthlyRiskTrend = [
  { month: "Jan", avgRisk: 52, criticalCount: 2, highCount: 4 },
  { month: "Feb", avgRisk: 48, criticalCount: 1, highCount: 3 },
  { month: "Mar", avgRisk: 55, criticalCount: 3, highCount: 5 },
  { month: "Apr", avgRisk: 61, criticalCount: 4, highCount: 6 },
  { month: "May", avgRisk: 67, criticalCount: 5, highCount: 8 },
  { month: "Jun", avgRisk: 72, criticalCount: 7, highCount: 10 },
];

// ---- Campaign Growth ----
export const campaignGrowthData = [
  { month: "Jan", active: 2, emerging: 1, total: 3 },
  { month: "Feb", active: 2, emerging: 1, total: 3 },
  { month: "Mar", active: 3, emerging: 2, total: 5 },
  { month: "Apr", active: 3, emerging: 2, total: 5 },
  { month: "May", active: 4, emerging: 3, total: 7 },
  { month: "Jun", active: 5, emerging: 3, total: 8 },
];

// ---- Top Threat Categories ----
export const threatCategories = [
  { category: "Credential Harvesting", count: 32, percentage: 76 },
  { category: "OTP Interception", count: 28, percentage: 67 },
  { category: "Accessibility Abuse", count: 24, percentage: 57 },
  { category: "Overlay Attacks", count: 18, percentage: 43 },
  { category: "Data Exfiltration", count: 16, percentage: 38 },
  { category: "SMS Manipulation", count: 14, percentage: 33 },
  { category: "Keylogging", count: 8, percentage: 19 },
  { category: "Screen Capture", count: 6, percentage: 14 },
];

// ---- Risk Score Distribution ----
export const riskScoreDistribution = [
  { range: "0-10", count: 1 },
  { range: "11-20", count: 2 },
  { range: "21-30", count: 3 },
  { range: "31-40", count: 4 },
  { range: "41-50", count: 7 },
  { range: "51-60", count: 6 },
  { range: "61-70", count: 8 },
  { range: "71-80", count: 5 },
  { range: "81-90", count: 4 },
  { range: "91-100", count: 2 },
];

// ---- Severity Trends ----
export const severityTrendsData = [
  { month: "Jan", critical: 2, high: 4, medium: 8, low: 3 },
  { month: "Feb", critical: 1, high: 3, medium: 7, low: 4 },
  { month: "Mar", critical: 3, high: 5, medium: 10, low: 3 },
  { month: "Apr", critical: 4, high: 6, medium: 12, low: 5 },
  { month: "May", critical: 5, high: 8, medium: 15, low: 6 },
  { month: "Jun", critical: 7, high: 10, medium: 18, low: 7 },
];

// ---- Top Dangerous Permissions ----
export const dangerousPermissionsChart = [
  { permission: "READ_SMS", count: 38, percentage: 90 },
  { permission: "INTERNET", count: 42, percentage: 100 },
  { permission: "BIND_ACCESSIBILITY_SERVICE", count: 24, percentage: 57 },
  { permission: "SEND_SMS", count: 22, percentage: 52 },
  { permission: "READ_CONTACTS", count: 20, percentage: 48 },
  { permission: "SYSTEM_ALERT_WINDOW", count: 16, percentage: 38 },
  { permission: "READ_PHONE_STATE", count: 30, percentage: 71 },
  { permission: "RECEIVE_SMS", count: 18, percentage: 43 },
];

// ---- Most Abused APIs ----
export const abusedApisChart = [
  { api: "AccessibilityService", count: 24, percentage: 57 },
  { api: "SmsManager", count: 22, percentage: 52 },
  { api: "WebView.loadUrl", count: 20, percentage: 48 },
  { api: "ContentResolver.query", count: 18, percentage: 43 },
  { api: "PackageManager", count: 16, percentage: 38 },
  { api: "TelephonyManager", count: 14, percentage: 33 },
  { api: "ClipboardManager", count: 12, percentage: 29 },
  { api: "DexClassLoader", count: 10, percentage: 24 },
];

// ---- Geographic Data ----
export const geographicData = [
  { country: "India", threatCount: 42, type: "Target" },
  { country: "Netherlands", threatCount: 8, type: "Infrastructure" },
  { country: "Germany", threatCount: 6, type: "Infrastructure" },
  { country: "Russia", threatCount: 5, type: "Infrastructure" },
  { country: "China", threatCount: 7, type: "Infrastructure" },
  { country: "Romania", threatCount: 4, type: "Infrastructure" },
  { country: "Turkey", threatCount: 3, type: "Infrastructure" },
  { country: "Brazil", threatCount: 2, type: "Infrastructure" },
  { country: "Ukraine", threatCount: 3, type: "Infrastructure" },
  { country: "Singapore", threatCount: 2, type: "Infrastructure" },
];
