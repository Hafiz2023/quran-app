import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    buildFeeVoucherPreview,
    issueFeeVoucher,
    listFeeVouchers,
    listVoucherStudentsSummary,
} from '@/lib/services/feeVoucherService';
import { getPlatformSettings } from '@/lib/services/settingsService';
import {
    validateBillingMonth,
    validateCreateFeeVoucherInput,
} from '@/lib/validators/feeVoucherValidator';

export async function GET(request: Request) {
    try {
        await requireRole(['admin']);
        const url = new URL(request.url);
        const studentId = url.searchParams.get('studentId')?.trim();
        const rawMonth = url.searchParams.get('month');
        const billingMonth = validateBillingMonth(rawMonth);

        const settings = await getPlatformSettings();
        const academy = {
            name: settings.platformName,
            supportEmail: settings.supportEmail,
            supportPhone: settings.supportPhone,
        };

        if (studentId) {
            const [preview, vouchers] = await Promise.all([
                buildFeeVoucherPreview(studentId, billingMonth),
                listFeeVouchers(),
            ]);
            return NextResponse.json({ preview, vouchers, academy });
        }

        const [vouchers, students] = await Promise.all([
            listFeeVouchers(),
            listVoucherStudentsSummary(),
        ]);

        return NextResponse.json({
            vouchers,
            students,
            academy,
            defaultMonth: billingMonth,
        });
    } catch (error) {
        return handleApiError(error, 'Failed to load fee vouchers.');
    }
}

export async function POST(request: Request) {
    try {
        const session = await requireRole(['admin']);
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const input = validateCreateFeeVoucherInput(payload);

        const voucher = await issueFeeVoucher(input, {
            email: session.email,
            name: session.name,
        });

        return NextResponse.json({ success: true, voucher }, { status: 201 });
    } catch (error) {
        return handleApiError(error, 'Failed to issue fee voucher.');
    }
}
