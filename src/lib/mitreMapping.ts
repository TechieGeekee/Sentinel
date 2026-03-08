import { AttackType } from './attackDetection';

export interface MitreTechnique {
  id: string;
  name: string;
  tactic: string;
  description: string;
  url: string;
}

export const MITRE_MAPPING: Record<AttackType, MitreTechnique> = {
  SQL_INJECTION: {
    id: 'T1190',
    name: 'Exploit Public-Facing Application',
    tactic: 'Initial Access',
    description: 'Adversaries may attempt to exploit a weakness in an Internet-facing host using SQL injection.',
    url: 'https://attack.mitre.org/techniques/T1190/',
  },
  XSS: {
    id: 'T1189',
    name: 'Drive-by Compromise',
    tactic: 'Initial Access',
    description: 'Adversaries may gain access through a user visiting a website with injected malicious scripts.',
    url: 'https://attack.mitre.org/techniques/T1189/',
  },
  COMMAND_INJECTION: {
    id: 'T1059',
    name: 'Command and Scripting Interpreter',
    tactic: 'Execution',
    description: 'Adversaries may abuse command and script interpreters to execute commands.',
    url: 'https://attack.mitre.org/techniques/T1059/',
  },
  DIRECTORY_TRAVERSAL: {
    id: 'T1083',
    name: 'File and Directory Discovery',
    tactic: 'Discovery',
    description: 'Adversaries may enumerate files and directories to find specific information.',
    url: 'https://attack.mitre.org/techniques/T1083/',
  },
  SSRF: {
    id: 'T1090',
    name: 'Proxy / SSRF',
    tactic: 'Command and Control',
    description: 'Adversaries may use SSRF to access internal services or pivot through the server.',
    url: 'https://attack.mitre.org/techniques/T1090/',
  },
  FILE_INCLUSION: {
    id: 'T1505',
    name: 'Server Software Component',
    tactic: 'Persistence',
    description: 'Adversaries may include remote or local files to execute arbitrary code on the server.',
    url: 'https://attack.mitre.org/techniques/T1505/',
  },
  LDAP_INJECTION: {
    id: 'T1087',
    name: 'Account Discovery',
    tactic: 'Discovery',
    description: 'Adversaries may manipulate LDAP queries to discover account information.',
    url: 'https://attack.mitre.org/techniques/T1087/',
  },
  XML_INJECTION: {
    id: 'T1213',
    name: 'Data from Information Repositories',
    tactic: 'Collection',
    description: 'Adversaries may use XML entity injection to access sensitive data.',
    url: 'https://attack.mitre.org/techniques/T1213/',
  },
  CRLF_INJECTION: {
    id: 'T1557',
    name: 'Adversary-in-the-Middle',
    tactic: 'Credential Access',
    description: 'Adversaries may use CRLF injection to manipulate HTTP responses and headers.',
    url: 'https://attack.mitre.org/techniques/T1557/',
  },
  OPEN_REDIRECT: {
    id: 'T1566',
    name: 'Phishing',
    tactic: 'Initial Access',
    description: 'Adversaries may use open redirects to redirect users to malicious sites for credential harvesting.',
    url: 'https://attack.mitre.org/techniques/T1566/',
  },
};

export const MITRE_TACTICS = [
  'Initial Access',
  'Execution',
  'Persistence',
  'Privilege Escalation',
  'Defense Evasion',
  'Credential Access',
  'Discovery',
  'Lateral Movement',
  'Collection',
  'Command and Control',
  'Exfiltration',
  'Impact',
];
