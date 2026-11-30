import { PillButton } from "@/components/landing/PillButton";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="font-display text-8xl text-brand-lime">404</div>
      <h1 className="mt-2 font-display text-4xl uppercase text-brand-offwhite">
        Yeh Page Nahi Mila
      </h1>
      <p className="mt-2 text-sm font-medium text-brand-offwhite/85">
        Lagta hai galat link khul gaya. Apna haq dhoondhne ke liye wapas
        jaayein.
      </p>
      <div className="mt-6">
        <PillButton href="/" variant="lime">
          Back to Home
        </PillButton>
      </div>
    </main>
  );
}
