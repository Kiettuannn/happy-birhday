# 🎂 Interactive Birthday Website

A romantic and technically impressive birthday website featuring multiple interactive phases, built with Next.js 14 and modern web technologies.

## 🌟 Features

### Phase 1: Hacker Countdown

- **Matrix Rain Effect**: Custom canvas-based animation with neon pink characters
- **Digital Countdown**: Real-time countdown to February 12th
- **Glitch Transition**: Screen distortion effect when transitioning
- **Debug Mode**: Add `?debug=true` to skip countdown

### Phase 2: Memory Video

- **Autoplay Video**: Clean, centered video player
- **Progressive Enhancement**: Graceful fallback for autoplay restrictions
- **Smooth Transitions**: Animated UI elements with floating hearts
- **Skip Option**: Subtle skip button for user control

### Phase 3: Interactive Cake

- **Microphone Blow Detection**: Real-time audio analysis using Web Audio API
- **SVG Cake Animation**: Beautiful animated cake with flickering candles
- **Smoke Effects**: CSS/Framer Motion smoke when candles are extinguished
- **Confetti Celebration**: Particle system for celebration
- **Fallback Interaction**: Click candles directly if microphone access denied

### Phase 4: 3D Greeting Card

- **3D Flip Animation**: CSS 3D transforms with `preserve-3d`
- **Interactive Opening**: Click to reveal the inner message
- **Custom Message**: Heartfelt birthday message with romantic styling
- **Sparkle Effects**: Animated sparkles when card opens

## 🎵 Easter Egg

Press the **"H"** key during any phase to play a "Happy Birthday" melody using Web Audio API oscillators!

## 🛠 Tech Stack

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Web Audio API** for microphone detection and music
- **Canvas API** for Matrix effect

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun

### Installation

1. **Install dependencies:**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

2. **Run the development server:**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

3. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## 🎨 Color Palette

### Hacker Phase (Phase 1)

- **Background**: `#1a1a1a`
- **Neon Pink**: `#ff00ff`

### Birthday Phase (Phases 2-4)

- **Primary Pink**: `#ffd1dc`
- **Secondary White**: `#fff0f5`
- **Accent Pink**: `#ffb7b2`

## 📁 Project Structure

```
src/
├── app/
│   ├── globals.css          # Global styles and theme variables
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Main application with phase orchestration
├── components/
│   ├── HackerCountdown.tsx  # Phase 1: Matrix effect + countdown
│   ├── VideoPlayer.tsx      # Phase 2: Memory video player
│   ├── InteractiveCake.tsx  # Phase 3: Cake with blow detection
│   └── GreetingCard.tsx     # Phase 4: 3D flip card
├── hooks/
│   ├── useBlowDetection.ts  # Custom hook for microphone audio analysis
│   └── useKeyboardEasterEgg.ts # Custom hook for "H" key melody
└── utils/
    └── index.ts             # Helper functions and constants
```

## 🎯 Usage Instructions

### For Testing

- Add `?debug=true` to the URL to skip the countdown timer
- Grant microphone permission when prompted for optimal experience
- Press "H" during any phase for the musical easter egg
- If microphone fails, click candles directly to blow them out

### For Production

1. Replace `VIDEO_URL` in `src/app/page.tsx` with your actual Cloudinary URL
2. Update `BIRTHDAY_MESSAGE` with your personalized message
3. Modify `TARGET_DATE` to your desired countdown date
4. Customize colors in `src/app/globals.css` if needed

## 🔧 Configuration

### Video Setup

Replace the placeholder video URL in `src/app/page.tsx`:

```typescript
const VIDEO_URL = "your-cloudinary-url-here";
```

Or place a video file in `/public/demo-video.mp4` for local testing.

### Countdown Date

Update the target date in `src/app/page.tsx`:

```typescript
const TARGET_DATE = new Date("2024-02-12T00:00:00");
```

### Personalized Message

Modify the birthday message in `src/app/page.tsx`:

```typescript
const BIRTHDAY_MESSAGE = "Your personalized message here...";
```

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Deploy with one click

### Other Platforms

This project can be deployed to any platform supporting Next.js:

- Netlify
- Railway
- Render
- AWS Amplify

## 🔍 Troubleshooting

### Microphone Not Working

- Ensure HTTPS in production (required for microphone access)
- Check browser permissions
- Use the fallback click method

### Video Not Playing

- Verify video URL is accessible
- Check video codec compatibility
- Ensure autoplay policies are handled

### Build Errors

- Check Node.js version (18+)
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## 🤝 Contributing

This is a personal birthday project, but feel free to use it as inspiration for your own romantic web projects!

## 📄 License

This project is created with love for personal use. Feel free to adapt it for your own special occasions!

---

**Made with ❤️ and lots of ☕ for the most special person in the world! 🌟**
