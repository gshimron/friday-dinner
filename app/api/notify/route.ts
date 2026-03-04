import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { family_member, dishes, note } = await request.json();

  const { error } = await resend.emails.send({
    from: "ארוחת שישי <onboarding@resend.dev>",
    to: "evabarel@gmail.com",
    subject: `🍽️ ${family_member} שלח/ה בקשה לארוחת שישי`,
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <h2 style="color: #FF7043;">בקשה חדשה לארוחת שישי! 🍽️</h2>
        <p><strong>${family_member}</strong> שלח/ה את הבקשות הבאות:</p>
        <ul>
          ${dishes.map((d: string) => `<li>${d}</li>`).join("")}
        </ul>
        ${note ? `<p><strong>הערה:</strong> ${note}</p>` : ""}
        <hr />
        <p style="color: #888; font-size: 12px;">ארוחת שישי של המשפחה</p>
      </div>
    `,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
