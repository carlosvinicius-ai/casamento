/**
 * Gerador oficial de payload Pix Estático (BR Code / EMVCo QRCPS-MPM)
 * Compatível com Nubank, Inter e qualquer instituição participante do Pix (0% taxa).
 */

export interface PixPayloadInput {
  pixKey: string;
  beneficiaryName: string;
  city: string;
  /** Valor em centavos (ex: 15000 = R$ 150,00). Omitir para valor livre no app do banco. */
  amountCents?: number | null;
  /** Identificador alfanumérico (até 25 chars) exibido no extrato para conciliação. */
  txid?: string;
  /** Descrição curta opcional dentro do campo 26-02 (limitada para caber no tamanho EMV). */
  description?: string;
}

function formatTlv(id: string, value: string): string {
  const length = String(value.length).padStart(2, '0');
  return `${id}${length}${value}`;
}

/**
 * Remove acentos e caracteres inválidos para campos ASCII do EMVCo.
 */
export function normalizeEmvText(input: string, maxLength: number): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 \-.,/]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Normaliza TXID (apenas alfanumérico, máximo 25 chars). Fallback "***" se vazio.
 */
export function normalizeTxid(txid?: string): string {
  if (!txid) return '***';
  const cleaned = txid.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 25);
  return cleaned.length > 0 ? cleaned : '***';
}

/**
 * Gera um TXID curto único para identificar o presente no extrato do Nubank/Inter.
 */
export function generateGiftTxid(prefix = 'TV'): string {
  const cleanPrefix = prefix.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'TV';
  const timestamp = Date.now().toString(36).toUpperCase().slice(-6);
  const randomPart = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `${cleanPrefix}${timestamp}${randomPart}`.slice(0, 25);
}

/**
 * Calcula CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF) exigido pelo padrão BR Code.
 */
export function calculateCrc16(payload: string): string {
  let crc = 0xffff;

  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Gera a string completa do Pix Copia e Cola / conteúdo do QR Code.
 */
export function generatePixPayload(input: PixPayloadInput): string {
  const key = input.pixKey.trim();
  if (!key) {
    throw new Error('Chave Pix obrigatória para gerar o QR Code.');
  }

  const beneficiary = normalizeEmvText(input.beneficiaryName, 25) || 'THAISA E VINICIUS';
  const city = normalizeEmvText(input.city, 15) || 'SAO PAULO';
  const txid = normalizeTxid(input.txid);

  const gui = formatTlv('00', 'br.gov.bcb.pix');
  const keyField = formatTlv('01', key);
  const desc = input.description ? normalizeEmvText(input.description, 40) : '';
  const descField = desc ? formatTlv('02', desc) : '';

  const merchantAccountInfo = formatTlv('26', `${gui}${keyField}${descField}`);

  const fields: string[] = [
    formatTlv('00', '01'), // Payload Format Indicator
    merchantAccountInfo, // Merchant Account Information (Pix)
    formatTlv('52', '0000'), // Merchant Category Code
    formatTlv('53', '986'), // Transaction Currency (BRL)
  ];

  if (typeof input.amountCents === 'number' && Number.isFinite(input.amountCents)) {
    if (input.amountCents < 1) {
      throw new Error('O valor do Pix deve ser maior que zero.');
    }
    const formattedAmount = (input.amountCents / 100).toFixed(2);
    fields.push(formatTlv('54', formattedAmount));
  }

  fields.push(
    formatTlv('58', 'BR'), // Country Code
    formatTlv('59', beneficiary), // Merchant Name
    formatTlv('60', city), // Merchant City
    formatTlv('62', formatTlv('05', txid)), // Additional Data Field (TXID)
  );

  const payloadWithoutCrc = `${fields.join('')}6304`;
  const crc = calculateCrc16(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

export function formatCurrencyBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}
