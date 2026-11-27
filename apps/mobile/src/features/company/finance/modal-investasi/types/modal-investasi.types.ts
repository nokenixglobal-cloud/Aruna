export type ModalInvestasiSourceType = 'OPENING_CAPITAL' | 'CAPITAL_ADDITION' | 'OWNER_INVESTMENT' | 'MEMBER_EQUITY' | 'IURAN_POKOK' | 'IURAN_WAJIB' | 'IURAN_SUKARELA' | 'SHU_DITAHAN' | 'HIBAH' | 'MODAL_PENYERTAAN';
export type EquityItem = { id: string; partyId?: string; partyName?: string; partyType?: string; cashAccountId?: string; cashAccountName?: string; bankName?: string; cashAccountNumber?: string; sourceType: ModalInvestasiSourceType; amountIn: number; transactionDate: string; description?: string };
export type ModalInvestasiOption = { value: string; label: string; description?: string };
export type ModalInvestasiFormValues = { transaction_date: string; source_type: ModalInvestasiSourceType; cash_account_id: string; party_id: string; amount: string; description: string };
