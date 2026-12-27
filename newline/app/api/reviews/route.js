export async function GET() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return new Response(null, { status: 204 });
  try {
    const response = await fetch(
      "https://places.googleapis.com/v1/places/" + encodeURIComponent(id),
      {
        headers: {
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask":
            "rating,userRatingCount,googleMapsLinks,reviews,attributions",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (response.ok)
      return Response.json(await response.json(), {
        headers: { "Cache-Control": "no-store" },
      });
  } catch {}
  return new Response(null, { status: 503 });
}
