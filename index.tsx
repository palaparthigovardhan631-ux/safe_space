
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  GoogleGenAI, 
  Modality, 
  LiveServerMessage, 
  Chat 
} from '@google/genai';
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  PhoneOff, 
  Send, 
  Users, 
  Phone,
  MoreVertical,
  Paperclip,
  Smile,
  Settings,
  Circle,
  Search,
  X,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Fingerprint,
  Key,
  LogOut,
  User,
  MessageSquare,
  Hash,
  AtSign,
  Info
} from 'lucide-react';

/** 
 * SECURITY MODULE (E2EE) 
 * Using Web Crypto API for AES-GCM 256-bit encryption
 */
const CryptoEngine = {
  async deriveKey(passphrase: string, salt: string = 'nexus-v2-salt') {
    const encoder = new TextEncoder();
    const baseKey = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: 'SHA-256'
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  },

  async encrypt(plaintext: string, key: CryptoKey) {
    const encoder = new TextEncoder();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(plaintext)
    );
    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(ciphertext), iv.length);
    return btoa(String.fromCharCode(...combined));
  },

  async decrypt(base64: string, key: CryptoKey) {
    try {
      const combined = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      const iv = combined.slice(0, 12);
      const ciphertext = combined.slice(12);
      const decrypted = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ciphertext
      );
      return new TextDecoder().decode(decrypted);
    } catch (e) {
      return "[Packet Decryption Error]";
    }
  },

  async getFingerprint(key: CryptoKey) {
    const exported = await window.crypto.subtle.exportKey('raw', key