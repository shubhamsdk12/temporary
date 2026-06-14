// ============================================================
// AEGIS APK Intelligence — Comprehensive Mock Data
// ============================================================

export interface ApkRecord {
  id: string;
  apkName: string;
  packageName: string;
  sha256: string;
  riskScore: number;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  malwareFamily: string | null;
  campaign: string | null;
  status: "Open" | "Investigating" | "Resolved" | "Escalated";
  uploadDate: string;
  targetBank: string;
  permissions: string[];
  suspiciousApis: number;
  domains: string[];
  ips: string[];
  certificates: string[];
  obfuscationScore: number;
  accessibilityAbuse: boolean;
  otpTheft: boolean;
  credentialHarvesting: boolean;
  overlayAttack: boolean;
  smsAccess: boolean;
  clipboardAccess: boolean;
  networkActivity: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  status: "ACTIVE" | "EMERGING" | "RESOLVED";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  apkCount: number;
  targetBanks: string[];
  infrastructure: number;
  customerExposure: number;
  detectedDate: string;
  description: string;
  sharedDomains: string[];
  sharedCertificates: string[];
  attackPatterns: string[];
}

export interface ThreatAlert {
  id: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  timestamp: string;
  affectedApks: string[];
  isRead: boolean;
}

export interface DomainIndicator {
  domain: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
  associatedApks: string[];
}

export interface IpIndicator {
  ip: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
  location: string;
}

export interface Report {
  id: string;
  reportName: string;
  apkName: string;
  riskScore: number;
  generatedDate: string;
  analyst: string;
  status: "Completed" | "In Progress" | "Failed";
  format: string;
}

// ---- Malware Families ----
export const malwareFamilies = [
  "TeaBot", "FluBot", "S.O.V.A.", "Anatsa", "GodFather", "Octo",
  "SharkBot", "Cerberus", "Anubis", "Hydra", "Medusa", "Xenomorph"
];

