/**
 * Form helpers: pages that do more than convert one image.
 *
 * Unlike data/tools.ts, whose pages share one template and stay noindex, each
 * entry here has its own React page in pages/smart and its own copy, so they
 * are indexed. prerender.mjs evaluates the array below to write the static
 * body, which means it must stay plain data: no imports, no function calls.
 */
export interface SmartTool {
  id: 'form-kit' | 'pdf' | 'triple' | 'checker' | 'white-bg' | 'dates';
  path: string;
  name: string;
  nameHi: string;
  blurb: string;
  blurbHi: string;
  /** 50-60 characters. */
  title: string;
  /** 120-160 characters. */
  description: string;
  intro: string;
  steps: string[];
  notes: { h: string; p: string }[];
  faq: { q: string; a: string }[];
}

export const SMART_TOOLS: SmartTool[] = [
  {
    id: 'form-kit',
    path: '/my-form-kit',
    name: 'My form kit',
    nameHi: 'मेरी फॉर्म किट',
    blurb: 'Save your photo and signature on this device and make files for any exam in one tap.',
    blurbHi: 'फोटो और साइन इसी डिवाइस में सेव करें, हर परीक्षा की फाइल एक टैप में बनाएं।',
    title: 'My Form Kit — Save Photo and Signature for Every Form',
    description: 'Save your exam photo and signature once on your own device, pick the exams you are applying for, and download every file at the right KB size.',
    intro: 'Most people fill several forms a year with the same photo and signature. Keep them here once, pick the exams, and get every file in the right size.',
    steps: [
      'Add your photo and signature. Crop them so the face and the ink fill the frame.',
      'Press save. They stay in this browser and are not uploaded.',
      'Choose one or more exams and download the files, one by one or as a ZIP.',
    ],
    notes: [
      { h: 'On a shared computer', p: 'Do not save the kit in a cyber cafe or on a borrowed phone. Anyone who opens this site in the same browser can see it. If you already saved it, press Delete kit before you leave.' },
      { h: 'Keep the photo recent', p: 'Many forms want a recent photo, and some match it with a live photo. The kit shows when you saved yours, so you know when to take a new one.' },
    ],
    faq: [
      { q: 'Where is my form kit stored?', a: 'In the storage of the browser you are using, on your own device. It is not sent to a server, so it will not appear on your other phone or computer.' },
      { q: 'How do I delete it?', a: 'Press Delete kit on this page, or clear the site data for photoresizer.click in your browser settings.' },
      { q: 'Can the browser remove it on its own?', a: 'Yes. Clearing browser data removes it, and some browsers clear storage for sites you have not opened in a while. Keep the original photo in your gallery too.' },
    ],
  },
  {
    id: 'pdf',
    path: '/certificate-to-pdf',
    name: 'Certificate to PDF in KB',
    nameHi: 'सर्टिफिकेट PDF, KB में',
    blurb: 'Turn marksheet or certificate photos, or a big PDF, into one PDF of 50 to 300 KB.',
    blurbHi: 'मार्कशीट या सर्टिफिकेट की फोटो या बड़ी PDF को 50 से 300 KB की PDF बनाएं।',
    title: 'Certificate to PDF in KB — Marksheet PDF, 50 to 300 KB',
    description: 'Make a marksheet or certificate PDF between 50 and 300 KB for UPSC, JEE Main, NEET and other forms. Works from photos or a PDF, with no upload.',
    intro: 'UPSC and NTA forms ask for certificates as a PDF of 50 to 300 KB. Add photos of the pages, or a PDF that is too big, and get one file inside the limit.',
    steps: [
      'Add the pages in order. You can mix photos and PDF files.',
      'Set the KB range your form prints. 50 to 300 KB is filled in.',
      'Press Make PDF, open it, and check that the smallest text can be read.',
    ],
    notes: [
      { h: 'What happens to a PDF you add', p: 'Each page is turned into a picture to bring the size down. Text in it can no longer be selected, and a digital signature, such as the one on a DigiLocker file, is lost. If your PDF already fits the limit, upload the original instead.' },
      { h: 'Fewer pages, sharper text', p: 'The limit is shared by all pages. One page at 300 KB is easy to read, but eight pages at 300 KB are not. Add only the pages the form asks for.' },
    ],
    faq: [
      { q: 'What PDF size do UPSC and NTA forms need?', a: 'The UPSC portal asks for certificates as PDF of 50 to 300 KB. The JEE Main 2027 and NEET UG 2026 bulletins give the same range for the Class 10 certificate. Check your own form, because other boards use other limits.' },
      { q: 'My PDF is below 50 KB. What should I do?', a: 'Add a photo of the page taken in good light instead of a screenshot. The tool then has more detail to keep, and the file gets bigger.' },
      { q: 'Are my certificates uploaded?', a: 'No. The pages are read and packed into a PDF by your browser.' },
    ],
  },
  {
    id: 'triple',
    path: '/triple-signature-maker',
    name: 'UPSC triple signature maker',
    nameHi: 'UPSC तीन साइन मेकर',
    blurb: 'Join three signatures, one below the other, into the single JPG that UPSC asks for.',
    blurbHi: 'तीन साइन एक के नीचे एक जोड़कर UPSC वाली एक JPG बनाएं।',
    title: 'UPSC Triple Signature Maker — One JPG, 20 to 100 KB',
    description: 'Join three signatures one below the other in a single 500 × 500 px JPG of 20 to 100 KB for UPSC forms. Free, and nothing is uploaded.',
    intro: 'UPSC wants three signatures in one image, one below the other. Add three signature photos and get one clean JPG between 20 and 100 KB.',
    steps: [
      'Sign three separate times in black ink on plain white paper.',
      'Add a photo of each signature and crop close to the ink.',
      'Press Join signatures and download signature.jpg.',
    ],
    notes: [
      { h: 'Sign three times, do not copy one', p: 'UPSC asks you to sign three times. Do not use the same photo in all three boxes. The page warns you if two of the pictures are identical.' },
      { h: 'Already have all three on one sheet?', p: 'Then you do not need this page. Open the resizer with the UPSC preset and add the photo of the sheet as your signature.' },
    ],
    faq: [
      { q: 'What size is the UPSC signature file?', a: 'UPSC upload instructions ask for a JPG of 20 to 100 KB with image dimensions of 350 to 500 pixels. This page makes 500 × 500 px.' },
      { q: 'Which UPSC exams need three signatures?', a: 'The instruction is on the common UPSC application portal, so it applies to forms filled there, such as Civil Services, NDA and CDS.' },
      { q: 'What should the file be called?', a: 'The UPSC instructions name the file signature, so the download is signature.jpg.' },
    ],
  },
  {
    id: 'checker',
    path: '/photo-checker',
    name: 'Photo and signature checker',
    nameHi: 'फोटो और साइन चेकर',
    blurb: 'Check a file you already have and see which exam forms it fits, before you upload it.',
    blurbHi: 'अपनी फाइल जांचें और देखें कि वह किन फॉर्म में चलेगी, अपलोड करने से पहले।',
    title: 'Exam Photo Checker — See Which Forms Your Photo Fits',
    description: 'Check the KB size, format, sharpness and background of an exam photo or signature, and see which exam presets it fits before you upload it.',
    intro: 'Already have a photo from a studio or an old form? Check it here. You will see its real KB size and format, and which exam presets it fits.',
    steps: [
      'Say whether the file is a photo or a signature.',
      'Choose the file. It is read on your device and not changed.',
      'See which exams it fits. For the others, open the preset and make a new one.',
    ],
    notes: [
      { h: 'Send it as a document, not a photo', p: 'WhatsApp compresses pictures sent as photos, so a file can change size on the way to you. Ask the studio to send it as a document, then check it here.' },
      { h: 'What the check cannot tell you', p: 'It cannot judge likeness, expression, uniform or how recent the photo is. Exam staff look at those, so read the photo rules in your notification.' },
    ],
    faq: [
      { q: 'How do I know if my photo will be accepted?', a: 'No outside tool can promise that. This page compares the KB size and format with our exam presets and looks for blur and a busy background, which are common reasons for rejection.' },
      { q: 'My photo is the right KB but the form rejects it. Why?', a: 'Check the format and the pixel size your form prints. A PNG renamed to .jpg is still a PNG, and this page shows the real format.' },
      { q: 'Does the checker change my file?', a: 'No. It only reads it.' },
    ],
  },
  {
    id: 'white-bg',
    path: '/tools/add-white-background',
    name: 'Add white background to photo',
    nameHi: 'फोटो का बैकग्राउंड सफेद करें',
    blurb: 'Replace the background of a portrait with plain white for a form.',
    blurbHi: 'फॉर्म के लिए फोटो के पीछे सादा सफेद बैकग्राउंड लगाएं।',
    title: 'Add White Background to Photo Free — For Exam Forms',
    description: 'Change a photo background to plain white for exam, passport and job forms. The cut-out runs in your browser, so the photo is not uploaded. No sign-up.',
    intro: 'Took the photo in front of a door, a curtain or a coloured wall? Add it here and get the same photo on plain white, as a JPG.',
    steps: [
      'Add a photo with your face and shoulders clearly visible.',
      'Press Make background white and wait for the preview.',
      'Zoom in on the hair, ears and shoulders. If they look right, download the JPG.',
      'Set the size and KB for your exam in the resizer.',
    ],
    notes: [
      { h: 'Which forms ask for white?', p: 'The UPSC upload instructions ask for a plain white background. So do the NTA bulletins for JEE Main 2027, NEET UG 2026, CUET UG 2026 and UGC NET December 2026. Some other boards accept any light colour, so read your own notice.' },
      { h: 'A real white wall is still the better choice', p: 'A cut-out can trim loose hair or leave a thin coloured edge. If you have time, stand about one metre in front of a white wall, face a window, and take the photo again. The distance keeps your shadow off the wall.' },
      { h: 'Change the background, not the face', p: 'UPSC and NTA forms also take a live photo, and UPSC compares it with the one you upload. This page does not smooth skin or change your features, and you should not do that in another app either.' },
      { h: 'Transparent PNG files', p: 'If the picture is already cut out, the page only fills the empty part with white. This is instant and does not download the cut-out model.' },
    ],
    faq: [
      { q: 'How do I make my photo background white on a phone?', a: 'Open this page in the phone browser, add the photo and press Make background white. An older phone can need a minute or more for the first photo.' },
      { q: 'Why does the first photo take longer?', a: 'The cut-out model has to download to your browser first. Use Wi-Fi if your data is limited. After that, the browser can usually reuse it.' },
      { q: 'Is my photo uploaded?', a: 'No. The model comes to your browser and the photo stays on your device.' },
      { q: 'What should I do if the edges look rough?', a: 'Start from the original camera photo, not one forwarded on WhatsApp, and use one where your clothes and hair stand out from the background. A dark shirt against a dark wall is hard to cut out.' },
      { q: 'Does this set the KB size as well?', a: 'No. It keeps the photo large so that quality is not lost twice. Use the exam photo resizer next to set the pixels and KB.' },
    ],
  },
  {
    id: 'dates',
    path: '/exam-form-dates',
    name: 'Exam form dates 2027',
    nameHi: 'परीक्षा फॉर्म की तारीखें 2027',
    blurb: 'Opening and last dates from official notices, with a reminder for your calendar.',
    blurbHi: 'आधिकारिक नोटिस से फॉर्म की शुरू और आखिरी तारीख, कैलेंडर रिमाइंडर के साथ।',
    title: 'Exam Form Dates 2027 — UPSC, JEE Main, NDA and CDS',
    description: 'Form opening and last dates for UPSC Civil Services, NDA, CDS, CAPF and JEE Main 2027 from official notices, with a calendar reminder.',
    intro: 'Dates for upcoming forms, taken from the official UPSC calendar and the JEE Main bulletin. Add a reminder so the last date does not surprise you.',
    steps: [
      'Find your exam. Open forms and the next to open are at the top.',
      'Add the reminder to Google Calendar, or download it for another calendar app.',
      'Open the preset and keep your photo and signature ready before the form opens.',
    ],
    notes: [
      { h: 'Only dates we have read in an official notice', p: 'Exams such as NEET and CUET 2027 are not listed because their dates were not out when this page was checked on 31 December 2026. We would rather leave a gap than print an expected date.' },
      { h: 'Dates can move', p: 'UPSC says its calendar can change if needed. Always confirm on the official site before you rely on a last date.' },
    ],
    faq: [
      { q: 'When does the UPSC Civil Services 2027 form come out?', a: 'The UPSC calendar gives 13 January 2027 for the notification and 2 February 2027 as the last date. The preliminary exam is on 23 May 2027.' },
      { q: 'What are the JEE Main 2027 Session 2 form dates?', a: 'The bulletin gives 5 January to 3 February 2027, and 4 to 7 February with a late fee. The exam is from 2 to 7 April 2027.' },
      { q: 'When is the NDA 2 2027 form?', a: 'The UPSC calendar gives 12 May 2027 for the notification and 1 June 2027 as the last date, with the exam on 19 September 2027. CDS 2 has the same dates.' },
    ],
  },
];

export const smartTool = (id: SmartTool['id']): SmartTool => SMART_TOOLS.find(t => t.id === id)!;
