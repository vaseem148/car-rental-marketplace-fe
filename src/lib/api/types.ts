// Friendly names for the generated OpenAPI types (src/lib/api/schema.ts, `pnpm gen:api`).
import type { components } from './schema';

type Schemas = components['schemas'];

export type Role = 'customer' | 'vendor' | 'admin';
export type Category = Schemas['CarCreateIn']['category'];
export type BookingStatus =
  'pending' | 'confirmed' | 'picked_up' | 'returned' | 'settled' | 'cancelled' | 'expired';

export type AuthSession = Schemas['AuthOut'];
export type User = Schemas['UserOut'];
export type Location = Schemas['LocationOut'];
export type Meta = Schemas['MetaOut'];
export type Extra = Schemas['ExtraOut'];
export type CarSummary = Schemas['CarSummary'];
export type CarDetail = Schemas['CarDetail'];
export type SearchResult = Schemas['SearchOut'];
export type Availability = Schemas['AvailabilityOut'];
export type DayRate = Schemas['DayRateOut'];
export type Quote = Schemas['QuoteOut'];
export type QuoteLine = Schemas['QuoteLineOut'];
export type RentalRequest = Schemas['RentalRequest'];
export type ExtraSelection = Schemas['ExtraIn'];
export type BookingCreate = Schemas['BookingCreateIn'];
export type BookingListItem = Schemas['BookingListItem'];
export type BookingDetail = Schemas['BookingDetail'];
export type BookingEvent = Schemas['EventOut'];
export type Deposit = Schemas['DepositOut'];
export type Charge = Schemas['ChargeOut'];
export type Review = Schemas['ReviewOut'];
export type LicenceSummary = Schemas['LicenceSummaryOut'];
export type LicenceIn = Schemas['LicenceIn'];
export type LicenceFields = Schemas['LicenceFields'];
export type Eligibility = Schemas['EligibilityOut'];
export type EligibilityStatus = Eligibility['status'];
export type ScanResult = Schemas['ScanOut'];
export type AIStatus = Schemas['AIStatusOut'];
export type CountryRule = Schemas['CountryRuleOut'];
export type Upload = Schemas['UploadOut'];
export type VendorDashboard = Schemas['DashboardOut'];
export type Analytics = Schemas['AnalyticsOut'];
export type Earnings = Schemas['EarningsOut'];
export type Suggestion = Schemas['SuggestionOut'];
export type Forecast = Schemas['ForecastOut'];
export type Timeline = Schemas['TimelineOut'];
export type TimelineCar = Schemas['TimelineCar'];
export type TimelineBlock = Schemas['TimelineBlock'];
export type VendorCar = Schemas['VendorCarOut'];
export type DamageReport = Schemas['DamageReportOut'];
export type DamageFinding = Schemas['DamageFindingOut'];
export type PickupIn = Schemas['PickupIn'];
export type ReturnIn = Schemas['ReturnIn'];
export type ChargeIn = Schemas['ChargeIn'];
export type AdminStats = Schemas['AdminStats'];
export type AdminVendor = Schemas['AdminVendorOut'];
export type AdminCar = Schemas['AdminCarOut'];
export type TrialBalance = Schemas['TrialBalanceOut'];
export type Job = Schemas['JobOut'];
export type MarketEvent = Schemas['MarketEventOut'];
export type PlatformSettings = Schemas['SettingsOut'];

/** Every API error has this shape: `{"error": {"code", "message", "details"}}`. */
export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
