/**
 * Download section (closing call to action). Title = study tagline.
 * Both installers are "coming soon" (the badge above the title says so): Windows first, macOS later.
 */
import { SITE, TRIAL_DAYS } from '@notes-harbour/shared';

export const download = {
  eyebrow: 'Download',
  title: SITE.taglines.study,
  text: `The app is on its way. Start with a ${TRIAL_DAYS}-day free trial when it lands.`,
  badge: 'Coming soon',
  platforms: [
    { id: 'windows', icon: 'windows', label: 'Download for Windows' },
    { id: 'macos', icon: 'apple', label: 'Download for macOS' },
  ],
  requirementsTitle: 'System requirements',
  requirements: [
    {
      id: 'windows',
      icon: 'windows',
      name: 'Windows',
      specs: [
        { label: 'Operating system', value: 'Windows (64-bit)' },
        { label: 'Memory', value: '4 GB RAM' },
      ],
    },
    {
      id: 'macos',
      icon: 'apple',
      name: 'macOS',
      // Launch targets: Tauri 2 apps run on macOS 10.15+ and on both Apple silicon and Intel Macs.
      specs: [
        { label: 'Operating system', value: 'macOS 10.15 (Catalina) or later' },
        { label: 'Processor', value: 'Apple silicon or Intel' },
        { label: 'Memory', value: '4 GB RAM' },
      ],
    },
  ],
} as const;
