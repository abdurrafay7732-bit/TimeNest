<?php

namespace App\Mail;

use App\Models\Capsule;
use App\Models\Recipient;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class CapsuleUnlockedMail extends Mailable
{
    public function __construct(public Capsule $capsule, public Recipient $recipient) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your TimeNest capsule is open: '.$this->capsule->title);
    }

    public function content(): Content
    {
        $name = e($this->recipient->name);
        $title = e($this->capsule->title);
        $url = rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') . '/shared/' . $this->capsule->share_token;
        $safeUrl = e($url);
        $html = "<div style=\"font-family:Georgia,serif;max-width:560px;margin:auto;padding:28px;background:#f8f3e6;color:#14163a\">"
            ."<h2 style=\"color:#4b3f8f\">TimeNest</h2><p>Hello {$name},</p>"
            ."<h3>{$title}</h3><p>The capsule someone prepared for you has reached its unlock time.</p>"
            ."<p><a href=\"{$safeUrl}\" style=\"display:inline-block;background:#c9a24d;color:#17152b;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold\">View your capsule</a></p>"
            ."<p>If the button does not work, copy this link: <a href=\"{$safeUrl}\">{$safeUrl}</a></p>"
            ."<p style=\"color:#7a7599;font-size:12px\">Preserve today's memories, deliver them in the future.</p></div>";

        return new Content(htmlString: $html);
    }
}
