"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/layout/logo";
import { primaryNav, secondaryNav, visibleAdminNav } from "@/components/layout/nav-config";
import { SidebarNavGroup } from "@/components/layout/sidebar-nav";
import { useAuth } from "@/providers/auth-provider";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);
  const { user } = useAuth();
  const adminNavItems = visibleAdminNav(user?.role);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-68 bg-sidebar p-0">
        <SheetHeader className="h-14 justify-center border-b border-line px-4">
          <SheetTitle asChild>
            <Logo href="/dashboard" />
          </SheetTitle>
        </SheetHeader>
        <div className="space-y-6 overflow-y-auto px-3 py-4">
          <SidebarNavGroup items={primaryNav} onNavigate={() => setOpen(false)} />
          <SidebarNavGroup
            items={secondaryNav}
            label="Account"
            onNavigate={() => setOpen(false)}
          />
          {adminNavItems.length > 0 && (
            <SidebarNavGroup
              items={adminNavItems}
              label="Admin"
              onNavigate={() => setOpen(false)}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
