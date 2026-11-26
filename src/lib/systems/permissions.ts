import type { Campaign, CampaignMember } from "@/lib/v5/types";

/**
 * Canonical Storyteller check: trusts either the member's explicit 'storyteller'
 * role or the campaign document's immutable storytellerId creator field so that
 * a Storyteller is never locked out if membership metadata lags behind.
 */
export function isCampaignStoryteller(
  campaign: Pick<Campaign, "storytellerId"> | null | undefined,
  member: Pick<CampaignMember, "role"> | null | undefined,
  uid?: string | null
): boolean {
  if (member?.role === "storyteller") return true;
  if (uid && campaign?.storytellerId === uid) return true;
  return false;
}
