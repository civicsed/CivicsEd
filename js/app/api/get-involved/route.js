import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
export async function GET(req) {
    const url = new URL(req.url);
    const lat = url.searchParams.get("lat");
    const lng = url.searchParams.get("lng");
    const radius = Number(url.searchParams.get("radius") || "50"); // km default
    // include author email for listing
    const initiatives = await prisma.initiative.findMany({ orderBy: { createdAt: "desc" }, include: { author: { select: { id: true, email: true, name: true } } } });
    if (lat && lng) {
        const latNum = Number(lat);
        const lngNum = Number(lng);
        const filtered = initiatives
            .map((it) => ({
            ...it,
            distanceKm: (it.latitude != null && it.longitude != null) ? haversineKm(latNum, lngNum, it.latitude, it.longitude) : null,
        }))
            .filter((it) => (it.distanceKm == null ? false : it.distanceKm <= radius))
            .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
        return NextResponse.json({ initiatives: filtered });
    }
    return NextResponse.json({ initiatives });
}
export async function POST(req) {
    try {
        const body = await req.json();
        const { name, date, location, latitude, longitude, description } = body || {};
        // creation now requires an authenticated user (we'll use their email as contact)
        if (!name || !date || !location) {
            return NextResponse.json({ error: "Missing fields (name, date, location required)" }, { status: 400 });
        }
        const session = (await getServerSession(authOptions));
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Authentication required to create listing" }, { status: 401 });
        }
        // find user
        const user = await prisma.user.findUnique({ where: { email: session.user.email } });
        if (!user)
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        // If no coords provided, attempt to geocode the location string using Nominatim
        let latNum = latitude != null ? Number(latitude) : null;
        let lngNum = longitude != null ? Number(longitude) : null;
        if ((latNum == null || lngNum == null) && location) {
            try {
                const q = encodeURIComponent(String(location));
                const geocodeRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, {
                    headers: { "User-Agent": "civicsed-get-involved/1.0 (+https://example.com)" },
                });
                if (geocodeRes.ok) {
                    const geoj = await geocodeRes.json();
                    if (Array.isArray(geoj) && geoj[0]) {
                        latNum = Number(geoj[0].lat);
                        lngNum = Number(geoj[0].lon);
                    }
                }
            }
            catch (e) {
                // ignore geocoding failures — listing can still be created without coords
                console.error("Geocode error", e);
            }
        }
        // If we have coordinates (either provided or from geocode), reverse-geocode
        // to ensure the location is in the United States and appears to be a
        // street address (has road or house_number). Reject otherwise.
        if (latNum != null && lngNum != null) {
            try {
                const rev = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latNum}&lon=${lngNum}&format=json&addressdetails=1`, { headers: { "User-Agent": "civicsed-get-involved/1.0 (+https://example.com)" } });
                if (rev.ok) {
                    const rj = await rev.json();
                    const addr = rj?.address;
                    const country = (addr?.country_code || "").toLowerCase();
                    if (country !== "us") {
                        return NextResponse.json({ error: "Address must be within the United States" }, { status: 400 });
                    }
                    const hasStreet = !!(addr?.road || addr?.house_number || addr?.pedestrian || addr?.residential || addr?.street);
                    if (!hasStreet) {
                        return NextResponse.json({ error: "Please provide a full street address (include street number and name)" }, { status: 400 });
                    }
                }
            }
            catch (e) {
                console.error("Reverse geocode error", e);
            }
        }
        const created = await prisma.initiative.create({
            data: {
                name: String(name),
                location: String(location),
                date: date ? new Date(String(date)) : undefined,
                latitude: latNum != null ? latNum : null,
                longitude: lngNum != null ? lngNum : null,
                description: description ? String(description) : null,
                authorId: user.id,
            },
            include: { author: { select: { id: true, email: true, name: true } } },
        });
        return NextResponse.json({ initiative: created });
    }
    catch (err) {
        return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 });
    }
}
