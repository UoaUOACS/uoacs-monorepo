import { UserIcon } from "@heroicons/react/24/outline"
import { LazyImage } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"

interface MemberAvatarProps {
  /**
   * The member's name, for the image's alt text. Leave it out when the name shows beside the
   * avatar, so screen readers do not read it twice
   */
  name?: string
  profilePictureURL?: string
  /**
   * The image's `sizes`, matching the size set in `className`
   */
  sizes: string
  className?: string
}

/**
 * A member's round profile picture, or a person icon when they have none
 */
export const MemberAvatar = ({ name, profilePictureURL, sizes, className }: MemberAvatarProps) => (
  <div className={cn("relative shrink-0 overflow-hidden rounded-full bg-gray-200", className)}>
    {profilePictureURL ? (
      <LazyImage
        alt={name ? `${name}'s profile picture` : ""}
        className="object-cover!"
        containerClassName="h-full w-full"
        fill
        sizes={sizes}
        src={profilePictureURL}
      />
    ) : (
      <UserIcon aria-hidden="true" className="size-full p-[20%] text-gray-400" />
    )}
  </div>
)
