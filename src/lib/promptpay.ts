import QRCode from 'qrcode';

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function formatTlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

export function buildPromptPayPayload(promptPayId: string, amount: number): string {
  const cleanId = promptPayId.replace(/[^0-9]/g, '');
  let targetValue = '';

  if (cleanId.length >= 13) {
    // National ID / Tax ID (13 digits)
    targetValue = formatTlv('02', cleanId);
  } else {
    // Thai mobile number (e.g., 0812345678 -> 0066812345678)
    const formattedPhone = cleanId.startsWith('0')
      ? `0066${cleanId.slice(1)}`
      : cleanId.startsWith('66')
      ? `00${cleanId}`
      : `0066${cleanId}`;
    targetValue = formatTlv('01', formattedPhone);
  }

  const merchantInfo = formatTlv('00', 'A000000677010111') + targetValue;
  const amountFormatted = Math.max(0, amount).toFixed(2);

  const body =
    formatTlv('00', '01') +
    formatTlv('01', '12') +
    formatTlv('29', merchantInfo) +
    formatTlv('53', '764') +
    formatTlv('54', amountFormatted) +
    formatTlv('58', 'TH') +
    '6304';

  return body + crc16Ccitt(body);
}

export async function generatePromptPayQrDataUrl(
  promptPayId: string,
  amount: number
): Promise<string> {
  const payload = buildPromptPayPayload(promptPayId, amount);
  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#171614',
      light: '#FFFFFF',
    },
  });
}