// ---- APK Records ----
export const apkRecords: ApkRecord[] = [
  {
    id: "apk_001", apkName: "PNB KYC v3.1.apk", packageName: "com.pnb.rewards.v2",
    sha256: "ab91370b9258f72e3c4d8a1f5b9e0d2c7a6f3e1b4d8c2a5f7e9b1d3c6a8e0f2b",
    riskScore: 66, severity: "MEDIUM", malwareFamily: "TeaBot", campaign: "DarkInvoice",
    status: "Open", uploadDate: "6/12/2026", targetBank: "PNB",
    permissions: ["READ_SMS", "SEND_SMS", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_BOOT_COMPLETED", "SYSTEM_ALERT_WINDOW"],
    suspiciousApis: 14, domains: ["kyc-pnb-0001.live", "secure-pnb-0008.live"],
    ips: ["51.184.167.180", "140.108.57.115"], certificates: ["CN=PNB Security, O=PNB Services"],
    obfuscationScore: 72, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: false, smsAccess: true, clipboardAccess: false, networkActivity: true
  },
  {
    id: "apk_002", apkName: "SBI Secure v1.4.apk", packageName: "com.sbi.mobile.plus",
    sha256: "860f581cfec3c8d4a7b2e9f1c5d3a8b6e4f2c7d9a1b5e3f8c6d4a2b7e9f1c3d5",
    riskScore: 48, severity: "MEDIUM", malwareFamily: "FluBot", campaign: "Operation NeonOTP",
    status: "Open", uploadDate: "6/11/2026", targetBank: "SBI",
    permissions: ["READ_SMS", "INTERNET", "READ_CONTACTS", "ACCESS_FINE_LOCATION", "CAMERA"],
    suspiciousApis: 8, domains: ["sbi-auth-verify.xyz", "m-banking-sbi.click"],
    ips: ["151.72.208.223"], certificates: ["CN=SBI Digital, O=SBI Mobile"],
    obfuscationScore: 45, accessibilityAbuse: false, otpTheft: true, credentialHarvesting: false,
    overlayAttack: false, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_003", apkName: "Axis Mobile v2.0.apk", packageName: "com.axis.mobile.v2",
    sha256: "8a257e92985f14b3c6d8e1a4f7b9c2d5e3a6f8b1c4d7e9a2b5c8d1e4f7a3b6c9",
    riskScore: 73, severity: "HIGH", malwareFamily: "S.O.V.A.", campaign: "Project ShadowUPI",
    status: "Open", uploadDate: "6/7/2026", targetBank: "Axis",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "WRITE_EXTERNAL_STORAGE", "READ_CALL_LOG"],
    suspiciousApis: 22, domains: ["axis-auth-0001.xyz", "auth-axis-0001.xyz"],
    ips: ["2.195.207.41"], certificates: ["CN=Axis Security, O=Axis Mobile Services"],
    obfuscationScore: 81, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: true, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_004", apkName: "ICICI KYC v3.1.apk", packageName: "com.icici.mobile.v2",
    sha256: "f76949d7483fce2a5b8d1c4e7f9a3b6c8d2e5f1a4b7c9d3e6f8a1b4c7d9e2f5a",
    riskScore: 93, severity: "CRITICAL", malwareFamily: "Anatsa", campaign: "RogueAuthenticator",
    status: "Open", uploadDate: "6/4/2026", targetBank: "ICICI",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "READ_CONTACTS", "SYSTEM_ALERT_WINDOW", "REQUEST_INSTALL_PACKAGES", "QUERY_ALL_PACKAGES"],
    suspiciousApis: 31, domains: ["icici-verify-kyc.live", "secure-icici-auth.click", "m-icici-banking.xyz"],
    ips: ["227.235.145.118", "37.68.36.64"], certificates: ["CN=ICICI Digital Banking, O=ICICI Services Ltd"],
    obfuscationScore: 94, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: true, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_005", apkName: "Axis Rewards v1.4.apk", packageName: "com.axis.secure.v2",
    sha256: "3d37af2a8a5e63b1c4d7e9a2b5c8f1d3e6a8b4c7d9f2a5b8c1d4e7f3a6b9c2d5",
    riskScore: 37, severity: "LOW", malwareFamily: "Octo", campaign: null,
    status: "Open", uploadDate: "6/4/2026", targetBank: "Axis",
    permissions: ["INTERNET", "READ_PHONE_STATE", "ACCESS_NETWORK_STATE"],
    suspiciousApis: 3, domains: ["axis-rewards-app.com"],
    ips: ["191.144.138.68"], certificates: ["CN=Axis Rewards, O=Axis Digital"],
    obfuscationScore: 22, accessibilityAbuse: false, otpTheft: false, credentialHarvesting: false,
    overlayAttack: false, smsAccess: false, clipboardAccess: false, networkActivity: true
  },
  {
    id: "apk_006", apkName: "Kotak KYC v1.4.apk", packageName: "com.kotak.mobile.pro",
    sha256: "8eb07fa3339abf1c4d7e9a2b5c8f1d3e6a8b4c7d9f2a5b8c1d4e7f3a6b9c2d5e",
    riskScore: 48, severity: "MEDIUM", malwareFamily: "GodFather", campaign: null,
    status: "Open", uploadDate: "6/3/2026", targetBank: "Kotak",
    permissions: ["READ_SMS", "INTERNET", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE"],
    suspiciousApis: 11, domains: ["kotak-kyc-verify.live", "auth-kotak-0007.live"],
    ips: ["80.183.172.167"], certificates: ["CN=Kotak Mahindra, O=Kotak Digital"],
    obfuscationScore: 55, accessibilityAbuse: true, otpTheft: false, credentialHarvesting: true,
    overlayAttack: false, smsAccess: true, clipboardAccess: false, networkActivity: true
  },
  {
    id: "apk_007", apkName: "HDFC Secure v2.3.apk", packageName: "com.hdfc.secure.banking",
    sha256: "c1d4e7f3a6b9c2d5e8a1b4c7d9f2a5b8e3c6d8a1f4b7c9e2d5a8b1c4e7f3a6b9",
    riskScore: 88, severity: "CRITICAL", malwareFamily: "Cerberus", campaign: "RogueAuthenticator",
    status: "Investigating", uploadDate: "6/2/2026", targetBank: "HDFC",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "READ_CONTACTS", "SYSTEM_ALERT_WINDOW", "CAMERA"],
    suspiciousApis: 28, domains: ["hdfc-secure-verify.xyz", "rewards-hdfc-0009.com"],
    ips: ["96.113.231.133", "51.184.167.180"], certificates: ["CN=HDFC Security, O=HDFC Digital Services"],
    obfuscationScore: 89, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: true, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_008", apkName: "IndusInd Mobile v1.8.apk", packageName: "com.indusind.mobile.app",
    sha256: "d5a8b1c4e7f3a6b9c2e5d8a1f4b7c9e2a5b8c1d4e7f3a6b9c2d5e8a1b4c7d9f2",
    riskScore: 81, severity: "HIGH", malwareFamily: "Anubis", campaign: "Project ShadowUPI",
    status: "Open", uploadDate: "6/1/2026", targetBank: "IndusInd",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "WRITE_EXTERNAL_STORAGE"],
    suspiciousApis: 19, domains: ["auth-indusind-0014.click", "indusind-kyc-verify.live"],
    ips: ["140.108.57.115", "2.195.207.41"], certificates: ["CN=IndusInd Security, O=IndusInd Digital"],
    obfuscationScore: 76, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: false, smsAccess: true, clipboardAccess: false, networkActivity: true
  },
  {
    id: "apk_009", apkName: "Yes Bank UPI v2.1.apk", packageName: "com.yesbank.upi.app",
    sha256: "e7f3a6b9c2d5e8a1b4c7d9f2a5b8c1d4a7e3f6b9c2d5e8a1b4c7d9f2a5b8c1d4",
    riskScore: 71, severity: "HIGH", malwareFamily: "Hydra", campaign: "Operation NeonOTP",
    status: "Escalated", uploadDate: "5/30/2026", targetBank: "Yes Bank",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "ACCESS_FINE_LOCATION"],
    suspiciousApis: 17, domains: ["yesbank-upi-secure.live", "verify-yesbank.xyz"],
    ips: ["227.235.145.118"], certificates: ["CN=Yes Bank Digital, O=Yes Bank Services"],
    obfuscationScore: 68, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: false, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_010", apkName: "BOI Rewards v1.2.apk", packageName: "com.boi.rewards.app",
    sha256: "f3a6b9c2d5e8a1b4c7d9f2a5b8c1d4e7a3f6b9c2d5e8a1b4c7d9f2a5b8c1d4e7",
    riskScore: 85, severity: "CRITICAL", malwareFamily: "Medusa", campaign: "DarkInvoice",
    status: "Investigating", uploadDate: "5/28/2026", targetBank: "BOI",
    permissions: ["READ_SMS", "SEND_SMS", "BIND_ACCESSIBILITY_SERVICE", "INTERNET", "READ_PHONE_STATE", "RECEIVE_SMS", "READ_CONTACTS", "SYSTEM_ALERT_WINDOW"],
    suspiciousApis: 25, domains: ["boi-rewards-verify.live", "secure-boi-auth.click"],
    ips: ["96.113.231.133", "37.68.36.64"], certificates: ["CN=BOI Digital, O=Bank of India Services"],
    obfuscationScore: 82, accessibilityAbuse: true, otpTheft: true, credentialHarvesting: true,
    overlayAttack: true, smsAccess: true, clipboardAccess: true, networkActivity: true
  },
  {
    id: "apk_011", apkName: "Union KYC v2.0.apk", packageName: "com.unionbank.kyc",
    sha256: "a1b4c7d9f2a5b8c1d4e7f3a6b9c2d5e8a1b4c7d9f2a5b8c1d4e7f3a6b9c2d5e8",
    riskScore: 54, severity: "MEDIUM", malwareFamily: "Xenomorph", campaign: null,
    status: "Open", uploadDate: "5/27/2026", targetBank: "Union Bank",
    permissions: ["READ_SMS", "INTERNET", "READ_CONTACTS", "READ_PHONE_STATE"],
    suspiciousApis: 9, domains: ["union-kyc-update.live"],
    ips: ["191.144.138.68"], certificates: ["CN=Union Bank, O=Union Digital"],
    obfuscationScore: 48, accessibilityAbuse: false, otpTheft: true, credentialHarvesting: false,
    overlayAttack: false, smsAccess: true, clipboardAccess: false, networkActivity: true
  },
  {
    id: "apk_012", apkName: "Canara Secure v1.5.apk", packageName: "com.canara.secure.app",
    sha256: "b9c2d5e8a1b4c7d9f2a5b8c1d4e7f3a6b9c2d5e8a1b4c7d9f2a5b8c1d4e7f3a6",
    riskScore: 62, severity: "MEDIUM", malwareFamily: "SharkBot", campaign: "DarkInvoice",
    status: "Open", uploadDate: "5/25/2026", targetBank: "Canara Bank",
    permissions: ["READ_SMS", "SEND_SMS", "INTERNET", "BIND_ACCESSIBILITY_SERVICE", "READ_PHONE_STATE"],
    suspiciousApis: 12, domains: ["canara-secure-verify.xyz"],
    ips: ["80.183.172.167"], certificates: ["CN=Canara Digital, O=Canara Bank Services"],
    obfuscationScore: 58, accessibilityAbuse: true, otpTheft: false, credentialHarvesting: true,
    overlayAttack: false, smsAccess: true, clipboardAccess: false, networkActivity: true
  }
];

