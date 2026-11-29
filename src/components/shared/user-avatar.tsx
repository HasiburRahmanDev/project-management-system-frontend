import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, getInitials } from "@/lib/utils";

export function UserAvatar({
  user,
  className,
}: {
  user?: { name?: string | null; imageUrl?: string | null } | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-8", className)}>
      {user?.imageUrl ? <AvatarImage src={user.imageUrl} alt="" /> : null}
      <AvatarFallback className="text-xs font-medium">
        {getInitials(user?.name)}
      </AvatarFallback>
    </Avatar>
  );
}
