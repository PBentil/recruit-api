import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: parseInt(process.env.MAIL_PORT || '587', 10),
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      }
    })
  }

  async sendInterviewInviteEmail(slot: any) {
    const { candidate, job } = slot.application;
    const date = new Date(slot.scheduledAt).toLocaleString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

    await this.send({
      to: candidate.email,
      subject: `Interview Scheduled: ${job.title} - RecruitAI`,
      text: `
        Hi ${candidate.firstName},
         
        Your interview for ${job.title} has been scheduled.
         
        Date & Time : ${date}
        Duration    : ${slot.durationMins} minutes
        Type        : ${slot.interviewType.replace('_', ' ')}
        ${slot.meetingLink ? `Meeting Link: ${slot.meetingLink}` : ''}
         
        If you have questions, reply to this email.
         
        Best regards,
        RecruitAI Platform
      \`.trim(),`,
    });
  }


  async sendCancellationNotice(slot: any) {
    const { candidate, job } = slot.application;

    await this.send({
      to: candidate.email,
      subject: `Interview Cancelled: ${job.title}`,
      text: `
        Hi ${candidate.firstName},
         
        Your interview for ${job.title} has been cancelled.
         
        Please contact the recruiter if you have questions.
         
        Best regards,
        RecruitAI Platform
              `.trim(),
    });
  }

  private async send(options: {to: string, subject: string, text: string}) {
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM,
        ...options,
      });
      this.logger.log(`Email sent to ${options.to}`);
    }
    catch (error) {
      this.logger.log(`Error sending email sent to ${options.to}: ${error}`);
    }
  }
}
