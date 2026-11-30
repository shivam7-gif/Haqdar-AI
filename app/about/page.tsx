import { Mic, Quote, Sparkles, Users } from "lucide-react";

const DICTATED_PROMPTS = [
  "Build a voice-first unclaimed money and perks radar for Indian users called HaqDaar in Next.js 14.",
  "Make the matching 100% deterministic in TypeScript so rupees never hallucinate, and mark unknown fields as Check karein.",
  "Add a Claim karo flow that parses Hindi words like do, dusra, and generates a WhatsApp checklist and HR email.",
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-12 px-4 py-8 sm:py-10">
      <section className="text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-lime px-3.5 py-1 text-xs font-extrabold text-brand-navy shadow-[3px_3px_0_#1A1550]">
          <Sparkles className="h-3.5 w-3.5" />
          Hackathon Story
        </div>
        <h1 className="mt-4 font-display text-4xl sm:text-6xl uppercase tracking-tight text-brand-offwhite">
          WHY WE BUILT <span className="text-brand-lime">HAQDAAR</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base font-medium text-brand-offwhite/90 leading-relaxed">
          India mein har saal hazaaron crore ke sarkari benefits, scholarships,
          EPFO insurance covers aur corporate/bank card perks sirf isliye
          unclaimed reh jaate hain kyunki unhe dhoondhna complex hai. HaqDaar
          aapko 20-second ki Hinglish baat-cheet se aapka haq dikhata hai.
        </p>
      </section>

      {/* Built with Wispr Flow */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-6 sm:p-8 text-brand-navy shadow-[6px_6px_0_#1A1550] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-indigo">
              <Mic className="h-4 w-4" />
              Voice-First Engineering
            </div>
            <h2 className="mt-1 font-display text-3xl uppercase text-brand-navy">
              Built entirely by voice with Wispr Flow
            </h2>
          </div>
          <div className="rounded-2xl border-2 border-brand-navy bg-brand-lime px-4 py-2 text-center shadow-[3px_3px_0_#1A1550]">
            <div className="font-display text-3xl text-brand-navy">~90%</div>
            <div className="text-[11px] font-bold text-brand-navy/80">
              Dictated (placeholder)
            </div>
          </div>
        </div>

        {/* Video Placeholder */}
        <div className="overflow-hidden rounded-2xl border-[3px] border-brand-navy bg-brand-navy">
          <video
            controls
            poster="/opengraph-image"
            className="aspect-video w-full object-cover"
          >
            {/* TODO: Replace with actual Wispr Flow build timelapse recording */}
            <source src="/todo-wispr-timelapse.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="border-t-2 border-white/15 px-4 py-2 text-xs font-semibold text-brand-offwhite">
            TODO: Add <code>public/todo-wispr-timelapse.mp4</code> screen
            recording timelapse.
          </div>
        </div>

        {/* Dictated Prompts Gallery */}
        <div className="grid gap-4 md:grid-cols-3">
          {DICTATED_PROMPTS.map((prompt, i) => (
            <div
              key={i}
              className="rounded-2xl border-2 border-brand-navy bg-brand-offwhite p-4 shadow-[3px_3px_0_#1A1550]"
            >
              <Quote className="h-4 w-4 text-brand-indigo" />
              <p className="mt-2 text-xs font-bold text-brand-navy leading-relaxed">
                “{prompt}”
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-3xl uppercase text-brand-offwhite">
          <Users className="h-6 w-6 text-brand-lime" />
          Team
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              name: "Builder 1 (Placeholder)",
              role: "Product & Voice UX",
              bg: "bg-brand-pink",
            },
            {
              name: "Builder 2 (Placeholder)",
              role: "Rule Engine & Schemes",
              bg: "bg-brand-cyan",
            },
            {
              name: "Builder 3 (Placeholder)",
              role: "Frontend & Demo",
              bg: "bg-brand-lime",
            },
          ].map((member) => (
            <div
              key={member.name}
              className={`rounded-3xl border-[3px] border-brand-navy p-5 text-brand-navy shadow-[6px_6px_0_#1A1550] ${member.bg}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand-navy bg-white font-display text-xl text-brand-navy">
                {member.name[0]}
              </div>
              <h3 className="mt-3 text-sm font-extrabold">{member.name}</h3>
              <p className="text-xs font-bold opacity-80">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
