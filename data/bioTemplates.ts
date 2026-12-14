import { BioTemplate } from '../types';

// Templates contain decorative structure only, never invented personal data.
export const BIO_TEMPLATES: BioTemplate[] = [
  { id:'ig-aesthetic-1', name:'Aesthetic Stars', category:'instagram', layout:'✧ {text} ✧' },
  { id:'ig-minimal-1', name:'Minimal Clean', category:'instagram', layout:'{text}\n────────' },
  { id:'gaming-clan-1', name:'Marco de clan', category:'gaming', layout:'꧁ {text} ꧂' },
  { id:'tiktok-soft-1', name:'TikTok Soft', category:'tiktok', layout:'˗ˏˋ {text} ˎˊ˗' },
];