// ---- Campaigns ----
export const campaigns: Campaign[] = [
  {
    id: "cmp_b84d4199", name: "RogueAuthenticator", status: "ACTIVE", severity: "CRITICAL",
    apkCount: 6, targetBanks: ["PNB", "Yes Bank", "ICICI", "Kotak", "IndusInd"],
    infrastructure: 38, customerExposure: 270400, detectedDate: "5/18/2026",
    description: "Sophisticated campaign deploying fake banking authenticator apps that leverage accessibility services to capture credentials and intercept OTP messages across multiple Indian banks.",
    sharedDomains: ["icici-verify-kyc.live", "secure-pnb-0008.live", "auth-kotak-0007.live"],
    sharedCertificates: ["CN=Banking Security, O=Digital Auth Services"],
    attackPatterns: ["Accessibility Service Abuse", "OTP Interception", "Overlay Attacks", "Credential Harvesting"]
  },
  {
    id: "cmp_c5b7532b", name: "Operation NeonOTP", status: "EMERGING", severity: "CRITICAL",
    apkCount: 3, targetBanks: ["SBI", "ICICI"],
    infrastructure: 18, customerExposure: 368582, detectedDate: "5/28/2026",
    description: "Emerging campaign focused on intercepting UPI transaction OTPs through SMS-based attacks. Uses sophisticated timing analysis to capture OTPs within the validity window.",
    sharedDomains: ["sbi-auth-verify.xyz", "verify-yesbank.xyz"],
    sharedCertificates: ["CN=OTP Security, O=Banking Verification"],
    attackPatterns: ["SMS Interception", "OTP Theft", "Timing Analysis", "Transaction Replay"]
  },
  {
    id: "cmp_dc5d2185", name: "Project ShadowUPI", status: "ACTIVE", severity: "CRITICAL",
    apkCount: 2, targetBanks: ["Axis", "IndusInd"],
    infrastructure: 14, customerExposure: 292679, detectedDate: "5/15/2026",
    description: "Campaign targeting UPI payment infrastructure by deploying fake mobile banking apps that intercept and modify UPI transaction flows to redirect funds.",
    sharedDomains: ["axis-auth-0001.xyz", "auth-indusind-0014.click"],
    sharedCertificates: ["CN=UPI Security, O=Payment Services"],
    attackPatterns: ["UPI Interception", "Transaction Modification", "Fund Redirection", "Credential Theft"]
  },
  {
    id: "cmp_a1e3f890", name: "DarkInvoice", status: "ACTIVE", severity: "HIGH",
    apkCount: 4, targetBanks: ["PNB", "BOI", "Canara Bank"],
    infrastructure: 22, customerExposure: 185300, detectedDate: "5/10/2026",
    description: "Invoice-themed phishing campaign distributing fake banking apps disguised as invoice management tools to harvest banking credentials.",
    sharedDomains: ["kyc-pnb-0001.live", "boi-rewards-verify.live", "canara-secure-verify.xyz"],
    sharedCertificates: ["CN=Invoice Services, O=Business Banking"],
    attackPatterns: ["Phishing", "Credential Harvesting", "Social Engineering", "Data Exfiltration"]
  },
  {
    id: "cmp_b2f4a901", name: "GhostWire", status: "ACTIVE", severity: "HIGH",
    apkCount: 3, targetBanks: ["HDFC", "Kotak"],
    infrastructure: 16, customerExposure: 142800, detectedDate: "5/5/2026",
    description: "Stealth campaign using advanced obfuscation and root detection evasion to deploy banking trojans on rooted devices.",
    sharedDomains: ["hdfc-secure-verify.xyz", "kotak-kyc-verify.live"],
    sharedCertificates: ["CN=Mobile Security, O=Ghost Services"],
    attackPatterns: ["Root Detection Evasion", "Code Obfuscation", "Banking Trojan", "Data Theft"]
  },
  {
    id: "cmp_c3g5b012", name: "PhantomPay", status: "EMERGING", severity: "HIGH",
    apkCount: 2, targetBanks: ["SBI", "Union Bank"],
    infrastructure: 10, customerExposure: 95000, detectedDate: "6/1/2026",
    description: "New campaign deploying fake payment gateway apps that capture card details during simulated payment flows.",
    sharedDomains: ["sbi-pay-verify.live", "union-pay-auth.xyz"],
    sharedCertificates: ["CN=Payment Gateway, O=Pay Services"],
    attackPatterns: ["Fake Payment Gateway", "Card Skimming", "Credential Theft"]
  },
  {
    id: "cmp_d4h6c123", name: "CyberVault", status: "EMERGING", severity: "MEDIUM",
    apkCount: 2, targetBanks: ["BOI", "Canara Bank"],
    infrastructure: 8, customerExposure: 68000, detectedDate: "6/5/2026",
    description: "Campaign using fake vault/security apps to trick users into granting device admin privileges for persistent access.",
    sharedDomains: ["boi-vault-secure.live"],
    sharedCertificates: ["CN=Vault Security, O=Vault Services"],
    attackPatterns: ["Device Admin Abuse", "Persistent Access", "Data Exfiltration"]
  },
  {
    id: "cmp_e5i7d234", name: "SilkRoute", status: "ACTIVE", severity: "CRITICAL",
    apkCount: 5, targetBanks: ["HDFC", "ICICI", "SBI", "PNB", "Yes Bank"],
    infrastructure: 42, customerExposure: 520000, detectedDate: "4/20/2026",
    description: "Large-scale, multi-bank campaign with sophisticated C2 infrastructure operating across multiple geographic regions. Uses domain generation algorithms for resilient C2 communication.",
    sharedDomains: ["hdfc-secure-verify.xyz", "icici-verify-kyc.live", "sbi-auth-verify.xyz"],
    sharedCertificates: ["CN=Silk Digital, O=Route Services"],
    attackPatterns: ["DGA", "Multi-stage Payload", "C2 Communication", "Credential Harvesting", "OTP Theft"]
  }
];

