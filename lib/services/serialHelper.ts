export function generateNextSerial(
    items: Array<{ serialNumber?: string }>,
    prefix: 'ST' | 'TU' | 'BK' | 'LD' | 'RCP' | 'PAY' | 'VCH'
): string {
    const tag = `${prefix}-`;
    const maxSerial = items.reduce((max, item) => {
        if (item.serialNumber && item.serialNumber.startsWith(tag)) {
            const parsed = Number.parseInt(item.serialNumber.slice(tag.length), 10);
            return !Number.isNaN(parsed) && parsed > max ? parsed : max;
        }
        return max;
    }, 0);

    return `${tag}${String(maxSerial + 1).padStart(4, '0')}`;
}
