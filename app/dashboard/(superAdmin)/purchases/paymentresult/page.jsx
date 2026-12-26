import PaymentResult from "@/API/ui/(pages)/finance/PaymentResult";
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense 
      fallback={
        <div className="flex h-[80vh] w-full items-center justify-center">
          <p className="text-sm font-medium text-brand-muted">Loading payment result...</p>
        </div>
      }
    >
      <PaymentResult />
    </Suspense>
  );
}