"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  FilePlus2,
  FileSearch2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Mails,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useTenant } from "@/providers/tenant-provider";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange: setOpen }: CommandPaletteProps) {
  const router = useRouter();
  const tenant = useTenant();

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command palette"
      description={`Search and navigate ${tenant.name}`}
    >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Create">
          <CommandItem onSelect={() => go("/resumes/new")}>
            <FilePlus2 />
            New resume
          </CommandItem>
          <CommandItem onSelect={() => go("/cover-letters/new")}>
            <FilePlus2 />
            New cover letter
          </CommandItem>
          <CommandItem onSelect={() => go("/sops/new")}>
            <FilePlus2 />
            New statement of purpose
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => go("/dashboard")}>
            <LayoutDashboard />
            Dashboard
          </CommandItem>
          <CommandItem onSelect={() => go("/resumes")}>
            <FileText />
            Resumes
          </CommandItem>
          <CommandItem onSelect={() => go("/cover-letters")}>
            <Mails />
            Cover letters
          </CommandItem>
          <CommandItem onSelect={() => go("/sops")}>
            <GraduationCap />
            SOPs
          </CommandItem>
          <CommandItem onSelect={() => go("/ats-review")}>
            <FileSearch2 />
            ATS review
          </CommandItem>
          <CommandItem onSelect={() => go("/profile")}>
            <UserRound />
            Profile
          </CommandItem>
          <CommandItem onSelect={() => go("/subscription")}>
            <Sparkles />
            Subscription
          </CommandItem>
          <CommandItem onSelect={() => go("/settings")}>
            <Settings />
            Settings
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
