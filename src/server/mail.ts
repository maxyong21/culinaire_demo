import { db } from "@/lib/db";

/** Mock mailer: stores the email in EmailLog (viewable at /admin/mailbox) and logs to console. */
export async function sendMail(to: string, subject: string, bodyHtml: string, template: string) {
  const html = wrap(subject, bodyHtml);
  await db.emailLog.create({ data: { to, subject, html, template } });
  console.log(`📧 [mock-mail] to=${to} subject="${subject}" template=${template}`);
}

function wrap(title: string, body: string) {
  return `<div style="font-family:Georgia,serif;background:#faf7f2;padding:24px">
  <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e8dfd0">
    <div style="background:#16130f;color:#e9c98a;padding:20px 28px;font-size:20px;letter-spacing:.08em">CULINAIRE <span style="color:#fff">MALAYSIA</span></div>
    <div style="padding:28px;font-family:Arial,sans-serif;color:#2b2620;font-size:14px;line-height:1.6">
      <h2 style="font-family:Georgia,serif;font-weight:normal;margin-top:0">${title}</h2>
      ${body}
    </div>
    <div style="padding:16px 28px;border-top:1px solid #eee;color:#8a8178;font-size:12px;font-family:Arial,sans-serif">
      This is a demo email from the Culinaire Malaysia prototype. No real message was sent.
    </div>
  </div></div>`;
}
