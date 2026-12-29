import { describe, expect, it } from 'vitest';
import {
  calculateCrc16,
  formatCurrencyBRL,
  generateGiftTxid,
  generatePixPayload,
  normalizeEmvText,
  normalizeTxid,
} from './pix';

describe('Pix EMVCo (BR Code) Engine', () => {
  it('gera payload válido com valor fixo, chave Pix, txid e CRC16 correto', () => {
    const payload = generatePixPayload({
      pixKey: 'thaisa.vinicius@email.com',
      beneficiaryName: 'Thaisa & Vinícius',
      city: 'São Paulo',
      amountCents: 15000,
      txid: 'TVGIFT001',
    });

    // Inicia com Payload Format Indicator 000201 e GUI do BCB
    expect(payload.startsWith('000201')).toBe(true);
    expect(payload).toContain('0014br.gov.bcb.pix');
    expect(payload).toContain('0125thaisa.vinicius@email.com');
    // Moeda BRL (986) e valor fixo 150.00 (campo 54, tamanho 06)
    expect(payload).toContain('5303986');
    expect(payload).toContain('5406150.00');
    // Nome e cidade sem acentos / caracteres inválidos (e espaços múltiplos colapsados)
    expect(payload).toContain('5802BR');
    expect(payload).toContain('5915Thaisa Vinicius');
    expect(payload).toContain('6009Sao Paulo');
    // TXID no campo 62 -> subcampo 05
    expect(payload).toContain('62130509TVGIFT001');

    // Valida CRC16 no final do payload
    const bodyWithoutCrc = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(bodyWithoutCrc.endsWith('6304')).toBe(true);
    expect(crc).toBe(calculateCrc16(bodyWithoutCrc));
  });

  it('omite campo 54 quando amountCents não é informado (valor livre)', () => {
    const payload = generatePixPayload({
      pixKey: '+5511999999999',
      beneficiaryName: 'Thaisa e Vinicius',
      city: 'Curitiba',
    });

    expect(payload).not.toContain('530398654');
    expect(payload).toContain('62070503***');
  });

  it('normaliza acentos e respeita limites máximos EMVCo', () => {
    expect(normalizeEmvText('José Antônio da Conceição Neto', 25)).toBe('Jose Antonio da Conceicao');
    expect(normalizeEmvText('São José dos Campos', 15)).toBe('Sao Jose dos Ca');
    expect(normalizeTxid('tv-gift_#2026!')).toBe('TVGIFT2026');
  });

  it('gera TXID alfanumérico válido dentro do limite de 25 caracteres', () => {
    const txid = generateGiftTxid('TV');
    expect(txid).toMatch(/^TV[A-Z0-9]+$/);
    expect(txid.length).toBeLessThanOrEqual(25);
    expect(txid.length).toBeGreaterThanOrEqual(8);
  });

  it('lança erro quando chave Pix está vazia ou valor é inválido', () => {
    expect(() =>
      generatePixPayload({
        pixKey: '   ',
        beneficiaryName: 'Thaisa',
        city: 'SP',
      }),
    ).toThrow();

    expect(() =>
      generatePixPayload({
        pixKey: 'chave@pix.com',
        beneficiaryName: 'Thaisa',
        city: 'SP',
        amountCents: 0,
      }),
    ).toThrow();
  });

  it('formata valores em reais corretamente', () => {
    expect(formatCurrencyBRL(15000)).toContain('150,00');
  });
});
