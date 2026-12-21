// Everything the school may want to change lives here.
window.BSCONFIG = {
  school: "Bushra's School",
  phone: '+213669654515',
  phoneLabel: '0669 65 45 15',
  whatsapp: '213669654515',
  instagram: 'bushraschool40',
  facebookId: '100087754791925',
  map: 'https://maps.app.goo.gl/TxLXyczbdojd1mVZ8',
  site: 'https://bushraschool.com/',

  // Sections: how many steps, and minutes for the whole section.
  // reading/listening steps are texts/recordings with 2 questions each.
  sections: [
    { id: 'use', steps: 24, minutes: 12 },
    { id: 'reading', steps: 4, minutes: 10 },
    { id: 'listening', steps: 4, minutes: 8 }
  ],
  maxPlays: 2,          // times a recording can be played
  minAnswers: 12,       // fewer answers than this gives no level

  // Protection
  awaySeconds: 4,       // window loses focus: seconds to come back
  fullscreenSeconds: 10,// left full screen: seconds to return
  maxWarnings: 3        // the test is cancelled on this warning
};
