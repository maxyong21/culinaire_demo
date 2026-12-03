// Hardcoded demo data model (mirrors the former Prisma schema; dates are ISO strings).
export type ID = string;
export type Edition = {
  id: ID; year: number; slug: string; name: string; ordinal: number; theme: string | null; status: string;
  startDate: string; endDate: string; venueName: string; venueAddress: string; regOpensAt: string; regClosesAt: string;
  regOverride: string | null; bannerEn: string | null; bannerMs: string | null; summaryEn: string; summaryMs: string;
  heroImage: string; ticketPriceGeneral: number; ticketPriceStudent: number; clonedFromId: string | null; createdAt: string;
};
export type Category = { id: ID; editionId: ID; slug: string; code: string; nameEn: string; nameMs: string; descriptionEn: string; descriptionMs: string; image: string; sortOrder: number };
export type CompetitionClass = {
  id: ID; editionId: ID; categoryId: ID; code: string; nameEn: string; nameMs: string; descriptionEn: string; descriptionMs: string;
  entryType: string; minTeamSize: number; maxTeamSize: number; feeMember: number; feeNonMember: number; slotLimit: number;
  maxEntriesPerOrg: number | null; durationMins: number; isOpen: boolean; sortOrder: number;
};
export type Organization = { id: ID; name: string; type: string; isMember: boolean; city: string; state: string; contactEmail: string; phone: string; address: string | null; createdAt: string };
export type User = { id: ID; email: string; password: string; name: string; role: "ADMIN" | "PARTICIPANT"; organizationId: string | null; createdAt: string };
export type Participant = { id: ID; organizationId: ID; fullName: string; icOrPassport: string; position: string; email: string | null; phone: string | null; nationality: string; createdAt: string };
export type Order = {
  id: ID; orderNo: string; editionId: ID; userId: ID; organizationId: ID; status: string; paymentMethod: string; total: number;
  billingName: string; billingEmail: string; billingPhone: string; billingAddress: string; adminNotes: string | null;
  submittedAt: string | null; reviewedAt: string | null; createdAt: string;
};
export type Entry = { id: ID; orderId: ID; classId: ID; entryNo: string | null; status: string; fee: number; qrToken: string; rejectionReason: string | null; createdAt: string };
export type EntryMember = { entryId: ID; participantId: ID; isCaptain: boolean };
export type Payment = { id: ID; orderId: ID; method: string; status: string; amount: number; gatewayRef: string | null; channel: string | null; proofUrl: string | null; failureReason: string | null; paidAt: string | null; createdAt: string };
export type Judge = { id: ID; name: string; title: string; country: string; bioEn: string; bioMs: string; credentials: string };
export type EditionJudge = { editionId: ID; judgeId: ID; role: string; sortOrder: number };
export type CommitteeMember = { id: ID; editionId: ID; name: string; position: string; organisation: string; sortOrder: number };
export type ScheduleItem = { id: ID; editionId: ID; day: string; startTime: string; endTime: string; titleEn: string; titleMs: string; location: string; type: string; categoryId: string | null };
export type Sponsor = { id: ID; name: string; website: string; color: string; initials: string };
export type EditionSponsor = { editionId: ID; sponsorId: ID; tier: string; sortOrder: number };
export type NewsPost = { id: ID; editionId: string | null; slug: string; titleEn: string; titleMs: string; excerptEn: string; excerptMs: string; bodyEn: string; bodyMs: string; cover: string; coverAlt: string; publishedAt: string | null; isPinned: boolean };
export type GalleryAlbum = { id: ID; editionId: ID; title: string };
export type GalleryImage = { id: ID; albumId: ID; url: string; alt: string; sortOrder: number };
export type Result = { id: ID; editionId: ID; classId: ID; award: string; isBestInClass: boolean; score: number | null; winnerName: string; organizationName: string; published: boolean };
export type TicketOrder = { id: ID; orderNo: string; editionId: ID; buyerName: string; buyerEmail: string; institution: string | null; status: string; method: string; total: number; createdAt: string };
export type Ticket = { id: ID; ticketOrderId: ID; type: string; qrToken: string; checkedInAt: string | null };
export type EmailLog = { id: ID; to: string; subject: string; html: string; template: string; createdAt: string };
export type AuditLog = { id: ID; actor: string; entity: string; entityId: string; action: string; detail: string | null; createdAt: string };
export type CartItem = { classId: ID; quantity: number };
export type Cart = { userId: ID; editionId: ID; items: CartItem[] };

export type DB = {
  editions: Edition[]; categories: Category[]; classes: CompetitionClass[]; organizations: Organization[]; users: User[];
  participants: Participant[]; orders: Order[]; entries: Entry[]; entryMembers: EntryMember[]; payments: Payment[];
  judges: Judge[]; editionJudges: EditionJudge[]; committee: CommitteeMember[]; schedule: ScheduleItem[]; sponsors: Sponsor[];
  editionSponsors: EditionSponsor[]; news: NewsPost[]; albums: GalleryAlbum[]; images: GalleryImage[]; results: Result[];
  ticketOrders: TicketOrder[]; tickets: Ticket[]; emailLog: EmailLog[]; auditLog: AuditLog[]; carts: Cart[];
};

export type SessionUser = { uid: string; email: string; name: string; role: "ADMIN" | "PARTICIPANT"; orgId: string | null };
export type DemoState = { db: DB; session: SessionUser | null; locale: "en" | "ms"; adminEditionId: string | null };
