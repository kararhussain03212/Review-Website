import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StatCardSkeleton() {
  return (
    <Card className="gap-3">
      <CardHeader className="flex-row items-center justify-between">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="h-5 w-10 rounded-full" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-7 w-16" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  );
}
