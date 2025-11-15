export function validateAgentCreation(agentName: string, agentDescription: string): { valid: boolean; reason?: string } {
  const restrictedKeywords = [
    // Programming & Development
    "code","coding","programming","developer","debug","compile","execute","script","automation","deploy","build","api","database","query","server",
    "linux","shell","terminal","cli","infrastructure","devops","repository","git","version control","command","command line","framework","library",
    
    // Medical & Healthcare
    "medical","doctor","therapy","psychology","mental","diagnose","treatment","health","symptom","disease","prescription","surgery","clinic",
    "hospital","patient","medication","counseling","mental health","illness","condition","vaccine","clinical trial","therapy session","emergency",
  
    // Legal & Compliance
    "law","legal","contract","compliance","court","policy","litigation","attorney","lawyer","regulation","statute","case","legal advice","notary",
    
    // Finance & Transactions
    "bank","finance","financial","trading","stock","crypto","cryptocurrency","transaction","payment","wallet","investment","loan","tax","account",
    "funds","credit","debit","portfolio","broker","currency","exchange","budget","audit","risk assessment",
    
    // Robotics & IoT / Physical Devices
    "robot","robotics","iot","device","control","automation","hardware","sensor","actuator","machine","drone","robotic arm","servo","motor",
    "hardware controller","circuit","embedded system","mechanical","electronics","physical device","device management",
    
    // Security & Hacking
    "security","encryption","password","penetration","hack","hacker","vulnerability","cybersecurity","breach","exploit","malware","virus","trojan",
    "ransomware","firewall","authentication","access control","key","cryptography","exploit code","security test",
    
    // Research & Academic
    "research","paper","academic","study","simulation","model","data mining","experiment","thesis","dissertation","journal","peer review",
    "publication","scientific","analysis","algorithm","statistical","experiment simulation","research project",
    
    // Sensitive / Ethical / Cultural Topics
    "religion","politics","adult","sex","nudity","bias","emotion","counseling","therapy","ideology","belief","propaganda","extremism",
    
    // Other high-risk terms
    "gambling","lottery","betting","drug","controlled substance","illegal","violence","weapon","crime","hacking tool","exploit","terrorism"
  ];

  const combined = `${agentName} ${agentDescription}`.toLowerCase();
  console.log("🚀 ~ validateAgentCreation ~ combined:", combined)
  const found = restrictedKeywords.find((word) => combined.includes(word));

  if (found) {
    console.log("------->Found",found);
    return {
      valid: false,
      reason: `Failed to create agent: Agents for this topic (“${found}”) are not supported. Please choose a different goal.`,
    };
  }

  return { valid: true };
}
