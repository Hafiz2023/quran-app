import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth/authorize';
import { handleApiError, parseJsonBody } from '@/lib/errors';
import {
    deleteFeeVoucher,
    getFeeVoucherById,
    updateFeeVoucher,
} from '@/lib/services/feeVoucherService';
import { validateUpdateFeeVoucherInput } from '@/lib/validators/feeVoucherValidator';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin']);
        const { id } = await params;
        const voucher = await getFeeVoucherById(id);
        return NextResponse.json({ voucher });
    } catch (error) {
        return handleApiError(error, 'Failed to fetch fee voucher.');
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await params;
        const payload = await parseJsonBody<Record<string, unknown>>(request);
        const updates = validateUpdateFeeVoucherInput(payload);
        const voucher = await updateFeeVoucher(id, updates, session.email);
        return NextResponse.json({ success: true, voucher });
    } catch (error) {
        return handleApiError(error, 'Failed to update fee voucher.');
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await requireRole(['admin']);
        const { id } = await params;
        await deleteFeeVoucher(id, session.email);
        return NextResponse.json({ success: true });
    } catch (error) {
        return handleApiError(error, 'Failed to delete fee voucher.');
    }
}
