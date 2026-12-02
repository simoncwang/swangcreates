This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Adding Galleries

Put your JPEG, PNG, or WebP exports in a separate folder. Pick a lowercase, hyphen-separated slug for the gallery URL, then preview the import:

```bash
npm run galleries:import -- "/path/to/photo exports" --slug my-trip --dry-run
```

Run the same command without `--dry-run` to create WebP copies and `details.json` in `public/galleries/my-trip`. Copies keep the original orientation, are at most 2400 pixels on the long edge, and have their embedded metadata removed. Available camera settings are copied to `details.json`, and the command lists photos with missing settings.

Edit the gallery title and cover in `details.json`, fill in each photo's `caption` and `alt` text, and reorder the `photos` array to set the display order. Repeating the same import keeps existing copies and your edits, and appends exports with new filenames. Use distinct base filenames for each photo in a gallery.

Add a gallery `date` as `YYYY`, `YYYY-MM`, or `YYYY-MM-DD` to sort galleries newest first. The newest gallery with photos leads the homepage. Add `location` to show a place alongside its date.

Each photo can also include `dimensions` with `width` and `height` in pixels, and a `camera` object with any of `model`, `lens`, `focalLengthMm`, `aperture`, `shutterSpeedSeconds`, and `iso`. Use numeric values for exposure settings, such as `0.004` for a shutter speed of 1/250 second. The viewer displays available camera and exposure settings next to the frame count below the caption.

If a gallery already has web-ready images you manage by hand, run `npm run galleries:sync` to synchronize its filenames with `details.json`. To verify gallery metadata without changing files, run:

```bash
npm run galleries:check
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