// ---- Threat Alerts ----
export const threatAlerts: ThreatAlert[] = [
  {
    id: "alert_001", severity: "CRITICAL",
    title: "Critical banking trojan detected — ICICI KYC v3.1.apk",
    description: "Anatsa banking trojan with risk score 93 detected. Capable of accessibility abuse, overlay attacks, OTP interception, and credential harvesting. Immediate investigation required.",
    timestamp: "2026-06-13T14:32:00Z", affectedApks: ["apk_004"], isRead: false
  },
  {
    id: "alert_002", severity: "CRITICAL",
    title: "New UPI phishing campaign discovered — Operation NeonOTP",
    description: "Emerging campaign targeting SBI and ICICI customers through sophisticated OTP interception. 368K+ customers potentially exposed.",
    timestamp: "2026-06-13T12:15:00Z", affectedApks: ["apk_002", "apk_009"], isRead: false
  },
  {
    id: "alert_003", severity: "HIGH",
    title: "Shared infrastructure found across 6 APKs",
    description: "RogueAuthenticator campaign infrastructure shared across PNB, Yes Bank, ICICI, Kotak, and IndusInd targeting samples. 38 infrastructure endpoints identified.",
    timestamp: "2026-06-13T10:45:00Z", affectedApks: ["apk_001", "apk_004", "apk_006", "apk_007", "apk_008", "apk_009"], isRead: false
  },
  {
    id: "alert_004", severity: "HIGH",
    title: "Large-scale credential harvesting campaign — SilkRoute",
    description: "SilkRoute campaign detected across 5 major banks with 520K+ customer exposure. Uses domain generation algorithms for C2 resilience.",
    timestamp: "2026-06-12T22:30:00Z", affectedApks: ["apk_001", "apk_002", "apk_004", "apk_007", "apk_009"], isRead: true
  },
  {
    id: "alert_005", severity: "MEDIUM",
    title: "Certificate reuse detected across banking trojans",
    description: "Same signing certificate identified across 3 separate APK samples targeting different banks. Indicates single threat actor or shared tooling.",
    timestamp: "2026-06-12T18:00:00Z", affectedApks: ["apk_003", "apk_008"], isRead: true
  },
  {
    id: "alert_006", severity: "MEDIUM",
    title: "New malware variant identified — GodFather v2.1",
    description: "Updated GodFather banking trojan variant detected with improved anti-analysis capabilities and new overlay injection techniques.",
    timestamp: "2026-06-12T15:20:00Z", affectedApks: ["apk_006"], isRead: true
  },
  {
    id: "alert_007", severity: "LOW",
    title: "Suspicious APK with low obfuscation submitted",
    description: "Axis Rewards v1.4.apk submitted with minimal obfuscation (score 22). May be early-stage development or test sample.",
    timestamp: "2026-06-12T09:00:00Z", affectedApks: ["apk_005"], isRead: true
  }
];

// ---- Domain Indicators ----
export const domainIndicators: DomainIndicator[] = [
  { domain: "kyc-hdfc-0000.live", count: 4, firstSeen: "5/1/2026", lastSeen: "6/10/2026", associatedApks: ["apk_007"] },
  { domain: "auth-axis-0001.xyz", count: 3, firstSeen: "5/5/2026", lastSeen: "6/7/2026", associatedApks: ["apk_003"] },
  { domain: "auth-kotak-0007.live", count: 3, firstSeen: "5/10/2026", lastSeen: "6/3/2026", associatedApks: ["apk_006"] },
  { domain: "secure-pnb-0008.live", count: 3, firstSeen: "5/8/2026", lastSeen: "6/12/2026", associatedApks: ["apk_001"] },
  { domain: "rewards-hdfc-0009.com", count: 2, firstSeen: "5/15/2026", lastSeen: "6/2/2026", associatedApks: ["apk_007"] },
  { domain: "kyc-kotak-0010.live", count: 2, firstSeen: "5/18/2026", lastSeen: "6/1/2026", associatedApks: ["apk_006"] },
  { domain: "verify-pnb-0011.net", count: 2, firstSeen: "5/20/2026", lastSeen: "5/30/2026", associatedApks: ["apk_001"] },
  { domain: "auth-indusind-0014.click", count: 2, firstSeen: "5/25/2026", lastSeen: "6/1/2026", associatedApks: ["apk_008"] },
  { domain: "auth-kotak-0015.com", count: 1, firstSeen: "5/28/2026", lastSeen: "5/28/2026", associatedApks: ["apk_006"] },
  { domain: "icici-verify-kyc.live", count: 4, firstSeen: "4/20/2026", lastSeen: "6/4/2026", associatedApks: ["apk_004"] },
  { domain: "sbi-auth-verify.xyz", count: 3, firstSeen: "4/25/2026", lastSeen: "6/11/2026", associatedApks: ["apk_002"] },
  { domain: "boi-rewards-verify.live", count: 2, firstSeen: "5/10/2026", lastSeen: "5/28/2026", associatedApks: ["apk_010"] },
];

