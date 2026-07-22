"use client";

import Image from "next/image";
import Link from "next/link";
import { FileStack } from "lucide-react";

import { cn } from "@/lib/utils";
import { useTenant } from "@/providers/tenant-provider";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  const tenant = useTenant();

  return (
    <Link
      href={href}
      className={cn(
        "flex min-w-0 items-center gap-2 font-semibold tracking-tight text-foreground",
        className
      )}
    >
      {tenant.logoUrl ? (
        <span className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary">
          <Image
            src={tenant.logoUrl}
            alt={tenant.name}
            fill
            sizes="28px"
            className="object-cover"
            unoptimized
          />
        </span>
      ) : (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <FileStack className="size-4" />
        </span>
      )}
      <span className="truncate">{tenant.name}</span>
    </Link>
  );
}
