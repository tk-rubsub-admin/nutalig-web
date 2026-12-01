import { describe, expect, it } from 'vitest';
import { getPurchaseOrderStartRunWarnings } from './purchaseOrderStartRun';

describe('Purchase order start run warnings', () => {
  const approvedFirst = [{ installmentNo: 1, status: 'APPROVED' as const }];
  const partialFirst = [{ installmentNo: 1, status: 'PARTIALLY_PAID' as const }];

  it.each(['CREATED', 'AWAITING_PAYMENT', 'PAID', 'AWAITING_START_RUN'])(
    '%s requires override when the approved first installment is only partially paid',
    (status) => {
      const warnings = getPurchaseOrderStartRunWarnings(status, approvedFirst, partialFirst);
      expect(warnings).toContain('งวดที่ 1 ชำระเงินไม่ครบตามยอดที่กำหนด (ชำระบางส่วน)');
      if (status === 'AWAITING_START_RUN') {
        expect(warnings).toHaveLength(1);
      } else {
        expect(warnings).toContain('PO ยังไม่ได้อยู่ในสถานะรอเริ่มรันงาน');
      }
    }
  );

  it.each(['CREATED', 'AWAITING_PAYMENT', 'PAID'])(
    '%s requires override even when the first installment is fully paid because status is not ready to start',
    (status) => {
      expect(
        getPurchaseOrderStartRunWarnings(status, approvedFirst, [
          { installmentNo: 1, status: 'PAID' }
        ])
      ).toEqual(['PO ยังไม่ได้อยู่ในสถานะรอเริ่มรันงาน']);
    }
  );

  it('does not require override when the PO is ready to start and the first installment is fully paid', () => {
    expect(
      getPurchaseOrderStartRunWarnings('AWAITING_START_RUN', approvedFirst, [
        { installmentNo: 1, status: 'PAID' }
      ])
    ).toEqual([]);
  });

  it('keeps the existing reason requirement for no approved first installment', () => {
    expect(
      getPurchaseOrderStartRunWarnings(
        'AWAITING_PAYMENT',
        [
          { installmentNo: 1, status: 'PENDING' },
          { installmentNo: 2, status: 'APPROVED' }
        ],
        [{ installmentNo: 1, status: 'UNPAID' }]
      )
    ).toEqual([
      'PO ยังไม่ได้อยู่ในสถานะรอเริ่มรันงาน',
      'ยังไม่มีรายการชำระเงินงวดที่ 1 ที่อนุมัติแล้ว'
    ]);
  });

  it('shows both status and partial payment warnings for CREATED', () => {
    expect(getPurchaseOrderStartRunWarnings('CREATED', approvedFirst, partialFirst)).toHaveLength(
      2
    );
  });

  it('does not require override for a partially paid later installment', () => {
    expect(
      getPurchaseOrderStartRunWarnings('AWAITING_PAYMENT', approvedFirst, [
        { installmentNo: 2, status: 'PARTIALLY_PAID' },
        { installmentNo: 1, status: 'PAID' }
      ])
    ).toEqual(['PO ยังไม่ได้อยู่ในสถานะรอเริ่มรันงาน']);
  });

  it('preserves legacy behavior when there is no payment schedule', () => {
    expect(getPurchaseOrderStartRunWarnings('AWAITING_PAYMENT', approvedFirst, [])).toEqual([
      'PO ยังไม่ได้อยู่ในสถานะรอเริ่มรันงาน'
    ]);
  });
});
