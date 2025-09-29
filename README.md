# Shareable Notes

A secure, AI-powered note-taking application with rich text editing capabilities.

## Features

- 📝 **Rich Text Editor** - Create and format notes with a powerful editor
- 🔒 **End-to-End Encryption** - Secure your notes with password protection
- 🤖 **AI-Powered** - Get smart suggestions and summaries
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 🔍 **Search & Organize** - Quickly find and manage your notes
- 📂 **Local Storage** - All data is stored locally in your browser

## Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm (v7 or later) or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/sharable-notes.git
   cd sharable-notes
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your environment variables:
   ```env
   VITE_APP_NAME="Shareable Notes"
   VITE_APP_VERSION=1.0.0
   VITE_APP_API_URL=your_api_url_here
   ```

### Development

To start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

To create a production build:

```bash
npm run build
```

The build files will be in the `dist` directory.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_APP_NAME` | Application name | "Shareable Notes" |
| `VITE_APP_VERSION` | Application version | "1.0.0" |
| `VITE_APP_API_URL` | Base URL for API requests | "" |

## Tech Stack

- **Frontend**: React 18, TypeScript
- **UI Library**: Mantine UI
- **Rich Text Editor**: TipTap
- **State Management**: React Context API
- **Encryption**: CryptoJS
- **Build Tool**: Vite

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Mantine UI](https://mantine.dev/) for the beautiful components
- [TipTap](https://tiptap.dev/) for the powerful editor
- [Vite](https://vitejs.dev/) for the amazing build tooling