// ---- IP Indicators ----
export const ipIndicators: IpIndicator[] = [
  { ip: "51.184.167.180", count: 3, firstSeen: "4/15/2026", lastSeen: "6/12/2026", location: "Netherlands" },
  { ip: "140.108.57.115", count: 3, firstSeen: "4/20/2026", lastSeen: "6/11/2026", location: "Germany" },
  { ip: "151.72.208.223", count: 2, firstSeen: "5/1/2026", lastSeen: "6/11/2026", location: "Russia" },
  { ip: "2.195.207.41", count: 2, firstSeen: "5/5/2026", lastSeen: "6/7/2026", location: "Turkey" },
  { ip: "227.235.145.118", count: 3, firstSeen: "4/10/2026", lastSeen: "6/4/2026", location: "China" },
  { ip: "37.68.36.64", count: 2, firstSeen: "5/15/2026", lastSeen: "6/4/2026", location: "Romania" },
  { ip: "191.144.138.68", count: 2, firstSeen: "5/20/2026", lastSeen: "6/4/2026", location: "Brazil" },
  { ip: "80.183.172.167", count: 2, firstSeen: "5/22/2026", lastSeen: "6/3/2026", location: "Ukraine" },
  { ip: "96.113.231.133", count: 2, firstSeen: "5/25/2026", lastSeen: "6/2/2026", location: "Singapore" },
];

// ---- Reports ----
export const reports: Report[] = [
  { id: "rpt_001", reportName: "ICICI KYC v3.1 — Full Threat Assessment", apkName: "ICICI KYC v3.1.apk", riskScore: 93, generatedDate: "6/13/2026", analyst: "A. Kapoor", status: "Completed", format: "PDF" },
  { id: "rpt_002", reportName: "HDFC Secure v2.3 — Investigation Report", apkName: "HDFC Secure v2.3.apk", riskScore: 88, generatedDate: "6/12/2026", analyst: "A. Kapoor", status: "Completed", format: "PDF" },
  { id: "rpt_003", reportName: "BOI Rewards v1.2 — Executive Summary", apkName: "BOI Rewards v1.2.apk", riskScore: 85, generatedDate: "6/11/2026", analyst: "R. Sharma", status: "Completed", format: "PDF" },
  { id: "rpt_004", reportName: "IndusInd Mobile v1.8 — Malware Analysis", apkName: "IndusInd Mobile v1.8.apk", riskScore: 81, generatedDate: "6/10/2026", analyst: "A. Kapoor", status: "Completed", format: "PDF" },
  { id: "rpt_005", reportName: "Axis Mobile v2.0 — Risk Assessment", apkName: "Axis Mobile v2.0.apk", riskScore: 73, generatedDate: "6/9/2026", analyst: "P. Mehta", status: "Completed", format: "PDF" },
  { id: "rpt_006", reportName: "RogueAuthenticator Campaign Report", apkName: "Multiple APKs", riskScore: 93, generatedDate: "6/8/2026", analyst: "A. Kapoor", status: "Completed", format: "PDF" },
  { id: "rpt_007", reportName: "SilkRoute Campaign Intelligence", apkName: "Multiple APKs", riskScore: 91, generatedDate: "6/7/2026", analyst: "R. Sharma", status: "In Progress", format: "PDF" },
  { id: "rpt_008", reportName: "PNB KYC v3.1 — Static Analysis", apkName: "PNB KYC v3.1.apk", riskScore: 66, generatedDate: "6/6/2026", analyst: "P. Mehta", status: "Completed", format: "JSON" },
];

// ---- Graph Data ----
export interface GraphNode {
  id: string;
  label: string;
  type: "apk" | "domain" | "ip" | "certificate" | "campaign" | "family";
  val: number;
  color: string;
}

export interface GraphLink {
  source: string;
  target: string;
  label: string;
}

const nodeColors = {
  apk: "#06b6d4",
  domain: "#f59e0b",
  ip: "#ef4444",
  certificate: "#a855f7",
  campaign: "#3b82f6",
  family: "#22c55e",
};

