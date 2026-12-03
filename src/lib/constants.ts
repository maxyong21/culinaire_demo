export const ORDER_STATUS = {
  PENDING_PAYMENT: { label: "Pending payment", tone: "amber" },
  SUBMITTED: { label: "Submitted · in review", tone: "blue" },
  APPROVED: { label: "Approved", tone: "green" },
  PARTIALLY_APPROVED: { label: "Partially approved", tone: "teal" },
  REJECTED: { label: "Rejected", tone: "red" },
  CANCELLED: { label: "Cancelled", tone: "slate" },
} as const;

export const ENTRY_STATUS = {
  PENDING: { label: "Pending review", tone: "amber" },
  APPROVED: { label: "Approved", tone: "green" },
  REJECTED: { label: "Rejected", tone: "red" },
  WITHDRAWN: { label: "Withdrawn", tone: "slate" },
} as const;

export const PAYMENT_STATUS = {
  PENDING: { label: "Awaiting payment", tone: "amber" },
  SUCCESS: { label: "Paid", tone: "green" },
  FAILED: { label: "Failed", tone: "red" },
  AWAITING_VERIFICATION: { label: "Awaiting verification", tone: "amber" },
  VERIFIED: { label: "Verified", tone: "green" },
} as const;

export const PAYMENT_METHODS = {
  FPX: { label: "FPX Online Banking", short: "FPX" },
  CARD: { label: "Credit / Debit Card", short: "Card" },
  EWALLET: { label: "e-Wallet", short: "e-Wallet" },
  INVOICE: { label: "Pay by Invoice (bank transfer)", short: "Invoice" },
} as const;

export const FPX_BANKS = ["Maybank2u", "CIMB Clicks", "Public Bank", "RHB Now", "Hong Leong Connect", "AmOnline", "Bank Islam", "Bank Rakyat"];
export const EWALLETS = ["Touch 'n Go eWallet", "GrabPay", "Boost", "ShopeePay"];

export const SPONSOR_TIERS = ["TITLE", "PLATINUM", "GOLD", "SILVER", "BRONZE", "MEDIA"] as const;
export const TIER_LABEL: Record<string, string> = {
  TITLE: "Title Sponsor",
  PLATINUM: "Platinum Sponsors",
  GOLD: "Gold Sponsors",
  SILVER: "Silver Sponsors",
  BRONZE: "Bronze Sponsors",
  MEDIA: "Media & Supporting Partners",
};

export const AWARDS = ["GOLD", "SILVER", "BRONZE", "DIPLOMA"] as const;
export const AWARD_LABEL: Record<string, string> = {
  GOLD: "Gold",
  SILVER: "Silver",
  BRONZE: "Bronze",
  DIPLOMA: "Diploma",
};

export const TONE_CLASSES: Record<string, string> = {
  amber: "bg-callout text-gold-deep ring-gold/35",
  blue: "bg-mist text-slate-ink ring-slate-ink/25",
  green: "bg-pandan/10 text-pandan ring-pandan/30",
  teal: "bg-pandan/5 text-pandan ring-pandan/20",
  red: "bg-chilli/[0.07] text-chilli ring-chilli/30",
  slate: "bg-stone/10 text-stone ring-stone/25",
  gold: "bg-gold/10 text-gold-deep ring-gold/35",
};

export const SLOT_HOLD_MINUTES = 30;
