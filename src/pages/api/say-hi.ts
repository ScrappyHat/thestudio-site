import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { site } from "../../lib/site";
import { interests } from "../../data/interests";

/** Takes the Say hi form and emails it to the Studio. Nothing is saved here. */
export const prerender = false;

const looksLikeEmail = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/;

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json") ?? false;
  const done = () => (wantsJson ? Response.json({ ok: true }) : redirect("/thanks", 303));
  const fail = (status: number, message: string) =>
    wantsJson
      ? Response.json({ ok: false, message }, { status })
      : new Response(message, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "That didn’t come through. Please try again.");
  }

  const text = (key: string, max: number) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  };

  // A field people can't see. Only bots fill it in, so let them think it worked.
  if (text("website", 200)) return done();

  const name = text("name", 80).replace(/\s+/g, " ");
  const email = text("email", 200);
  const interest = interests.find((option) => option === text("interest", 80));
  const message = text("message", 2000);

  if (!name) return fail(400, "Please add your name.");
  if (!looksLikeEmail.test(email)) return fail(400, "Please check your email address.");

  const sorry = `Sorry, that didn’t send. Please try again, or write to ${site.email}.`;
  const key = getSecret("RESEND_API_KEY");
  if (!key) {
    console.error("say-hi: RESEND_API_KEY is not set");
    return fail(500, sorry);
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: "The Studio website <hello@thestudiowalnuthills.com>",
        to: [site.email],
        reply_to: [email],
        subject: `${name} said hi`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Interested in: ${interest ?? "Didn’t say"}`,
          "",
          message || "No message.",
          "",
          "Reply to this email to write back to them.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("say-hi: Resend answered", response.status);
      return fail(502, sorry);
    }
  } catch (error) {
    console.error("say-hi: could not reach Resend", error instanceof Error ? error.name : "");
    return fail(502, sorry);
  }

  return done();
};
