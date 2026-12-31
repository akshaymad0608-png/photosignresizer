import React from 'react';
import PageShell from './PageShell';

export default function Privacy() {
  return (
    <PageShell
      path="/privacy"
      description="How PhotoResizer handles your data: images are processed in your browser and never uploaded. Read the full privacy policy."
      title="Privacy policy"
      updated="31 December 2026"
      intro="The short version: your photographs and signatures are processed on your own device and are never sent to us."
    >
      <h2>Images you process</h2>
      <p>
        When you add a photograph or signature, the file is read by your browser and drawn into a
        canvas element in the page. Resizing, cropping, rotation, compression and the quality
        checks all run there. No copy is transmitted to our servers or to any third party, and we
        have no image storage of any kind. Closing the tab discards everything, unless you save a
        form kit.
      </p>

      <h2>What is stored on your device</h2>
      <p>
        We keep a small amount of state in your browser's local storage so the tool remembers your
        preferences between visits: the interface language, the light or dark theme, the exam you
        last selected, and a short list of recent results shown in the history panel. This never
        leaves your device, and clearing your browser data removes it.
      </p>
      <p>
        If you press save in My form kit, your photo and signatures are also kept in this browser's
        storage so you can use them again. They stay on your device. Anyone who uses the same
        browser can open them, so do not save a kit on a shared computer. Delete kit on that page
        removes them.
      </p>

      <h2>Analytics</h2>
      <p>
        We use Google Analytics to understand which exams are being used and where the tool is
        failing. It records page views, approximate region, device type and referring site. It does
        not receive your images or the contents of any form field. You can block it with any
        standard content blocker without affecting the tool.
      </p>

      <h2>Advertising</h2>
      <p>
        Some pages carry advertising to keep the tool free. We use Google AdSense. Google and its
        partners, as third-party vendors, use cookies (including the DoubleClick cookie) to serve
        ads based on your visits to this and other websites. You can opt out of personalised
        advertising in <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a> or at{' '}
        <a href="https://www.aboutads.info" rel="noopener noreferrer" target="_blank">aboutads.info</a>. Read how Google
        uses data from sites that use its services at{' '}
        <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">policies.google.com/technologies/partner-sites</a>.
        We do not share any information about your images with advertisers, because your images
        never leave your browser.
      </p>

      <h2>Third-party links</h2>
      <p>
        The site links to official recruitment portals, notification PDFs and job listings. Those
        sites have their own privacy practices, and this policy does not cover them.
      </p>

      <h2>Children</h2>
      <p>
        The tool is intended for people applying to examinations and is not directed at children
        under 13. We do not knowingly collect personal information from them.
      </p>

      <h2>Your choices</h2>
      <p>
        Because we hold no account and no image data, there is no profile to export or delete on our
        side. To remove local preferences, clear site data for this domain in your browser settings.
        For anything else, write to hello@photoresizer.click.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes materially, the updated date at the top of this page will change and
        the revised version will be posted here.
      </p>
    </PageShell>
  );
}
