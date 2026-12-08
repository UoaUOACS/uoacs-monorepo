import type { MemberSummary } from "@/features/member/member.types"

const objectID = (n: number) => `68e380871023ec09c1a4${n.toString(16).padStart(4, "0")}`

const NAMES = [
  "Louise Wang",
  "Aroha Ngata",
  "Sam Patel",
  "Mei Chen",
  "Tom Fifita",
  "Priya Sharma",
  "Liam O'Connor",
  "Hana Kim",
]

export const mockMemberSummaries: MemberSummary[] = NAMES.map((name, i) => ({
  id: objectID(i + 1),
  username: `${name.toLowerCase().replace(/[^a-z]+/g, "-")}-48291057${i}`,
  name,
  // Every other member has no profile picture, to show the fallback icon
  profilePictureURL: i % 2 === 0 ? `https://placehold.co/96x96?text=${name[0]}` : undefined,
}))
