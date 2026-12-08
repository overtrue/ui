import type { ComponentProps, ReactNode } from "react";
import { SectionCard } from "./section-card";
import { AvatarStack, type TeamMember } from "./avatar-stack";
import { DetailList } from "./detail-list";

export interface MemberCardProps {
  member: TeamMember;
  description?: string;
  badge?: ReactNode;
  details?: ComponentProps<typeof DetailList>["items"];
  action?: ReactNode;
  className?: string;
}
export function MemberCard({
  member,
  description,
  badge,
  details = [],
  action,
  className,
}: MemberCardProps) {
  return (
    <SectionCard
      data-slot="member-card"
      className={className}
      contentClassName="flex flex-1 flex-col"
    >
      <div className="flex items-center justify-between gap-3">
        <AvatarStack members={[member]} />
        {badge}
      </div>
      <h3 className="m-0 mt-4 break-words text-[15px] leading-6 font-medium tracking-[-0.01em] text-foreground">
        {member.name}
      </h3>
      {description && (
        <p className="m-0 mt-0.5 text-[13px] leading-5 text-muted-foreground">
          {description}
        </p>
      )}
      {details.length > 0 && (
        <DetailList className="mb-0 mt-4 text-xs" items={details} />
      )}
      {action && <div className="mt-auto pt-4">{action}</div>}
    </SectionCard>
  );
}
