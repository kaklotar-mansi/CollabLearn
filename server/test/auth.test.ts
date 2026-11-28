import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';

describe('Auth Validation & Cryptography', () => {
  it('validates correct registration payloads', () => {
    const validStudent = {
      name: 'Aditi Patel',
      email: 'aditi.patel@example.com',
      password: 'SecurePassword123!',
      role: 'student',
    };

    const parseResult = registerSchema.safeParse(validStudent);
    expect(parseResult.success).toBe(true);
  });

  it('rejects registration with invalid email format', () => {
    const invalidEmail = {
      name: 'Aditi Patel',
      email: 'not-an-email',
      password: 'SecurePassword123!',
      role: 'student',
    };

    const parseResult = registerSchema.safeParse(invalidEmail);
    expect(parseResult.success).toBe(false);
  });

  it('rejects passwords shorter than 6 characters', () => {
    const shortPassword = {
      name: 'Aditi Patel',
      email: 'aditi.patel@example.com',
      password: '123',
      role: 'student',
    };

    const parseResult = registerSchema.safeParse(shortPassword);
    expect(parseResult.success).toBe(false);
  });

  it('validates login payloads', () => {
    const validLogin = {
      email: 'aditi.patel@example.com',
      password: 'SecurePassword123!',
    };

    const parseResult = loginSchema.safeParse(validLogin);
    expect(parseResult.success).toBe(true);
  });

  it('hashes passwords and verifies matching hash via bcrypt', async () => {
    const rawPassword = 'SuperSecretUniversityPassword!';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    expect(hash).not.toBe(rawPassword);
    const isMatch = await bcrypt.compare(rawPassword, hash);
    expect(isMatch).toBe(true);

    const isWrongMatch = await bcrypt.compare('WrongPassword', hash);
    expect(isWrongMatch).toBe(false);
  });
});
