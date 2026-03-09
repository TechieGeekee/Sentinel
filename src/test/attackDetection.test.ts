import { describe, it, expect } from 'vitest';
import { detectAttack } from '../lib/attackDetection';

describe('Attack Detection', () => {
  it('detects XSS script tag as XSS, not SQL injection', () => {
    const result = detectAttack("<script>alert('hacked!')</script>");
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('XSS');
  });

  it('detects SQL injection with UNION SELECT', () => {
    const result = detectAttack("1' UNION SELECT * FROM users--");
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('SQL_INJECTION');
  });

  it('detects SQL injection with OR 1=1', () => {
    const result = detectAttack("admin' OR '1'='1");
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('SQL_INJECTION');
  });

  it('detects XSS with event handler', () => {
    const result = detectAttack('<img src=x onerror=alert(1)>');
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('XSS');
  });

  it('detects XSS with javascript protocol', () => {
    const result = detectAttack('javascript:alert(document.cookie)');
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('XSS');
  });

  it('detects directory traversal', () => {
    const result = detectAttack('../../../../etc/passwd');
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('DIRECTORY_TRAVERSAL');
  });

  it('detects command injection', () => {
    const result = detectAttack('localhost; cat /etc/shadow');
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('COMMAND_INJECTION');
  });

  it('detects SSRF with internal IP', () => {
    const result = detectAttack('http://169.254.169.254/latest/meta-data/');
    expect(result.isAttack).toBe(true);
    expect(result.attackType).toBe('SSRF');
  });

  it('returns no attack for safe input', () => {
    const result = detectAttack('https://example.com/products?id=123');
    expect(result.isAttack).toBe(false);
  });
});