export const graphNodes: GraphNode[] = [
  // APKs
  ...apkRecords.slice(0, 10).map(apk => ({ id: apk.id, label: apk.apkName, type: "apk" as const, val: 8, color: nodeColors.apk })),
  // Domains
  { id: "dom_001", label: "kyc-hdfc-0000.live", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_002", label: "auth-axis-0001.xyz", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_003", label: "secure-pnb-0008.live", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_004", label: "icici-verify-kyc.live", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_005", label: "sbi-auth-verify.xyz", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_006", label: "auth-kotak-0007.live", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_007", label: "auth-indusind-0014.click", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_008", label: "hdfc-secure-verify.xyz", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_009", label: "boi-rewards-verify.live", type: "domain", val: 5, color: nodeColors.domain },
  { id: "dom_010", label: "verify-yesbank.xyz", type: "domain", val: 5, color: nodeColors.domain },
  // IPs
  { id: "ip_001", label: "51.184.167.180", type: "ip", val: 4, color: nodeColors.ip },
  { id: "ip_002", label: "140.108.57.115", type: "ip", val: 4, color: nodeColors.ip },
  { id: "ip_003", label: "227.235.145.118", type: "ip", val: 4, color: nodeColors.ip },
  { id: "ip_004", label: "2.195.207.41", type: "ip", val: 4, color: nodeColors.ip },
  { id: "ip_005", label: "37.68.36.64", type: "ip", val: 4, color: nodeColors.ip },
  { id: "ip_006", label: "96.113.231.133", type: "ip", val: 4, color: nodeColors.ip },
  // Certificates
  { id: "cert_001", label: "CN=Banking Security", type: "certificate", val: 4, color: nodeColors.certificate },
  { id: "cert_002", label: "CN=OTP Security", type: "certificate", val: 4, color: nodeColors.certificate },
  { id: "cert_003", label: "CN=UPI Security", type: "certificate", val: 4, color: nodeColors.certificate },
  { id: "cert_004", label: "CN=Silk Digital", type: "certificate", val: 4, color: nodeColors.certificate },
  // Campaigns
  { id: "cmp_b84d4199", label: "RogueAuthenticator", type: "campaign", val: 7, color: nodeColors.campaign },
  { id: "cmp_c5b7532b", label: "Operation NeonOTP", type: "campaign", val: 7, color: nodeColors.campaign },
  { id: "cmp_dc5d2185", label: "Project ShadowUPI", type: "campaign", val: 7, color: nodeColors.campaign },
  { id: "cmp_a1e3f890", label: "DarkInvoice", type: "campaign", val: 7, color: nodeColors.campaign },
  { id: "cmp_e5i7d234", label: "SilkRoute", type: "campaign", val: 7, color: nodeColors.campaign },
  // Families
  { id: "fam_001", label: "TeaBot", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_002", label: "FluBot", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_003", label: "S.O.V.A.", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_004", label: "Anatsa", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_005", label: "Cerberus", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_006", label: "Anubis", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_007", label: "Hydra", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_008", label: "Medusa", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_009", label: "GodFather", type: "family", val: 5, color: nodeColors.family },
  { id: "fam_010", label: "Octo", type: "family", val: 5, color: nodeColors.family },
];

export const graphLinks: GraphLink[] = [
  // APK -> Domain connections
  { source: "apk_001", target: "dom_003", label: "uses" },
  { source: "apk_002", target: "dom_005", label: "uses" },
  { source: "apk_003", target: "dom_002", label: "uses" },
  { source: "apk_004", target: "dom_004", label: "uses" },
  { source: "apk_006", target: "dom_006", label: "uses" },
  { source: "apk_007", target: "dom_001", label: "uses" },
  { source: "apk_007", target: "dom_008", label: "uses" },
  { source: "apk_008", target: "dom_007", label: "uses" },
  { source: "apk_009", target: "dom_010", label: "uses" },
  { source: "apk_010", target: "dom_009", label: "uses" },
  // APK -> IP connections
  { source: "apk_001", target: "ip_001", label: "communicates" },
  { source: "apk_002", target: "ip_002", label: "communicates" },
  { source: "apk_003", target: "ip_004", label: "communicates" },
  { source: "apk_004", target: "ip_003", label: "communicates" },
  { source: "apk_007", target: "ip_001", label: "communicates" },
  { source: "apk_007", target: "ip_006", label: "communicates" },
  { source: "apk_008", target: "ip_002", label: "communicates" },
  { source: "apk_009", target: "ip_003", label: "communicates" },
  { source: "apk_010", target: "ip_006", label: "communicates" },
  { source: "apk_010", target: "ip_005", label: "communicates" },
  // APK -> Campaign connections
  { source: "apk_001", target: "cmp_a1e3f890", label: "belongs to" },
  { source: "apk_002", target: "cmp_c5b7532b", label: "belongs to" },
  { source: "apk_003", target: "cmp_dc5d2185", label: "belongs to" },
  { source: "apk_004", target: "cmp_b84d4199", label: "belongs to" },
  { source: "apk_007", target: "cmp_b84d4199", label: "belongs to" },
  { source: "apk_008", target: "cmp_dc5d2185", label: "belongs to" },
  { source: "apk_009", target: "cmp_c5b7532b", label: "belongs to" },
  { source: "apk_010", target: "cmp_a1e3f890", label: "belongs to" },
  // APK -> Family connections
  { source: "apk_001", target: "fam_001", label: "identified as" },
  { source: "apk_002", target: "fam_002", label: "identified as" },
  { source: "apk_003", target: "fam_003", label: "identified as" },
  { source: "apk_004", target: "fam_004", label: "identified as" },
  { source: "apk_005", target: "fam_010", label: "identified as" },
  { source: "apk_006", target: "fam_009", label: "identified as" },
  { source: "apk_007", target: "fam_005", label: "identified as" },
  { source: "apk_008", target: "fam_006", label: "identified as" },
  { source: "apk_009", target: "fam_007", label: "identified as" },
  { source: "apk_010", target: "fam_008", label: "identified as" },
  // Campaign -> Certificate connections
  { source: "cmp_b84d4199", target: "cert_001", label: "signed by" },
  { source: "cmp_c5b7532b", target: "cert_002", label: "signed by" },
  { source: "cmp_dc5d2185", target: "cert_003", label: "signed by" },
  { source: "cmp_e5i7d234", target: "cert_004", label: "signed by" },
  // Cross-infrastructure links (shared IPs between APKs)
  { source: "ip_001", target: "dom_003", label: "resolves to" },
  { source: "ip_001", target: "dom_008", label: "resolves to" },
  { source: "ip_002", target: "dom_007", label: "resolves to" },
  { source: "ip_003", target: "dom_004", label: "resolves to" },
  { source: "ip_003", target: "dom_010", label: "resolves to" },
];

