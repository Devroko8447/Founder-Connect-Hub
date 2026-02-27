import { ShieldCheck, Lock } from "lucide-react";
import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface IdeaBadgeProps {
  authorName: string;
  createdAt: string | Date;
  isOriginalCreator: boolean;
}

export function IdeaBadge({ authorName, createdAt, isOriginalCreator }: IdeaBadgeProps) {
  if (!isOriginalCreator) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold shadow-sm cursor-help">
            <Lock className="w-3 h-3" />
            <span>Protected Idea</span>
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs p-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <ShieldCheck className="w-4 h-4" />
              Original Creator Status
            </div>
            <p className="text-xs text-muted-foreground">
              This post is immutably stamped to protect the original idea. The creator name cannot be edited.
            </p>
            <div className="text-xs bg-muted p-2 rounded-md font-mono mt-1">
              <div className="text-foreground">Creator: {authorName}</div>
              <div className="text-muted-foreground">Timestamp: {format(new Date(createdAt), 'PPpp')}</div>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
