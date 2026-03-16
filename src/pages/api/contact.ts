import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.formData();

    const nombre = data.get('nombre')?.toString().trim() ?? '';
    const email = data.get('email')?.toString().trim() ?? '';
    const telefono = data.get('telefono')?.toString().trim() ?? '';
    const servicio = data.get('servicio')?.toString().trim() ?? '';
    const mensaje = data.get('mensaje')?.toString().trim() ?? '';

    // Basic validation
    if (!nombre || !email || !mensaje) {
      return new Response(
        JSON.stringify({ success: false, error: 'Por favor completa todos los campos requeridos.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const transporter = nodemailer.createTransport({
      host: import.meta.env.MAIL_HOST,
      port: Number(import.meta.env.MAIL_PORT ?? 465),
      secure: true, // SSL on port 465
      auth: {
        user: import.meta.env.MAIL_USERNAME,
        pass: import.meta.env.MAIL_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false, // needed for shared hosting certs
      },
    });

    const now = new Date().toLocaleString('es-VE', {
      timeZone: 'America/Caracas',
      dateStyle: 'full',
      timeStyle: 'short',
    });

    const htmlBody = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nueva Solicitud de Cotización</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0b;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0b;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0f0f12 0%,#1a1a1f 100%);border:1px solid rgba(45,206,137,0.2);border-radius:20px 20px 0 0;padding:40px 40px 30px;text-align:center;">
              <div style="display:inline-block;background:rgba(45,206,137,0.1);border:1px solid rgba(45,206,137,0.3);border-radius:50px;padding:8px 20px;margin-bottom:20px;">
                <span style="color:#2dce89;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">Nueva Cotización</span>
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;line-height:1.2;">Solicitud de <span style="color:#2dce89;">Cotización</span></h1>
              <p style="margin:12px 0 0;color:#6b7280;font-size:14px;">${now}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#0f0f12;border-left:1px solid rgba(45,206,137,0.2);border-right:1px solid rgba(45,206,137,0.2);padding:40px;">

              <!-- Client Info Card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;margin-bottom:24px;">
                <tr>
                  <td style="padding:24px 28px;">
                    <p style="margin:0 0 6px;color:#6b7280;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Cliente</p>
                    <p style="margin:0 0 18px;color:#ffffff;font-size:20px;font-weight:700;">${escapeHtml(nombre)}</p>

                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:50%;padding-right:12px;padding-bottom:16px;vertical-align:top;">
                          <p style="margin:0 0 4px;color:#6b7280;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Email</p>
                          <a href="mailto:${escapeHtml(email)}" style="color:#2dce89;text-decoration:none;font-size:14px;">${escapeHtml(email)}</a>
                        </td>
                        <td style="width:50%;padding-left:12px;padding-bottom:16px;vertical-align:top;">
                          <p style="margin:0 0 4px;color:#6b7280;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Teléfono / WhatsApp</p>
                          ${telefono
                            ? `<a href="https://wa.me/${telefono.replace(/\D/g, '')}" style="color:#2dce89;text-decoration:none;font-size:14px;">${escapeHtml(telefono)}</a>`
                            : '<p style="margin:0;color:#4b5563;font-size:14px;font-style:italic;">No proporcionado</p>'
                          }
                        </td>
                      </tr>
                      <tr>
                        <td colspan="2" style="padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);">
                          <p style="margin:0 0 4px;color:#6b7280;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Servicio de Interés</p>
                          <span style="display:inline-block;background:rgba(45,206,137,0.1);border:1px solid rgba(45,206,137,0.3);color:#2dce89;font-size:13px;font-weight:700;padding:4px 14px;border-radius:50px;margin-top:4px;">${escapeHtml(servicio)}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Message Card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;margin-bottom:32px;">
                <tr>
                  <td style="padding:24px 28px;">
                    <p style="margin:0 0 12px;color:#6b7280;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Mensaje del Cliente</p>
                    <p style="margin:0;color:#d1d5db;font-size:15px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(mensaje)}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  ${telefono
                    ? `<td align="center" style="padding-right:8px;"><a href="https://wa.me/${telefono.replace(/\D/g, '')}?text=Hola%20${encodeURIComponent(nombre)}%2C%20gracias%20por%20contactarnos%20en%20Arcadys%20Web!%20Estamos%20listos%20para%20atender%20tu%20solicitud." style="display:inline-block;background:#2dce89;color:#0a0a0b;font-size:14px;font-weight:800;padding:14px 28px;border-radius:50px;text-decoration:none;">💬 Responder por WhatsApp</a></td>`
                    : ''
                  }
                  <td align="center" style="${telefono ? 'padding-left:8px;' : ''}"><a href="mailto:${escapeHtml(email)}" style="display:inline-block;background:rgba(45,206,137,0.1);border:1px solid rgba(45,206,137,0.4);color:#2dce89;font-size:14px;font-weight:800;padding:14px 28px;border-radius:50px;text-decoration:none;">✉️ Responder por Email</a></td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#080809;border:1px solid rgba(45,206,137,0.2);border-top:none;border-radius:0 0 20px 20px;padding:24px 40px;text-align:center;">
              <p style="margin:0;color:#374151;font-size:12px;">Este correo fue generado automáticamente por el formulario de contacto de <strong style="color:#6b7280;">arcadysweb.com</strong></p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();

    await transporter.sendMail({
      from: `"${import.meta.env.MAIL_FROM_NAME ?? 'Arcadys Web'}" <${import.meta.env.MAIL_FROM_ADDRESS}>`,
      to: import.meta.env.MAIL_TO ?? import.meta.env.MAIL_USERNAME,
      replyTo: `"${nombre}" <${email}>`,
      subject: `🚀 Nueva Cotización: ${servicio} — ${nombre}`,
      html: htmlBody,
    });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('[contact] Error sending email:', err);
    return new Response(
      JSON.stringify({ success: false, error: 'Ocurrió un error al enviar tu mensaje. Por favor intenta de nuevo o contáctanos por WhatsApp.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