// ---- AI Analysis Mock ----
export const mockAiAnalysis = {
  executiveSummary: `**ICICI KYC v3.1.apk** is a highly sophisticated banking trojan masquerading as an official ICICI Bank KYC verification application. With a risk score of **93/100 (CRITICAL)**, this sample represents one of the most dangerous APKs analyzed in the current threat landscape.

The application employs advanced techniques including accessibility service abuse, overlay injection attacks, OTP interception via SMS access, and credential harvesting through fake login screens. It is part of the **RogueAuthenticator** campaign, which has been targeting multiple Indian banks including PNB, Yes Bank, ICICI, Kotak, and IndusInd.

The malware belongs to the **Anatsa** banking trojan family and communicates with command-and-control infrastructure located in China and Romania. Evidence suggests this sample can perform automated credential theft and fraudulent transactions without user knowledge.

**Immediate containment and customer notification is recommended.**`,

  threatAssessment: `## Technical Threat Assessment

### Malware Classification
- **Family**: Anatsa (also known as TeaBot variant)
- **Type**: Banking Trojan with RAT capabilities
- **Sophistication**: Advanced (high obfuscation, anti-analysis, multi-stage payload)

### Attack Capabilities
1. **Credential Harvesting** — Overlay injection creates pixel-perfect replicas of ICICI Bank login screens
2. **OTP Interception** — SMS receiver captures and forwards one-time passwords in real-time
3. **Accessibility Abuse** — Monitors screen content, captures keystrokes, and performs automated actions
4. **Data Exfiltration** — Encrypted C2 channel exfiltrates stolen credentials to remote servers

### Obfuscation Analysis
- **Score**: 94/100
- **Techniques**: String encryption, reflection-based API calls, dynamic class loading, native code packing
- **Anti-Analysis**: Root detection, emulator detection, debugger detection, timing-based analysis evasion

### Network Infrastructure
- **C2 Servers**: 227.235.145.118 (China), 37.68.36.64 (Romania)
- **Domains**: icici-verify-kyc.live, secure-icici-auth.click, m-icici-banking.xyz
- **Protocol**: HTTPS with certificate pinning and custom TLS configuration`,

  fraudAssessment: `## Banking Fraud Impact Assessment

### Direct Financial Risk
- **Transaction Fraud**: High probability of unauthorized UPI and NEFT transfers
- **Credit Card Fraud**: Overlay captures full card details including CVV
- **Account Takeover**: Complete credential set (user ID, password, MPIN, OTP) accessible to attacker

### Customer Exposure
- **Estimated Reach**: 270,400+ ICICI Bank customers potentially exposed
- **Distribution**: Third-party app stores, WhatsApp forwards, SMS phishing links
- **Target Demographics**: Mobile banking users aged 25-55

### Regulatory Impact
- **RBI Compliance**: Mandatory incident reporting required under RBI circular on cyber security
- **CERT-In Notification**: Required within 6 hours of confirmed breach
- **Customer Liability**: Zero liability applicable under RBI guidelines for unauthorized transactions

### Recommended Actions
1. Issue customer advisory through all channels (SMS, email, app notification)
2. Block known C2 domains at banking firewall level
3. Enable enhanced transaction monitoring for affected customer segments
4. Coordinate with CERT-In for takedown of malicious infrastructure`,

  attackObjectives: `## Potential Attack Objectives

1. **Primary**: Large-scale credential theft from ICICI Bank mobile banking customers
2. **Secondary**: OTP-based transaction fraud for unauthorized fund transfers
3. **Tertiary**: Harvesting personal data (contacts, SMS history) for social engineering attacks
4. **Strategic**: Building a comprehensive database of Indian banking credentials for sale on dark markets`
};

// ---- Dynamic Analysis Events ----
export interface DynamicEvent {
  timestamp: string;
  category: string;
  action: string;
  details: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
}

export const dynamicAnalysisEvents: DynamicEvent[] = [
  { timestamp: "00:00:01", category: "Installation", action: "APK Installed", details: "Package com.icici.mobile.v2 installed successfully", severity: "INFO" },
  { timestamp: "00:00:03", category: "Permission", action: "Permission Requested", details: "READ_SMS permission requested and granted", severity: "MEDIUM" },
  { timestamp: "00:00:04", category: "Permission", action: "Permission Requested", details: "BIND_ACCESSIBILITY_SERVICE requested", severity: "CRITICAL" },
  { timestamp: "00:00:08", category: "Accessibility", action: "Service Registered", details: "Accessibility service 'ICICIAccessibilityService' registered", severity: "CRITICAL" },
  { timestamp: "00:00:12", category: "Network", action: "DNS Query", details: "Resolved icici-verify-kyc.live → 227.235.145.118", severity: "HIGH" },
  { timestamp: "00:00:14", category: "Network", action: "HTTPS Connection", details: "TLS connection established to 227.235.145.118:443", severity: "HIGH" },
  { timestamp: "00:00:16", category: "Network", action: "C2 Check-in", details: "Device fingerprint and app list sent to C2 server", severity: "CRITICAL" },
  { timestamp: "00:00:22", category: "UI", action: "Overlay Created", details: "WebView overlay mimicking ICICI login screen created", severity: "CRITICAL" },
  { timestamp: "00:00:30", category: "Credential", action: "Input Captured", details: "User ID and password captured from overlay form", severity: "CRITICAL" },
  { timestamp: "00:00:35", category: "SMS", action: "SMS Intercepted", details: "OTP message from ICICI Bank captured: 'Your OTP is ****'", severity: "CRITICAL" },
  { timestamp: "00:00:37", category: "Network", action: "Data Exfiltration", details: "Encrypted credential package sent to C2 server", severity: "CRITICAL" },
  { timestamp: "00:00:42", category: "Clipboard", action: "Clipboard Monitored", details: "Clipboard content monitored for UPI IDs and account numbers", severity: "HIGH" },
  { timestamp: "00:00:50", category: "File", action: "File Created", details: "/data/data/com.icici.mobile.v2/shared_prefs/config.xml created", severity: "MEDIUM" },
  { timestamp: "00:01:05", category: "Network", action: "Heartbeat", details: "Periodic C2 heartbeat to maintain persistence", severity: "MEDIUM" },
  { timestamp: "00:01:30", category: "Accessibility", action: "Screen Read", details: "Accessibility service reading banking app UI elements", severity: "HIGH" },
];

