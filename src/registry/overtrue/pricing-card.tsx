import type { ReactNode } from "react";
import { IconCheck as Check } from "@tabler/icons-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
export function PricingCard({
  name,
  price,
  description,
  features,
  action,
  highlighted = false,
}: {
  name: string;
  price: string;
  description: string;
  features: string[];
  action: ReactNode;
  highlighted?: boolean;
}) {
  return (
    <Card
      className={cn(
        "relative gap-0 py-0 rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]",
        highlighted &&
          "border-primary/60 ring-[3px] ring-primary/10 dark:border-primary/50",
      )}
    >
      <CardHeader className="block px-6 pt-6 pb-0">
        <CardTitle className="m-0 text-[15px] leading-6 font-medium tracking-[-0.01em]">
          {name}
        </CardTitle>
        <p className="m-0 mt-0.5 text-[13px] leading-5 text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="px-6 pt-5 pb-6">
        <p className="m-0 mb-6 text-4xl font-medium tracking-[-0.035em] text-card-foreground tabular-nums">
          {price}
          <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">
            / month
          </span>
        </p>
        <ul className="m-0 mb-6 list-none space-y-2.5 border-t p-0 pt-5">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-center gap-2.5 text-[13px] leading-5"
            >
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-success/10 text-success">
                <Check className="size-3" stroke={2.25} aria-hidden="true" />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        {action}
      </CardContent>
    </Card>
  );
}
