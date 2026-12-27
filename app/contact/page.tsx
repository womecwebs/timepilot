'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Mail,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  Twitter,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

const CONTACT_EMAIL = 'hello@timepilot.io';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildMessageBody = () =>
    [
      `Name: ${formData.name.trim()}`,
      `Reply-To: ${formData.email.trim()}`,
      '',
      formData.message.trim(),
    ].join('\n');

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    formData.subject.trim() || 'TimePilot inquiry'
  )}&body=${encodeURIComponent(buildMessageBody())}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReady(true);
    toast.success('Draft ready — open your email app or copy the message below.');
  };

  const handleCopyMessage = async () => {
    try {
      const fullText = `To: ${CONTACT_EMAIL}\nSubject: ${formData.subject.trim()}\n\n${buildMessageBody()}`;
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      toast.success('Message copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy automatically. Please copy manually or use the email button.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <MessageSquare className="h-16 w-16 text-primary mx-auto mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Contact Us</h1>
        <p className="text-lg text-muted-foreground">
          Have a timezone correction, question, or feature suggestion? Prepare a message below and send it straight from your email app.
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Compose a message</CardTitle>
            </CardHeader>
            <CardContent>
              {ready ? (
                <div className="space-y-4 py-4">
                  <div className="rounded-lg border bg-primary/5 p-5">
                    <h3 className="text-lg font-semibold mb-1">Your email draft is ready</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Because TimePilot does not store form submissions on a backend server, click below to open your email client pre-addressed to{' '}
                      <strong>{CONTACT_EMAIL}</strong> or copy the formatted text.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button asChild>
                        <a href={mailtoHref}>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Open in Email App
                        </a>
                      </Button>
                      <Button variant="outline" type="button" onClick={handleCopyMessage}>
                        {copied ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Message
                          </>
                        )}
                      </Button>
                      <Button variant="ghost" type="button" onClick={() => setReady(false)}>
                        Edit Draft
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="contact-name" className="text-sm font-medium">Name</label>
                      <Input
                        id="contact-name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Your name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="contact-email" className="text-sm font-medium">Email</label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-subject" className="text-sm font-medium">Subject</label>
                    <Input
                      id="contact-subject"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      placeholder="What is this about?"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-message" className="text-sm font-medium">Message</label>
                    <Textarea
                      id="contact-message"
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Share your message or details..."
                      rows={5}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    <Mail className="mr-2 h-4 w-4" />
                    Prepare Email Draft
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <Mail className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Email</h3>
              <p className="text-sm text-muted-foreground mb-2">
                For general inquiries and corrections:
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <Twitter className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Social Media</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Follow us for updates:
              </p>
              <Link
                href="https://twitter.com/timepilot"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                @timepilot
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <div className="space-y-2">
                <Link
                  href="/corrections"
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  Corrections Policy
                </Link>
                <Link
                  href="/about"
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  About TimePilot
                </Link>
                <Link
                  href="/privacy-policy"
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  Terms of Service
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
