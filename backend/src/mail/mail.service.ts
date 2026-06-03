import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as nodemailer from 'nodemailer'

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  private transporter: nodemailer.Transporter | null = null

  constructor(private config: ConfigService) {
    const host = config.get<string>('SMTP_HOST')
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: parseInt(config.get<string>('SMTP_PORT') || '587'),
        auth: {
          user: config.get<string>('SMTP_USER'),
          pass: config.get<string>('SMTP_PASS'),
        },
      })
    }
  }

  private async send(to: string, subject: string, html: string) {
    if (!this.transporter) {
      this.logger.warn(`[Email non envoyé — SMTP non configuré] ${subject} → ${to}`)
      return
    }
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('SMTP_FROM') || 'noreply@pieces-auto.tn',
        to,
        subject,
        html,
      })
      this.logger.log(`Email envoyé : ${subject} → ${to}`)
    } catch (err: any) {
      this.logger.error(`Erreur envoi email : ${err.message}`)
    }
  }

  async sendOrderConfirmation(
    to: string,
    orderRef: string,
    totalTtc: number,
    items: { name: string; qty: number; unitPrice: number }[],
  ) {
    const rows = items
      .map(
        (i) =>
          `<tr>
            <td style="padding:4px 8px;border-bottom:1px solid #eee">${i.name}</td>
            <td style="padding:4px 8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td>
            <td style="padding:4px 8px;border-bottom:1px solid #eee;text-align:right">${Number(i.unitPrice).toFixed(3)} TND</td>
          </tr>`,
      )
      .join('')

    await this.send(
      to,
      `Commande #${orderRef} confirmée`,
      `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#111">Votre commande est confirmée ✓</h2>
        <p>Référence : <strong>#${orderRef}</strong></p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <thead>
            <tr style="background:#f5f5f5">
              <th style="padding:8px;text-align:left">Produit</th>
              <th style="padding:8px;text-align:center">Qté</th>
              <th style="padding:8px;text-align:right">Prix TTC</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p style="font-size:18px;font-weight:bold">Total : ${totalTtc.toFixed(3)} TND TTC</p>
        <p style="color:#666;font-size:13px">Merci pour votre commande. Notre équipe la prépare dans les meilleurs délais.</p>
      </div>`,
    )
  }

  async sendQuoteReceived(to: string, contactName: string, ref: string) {
    await this.send(
      to,
      'Votre demande de devis a été reçue',
      `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#111">Demande de devis reçue ✓</h2>
        <p>Bonjour <strong>${contactName}</strong>,</p>
        <p>Votre demande de devis <strong>#${ref}</strong> a bien été reçue.</p>
        <p>Notre équipe va l'étudier et vous contactera dans les meilleurs délais avec une offre adaptée à vos besoins.</p>
        <p style="color:#666;font-size:13px">AutoPieces Tunisie — Service PRO</p>
      </div>`,
    )
  }

  async sendProValidated(to: string, name: string) {
    await this.send(
      to,
      'Votre compte professionnel a été activé',
      `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#111">Compte PRO activé ✓</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Votre compte professionnel a été validé par notre équipe.</p>
        <p>Vous bénéficiez maintenant des <strong>tarifs PRO exclusifs</strong> sur toutes vos commandes.</p>
        <p><a href="${this.config.get('FRONTEND_URL') || 'http://localhost:3000'}" style="background:#f5c200;color:#000;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Accéder à mon espace</a></p>
        <p style="color:#666;font-size:13px">AutoPieces Tunisie — Service PRO</p>
      </div>`,
    )
  }
}