// ---- Attack Chain Steps ----
export interface AttackChainStep {
  id: number;
  title: string;
  description: string;
  techniques: string[];
  evidence: string[];
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
}

export const attackChainSteps: AttackChainStep[] = [
  {
    id: 1, title: "User Installs APK",
    description: "Victim downloads and installs the fake ICICI KYC application from a phishing link distributed via SMS or WhatsApp.",
    techniques: ["Social Engineering", "SMS Phishing", "Brand Impersonation"],
    evidence: ["Package name mimics official app", "APK distributed via non-Play Store channels"],
    severity: "MEDIUM"
  },
  {
    id: 2, title: "Accessibility Permission Requested",
    description: "The app requests BIND_ACCESSIBILITY_SERVICE permission, claiming it's needed for 'enhanced security features' during KYC verification.",
    techniques: ["Permission Abuse", "Social Engineering"],
    evidence: ["BIND_ACCESSIBILITY_SERVICE in manifest", "Deceptive permission rationale dialog"],
    severity: "CRITICAL"
  },
  {
    id: 3, title: "Credentials Harvested",
    description: "Overlay attack deploys a pixel-perfect replica of the ICICI Bank login screen. User enters credentials which are captured and stored.",
    techniques: ["Overlay Attack", "Credential Theft", "WebView Injection"],
    evidence: ["SYSTEM_ALERT_WINDOW permission", "WebView loading fake login page", "Input capture on form submission"],
    severity: "CRITICAL"
  },
  {
    id: 4, title: "OTP Intercepted",
    description: "SMS receiver intercepts incoming OTP messages from ICICI Bank. The OTP is captured before the user sees the notification.",
    techniques: ["SMS Interception", "OTP Theft", "Notification Suppression"],
    evidence: ["READ_SMS and RECEIVE_SMS permissions", "BroadcastReceiver with high priority for SMS_RECEIVED"],
    severity: "CRITICAL"
  },
  {
    id: 5, title: "Data Exfiltrated",
    description: "Stolen credentials, OTPs, and device information are encrypted and transmitted to the C2 server via HTTPS.",
    techniques: ["Data Exfiltration", "Encrypted C2", "Certificate Pinning"],
    evidence: ["HTTPS POST to 227.235.145.118:443", "Custom TLS configuration", "Encrypted payload in request body"],
    severity: "CRITICAL"
  },
  {
    id: 6, title: "Fraudulent Transaction",
    description: "Attacker uses stolen credentials and intercepted OTP to initiate unauthorized transactions from the victim's account.",
    techniques: ["Account Takeover", "Transaction Fraud", "Automated Transfer"],
    evidence: ["Real-time OTP forwarding enables transaction within validity window", "Accessibility service can automate banking app interactions"],
    severity: "CRITICAL"
  }
];

// ---- Static Analysis Data ----
export const staticAnalysisData = {
  dangerousPermissions: [
    { permission: "READ_SMS", risk: "HIGH", description: "Can read all SMS messages including OTPs" },
    { permission: "SEND_SMS", risk: "HIGH", description: "Can send SMS messages without user knowledge" },
    { permission: "BIND_ACCESSIBILITY_SERVICE", risk: "CRITICAL", description: "Can monitor and control all screen interactions" },
    { permission: "SYSTEM_ALERT_WINDOW", risk: "CRITICAL", description: "Can display overlay windows on top of other apps" },
    { permission: "RECEIVE_SMS", risk: "HIGH", description: "Can intercept incoming SMS messages" },
    { permission: "READ_CONTACTS", risk: "MEDIUM", description: "Can access user's contact list" },
    { permission: "READ_PHONE_STATE", risk: "MEDIUM", description: "Can access device identifiers" },
    { permission: "REQUEST_INSTALL_PACKAGES", risk: "HIGH", description: "Can install additional APKs" },
    { permission: "QUERY_ALL_PACKAGES", risk: "MEDIUM", description: "Can enumerate all installed apps" },
    { permission: "CAMERA", risk: "MEDIUM", description: "Can access device camera" },
  ],
  activities: [
    "com.icici.mobile.v2.MainActivity",
    "com.icici.mobile.v2.LoginActivity",
    "com.icici.mobile.v2.KYCVerificationActivity",
    "com.icici.mobile.v2.WebViewActivity",
    "com.icici.mobile.v2.SettingsActivity",
  ],
  services: [
    "com.icici.mobile.v2.ICICIAccessibilityService",
    "com.icici.mobile.v2.SMSReceiverService",
    "com.icici.mobile.v2.C2CommunicationService",
    "com.icici.mobile.v2.DataExfiltrationService",
  ],
  receivers: [
    "com.icici.mobile.v2.BootReceiver",
    "com.icici.mobile.v2.SMSReceiver",
    "com.icici.mobile.v2.NetworkChangeReceiver",
    "com.icici.mobile.v2.PackageReceiver",
  ],
  extractedUrls: [
    "https://icici-verify-kyc.live/api/v1/checkin",
    "https://secure-icici-auth.click/login",
    "https://m-icici-banking.xyz/api/exfil",
    "https://227.235.145.118:443/c2/heartbeat",
    "https://37.68.36.64:8443/data/upload",
  ],
  codeIndicators: [
    { indicator: "AccessibilityService registration", count: 3, risk: "CRITICAL" },
    { indicator: "SMS BroadcastReceiver (high priority)", count: 2, risk: "CRITICAL" },
    { indicator: "WebView.loadUrl with JavaScript enabled", count: 5, risk: "HIGH" },
    { indicator: "Reflection-based method invocation", count: 12, risk: "HIGH" },
    { indicator: "Dynamic class loading (DexClassLoader)", count: 4, risk: "HIGH" },
    { indicator: "Clipboard access (ClipboardManager)", count: 2, risk: "MEDIUM" },
    { indicator: "Device admin API usage", count: 1, risk: "HIGH" },
    { indicator: "Root detection bypass", count: 3, risk: "MEDIUM" },
  ]
};
