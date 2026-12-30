import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import { checkBotId } from "botid/server";
import { site } from "../../lib/site";
import { interests } from "../../data/interests";

/** Takes the Say hi form and emails it to the Studio. Nothing is saved here. */
export const prerender = false;

const looksLikeEmail = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/;

/** Real notes rarely have links. Spam nearly always does. */
const maxLinks = 2;

/** The public Studio address, plus any in SAY_HI_COPY_TO (comma separated, kept out of this repo). */
function recipients() {
  const copies = (getSecret("SAY_HI_COPY_TO") ?? "").split(",").map((address) => address.trim());
  return [...new Set([site.email, ...copies.filter((address) => looksLikeEmail.test(address))])];
}

/** Vercel's bot check. If the check itself breaks, let the note through. */
async function isBot(request: Request) {
  try {
    const verdict = await checkBotId({
      advancedOptions: { checkLevel: "basic", headers: Object.fromEntries(request.headers) },
    });
    return verdict.isBot;
  } catch (error) {
    console.error("say-hi: bot check failed", error instanceof Error ? error.message : "");
    return false;
  }
}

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

  if (await isBot(request)) {
    console.warn("say-hi: blocked by the bot check");
    return fail(403, `We couldn’t tell if you’re a person. Please write to ${site.email} instead.`);
  }

  const name = text("name", 80).replace(/\s+/g, " ");
  const email = text("email", 200);
  const interest = interests.find((option) => option === text("interest", 80));
  const message = text("message", 2000);

  if (!name) return fail(400, "Please add your name.");
  if (!looksLikeEmail.test(email)) return fail(400, "Please check your email address.");

  const links = `${name} ${message}`.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > maxLinks) return fail(400, "That’s a lot of links. Please take some out and try again.");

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
        to: recipients(),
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
