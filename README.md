# Discord Quiz Bot

An interactive Discord bot that creates engaging quiz experiences with image-based questions, multiple choice answers, and comprehensive scoring systems.

## Features

### Core Functionality
- **Image-based Questions**: Questions displayed on custom-generated images with white text on semi-transparent gray backgrounds
- **Interactive Buttons**: Gray option buttons for answers and a distinct "New Quiz?" button
- **Ephemeral Responses**: Private feedback on correct/incorrect answers
- **Permanent Quiz Button**: Always-visible "New Quiz?" button for continuous gameplay

### Advanced Features
- **Score Tracking**: Individual user statistics with accuracy percentages and streaks
- **Multiple Categories**: General Knowledge, Science, History, and mixed categories
- **Leaderboard System**: Competitive rankings based on performance
- **Streak Tracking**: Current and best streak counters with bonus messages
- **Question Numbering**: Sequential numbering for each user's quiz session

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Discord Developer Account
- Discord Bot Token

### Installation

1. **Clone and Install Dependencies**
   ```bash
   npm install
   ```

2. **Create Discord Application**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the bot token
   - Copy the application ID from "General Information"

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your credentials:
   ```
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_application_id_here
   ```

4. **Bot Permissions**
   - In Discord Developer Portal, go to OAuth2 > URL Generator
   - Select "bot" and "applications.commands" scopes
   - Select these permissions:
     - Send Messages
     - Use Slash Commands
     - Attach Files
     - Embed Links
   - Use the generated URL to invite the bot to your server

5. **Start the Bot**
   ```bash
   npm start
   ```
   For development:
   ```bash
   npm run dev
   ```

## Usage

### Slash Commands

- `/quiz [category]` - Start a new quiz (optional category selection)
- `/stats` - View your personal quiz statistics
- `/leaderboard` - View the server leaderboard
- `/reset-stats` - Reset your personal statistics

### Categories Available
- **All Categories** - Mixed questions from all topics
- **General Knowledge** - Geography, art, literature, etc.
- **Science** - Physics, chemistry, biology
- **History** - Historical events and figures

### Interactive Elements

1. **Answer Buttons**: Click A, B, C, or D to select your answer
2. **New Quiz Button**: Click "🎯 New Quiz?" to get another question
3. **Ephemeral Feedback**: Receive private messages with results and stats

## File Structure

```
discord-quiz-bot/
├── bot.js              # Main bot logic and Discord interactions
├── questions.js        # Question database and management
├── imageGenerator.js   # Canvas-based image generation
├── userScores.js       # Score tracking and statistics
├── package.json        # Dependencies and scripts
├── .env.example        # Environment template
├── .env               # Your environment variables (create this)
├── temp/              # Temporary image files (auto-created)
└── README.md          # This file
```

## Customization

### Adding Questions
Edit `questions.js` to add new questions:

```javascript
{
  question: "Your question text here?",
  options: ["Option A", "Option B", "Option C", "Option D"],
  correct: 2, // Index of correct answer (0-based)
  category: "Your Category"
}
```

### Styling Images
Modify `imageGenerator.js` to customize:
- Background colors and transparency
- Text fonts and sizes
- Decorative elements
- Image dimensions

### Bot Responses
Customize messages in `bot.js`:
- Success/failure messages
- Encouragement phrases
- Embed colors and styling

## Technical Details

### Dependencies
- **discord.js**: Discord API wrapper
- **canvas**: Image generation library
- **dotenv**: Environment variable management

### Performance Features
- Automatic cleanup of temporary files
- Expired quiz session management
- Memory-efficient image generation
- Optimized button interaction handling

## Troubleshooting

### Common Issues

1. **Bot not responding to commands**
   - Verify bot token in `.env`
   - Check bot permissions in Discord server
   - Ensure bot is online (check console logs)

2. **Image generation errors**
   - Install canvas dependencies for your OS
   - Check temp directory permissions
   - Verify sufficient disk space

3. **Commands not appearing**
   - Wait a few minutes for Discord to sync commands
   - Check bot has "applications.commands" scope
   - Restart the bot if needed

### Canvas Installation Issues

**Windows:**
```bash
npm install --global windows-build-tools
npm install canvas
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
npm install canvas
```

**macOS:**
```bash
brew install pkg-config cairo pango libpng jpeg giflib librsvg
npm install canvas
```

## Support

For issues or questions:
1. Check the troubleshooting section
2. Verify all dependencies are installed correctly
3. Check console logs for error messages
4. Ensure Discord bot permissions are properly configured

## License

MIT License - Feel free to modify and distribute as needed.
