import { prisma } from "@/lib/prisma";
import InitiativesMap from "@/components/InitiativesMap";
export default async function InitiativeDetailPage({ params }) {
    const { id } = await params;
    // use findFirst to avoid relying on generated `findUnique` signature before prisma generate
    // look up by publicId (stable public identifier) OR by internal id as a fallback
    const initiativeRaw = await prisma.initiative.findFirst({
        where: { OR: [{ publicId: id }, { id: id }] },
        include: { author: { select: { id: true, email: true, name: true } } },
    });
    const initiative = initiativeRaw;
    if (!initiative)
        return <div className="p-8">Listing not found</div>;
    return (<div className="px-6 sm:px-10 py-10 max-w-6xl mx-auto">
      <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 leading-tight mb-4 break-words">
        {initiative.name}
      </h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div className="mb-4">
            {initiative.description ? (<p className="whitespace-pre-wrap text-lg leading-relaxed text-zinc-800 break-words">
                {initiative.description}
              </p>) : (<p className="text-sm text-zinc-500">(no description provided)</p>)}
          </div>
          <div className="mb-4 text-zinc-700 text-sm">
            Contact:{" "}
            {initiative.author?.email ? (<a className="underline" href={`mailto:${initiative.author.email}`}>
                {initiative.author.email}
              </a>) : ("(no contact)")}
          </div>
        </div>
        <div>
          <InitiativesMap initiatives={[initiative]} center={initiative.latitude && initiative.longitude
            ? { lat: initiative.latitude, lng: initiative.longitude }
            : undefined}/>
        </div>
      </div>
    </div>);
}
