const { Client, GatewayIntentBits, SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const { getRandomQuestion, getCategories } = require('./questions');
const ImageGenerator = require('./imageGenerator');
const UserScoreManager = require('./userScores');
require('dotenv').config();

class QuizBot {
  constructor() {
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
    });
    
    this.imageGenerator = new ImageGenerator();
    this.scoreManager = new UserScoreManager();
    this.activeQuizzes = new Map(); // Store active quiz sessions
    this.questionCounter = new Map(); // Track question numbers per user
    
    this.setupEventHandlers();
    this.setupCommands();
  }

  setupEventHandlers() {
    this.client.once('ready', () => {
      console.log(`✅ ${this.client.user.tag} is online and ready!`);
      console.log(`📊 Serving ${this.client.guilds.cache.size} servers`);
    });

    this.client.on('interactionCreate', async (interaction) => {
      if (interaction.isChatInputCommand()) {
        await this.handleSlashCommand(interaction);
      } else if (interaction.isButton()) {
        await this.handleButtonInteraction(interaction);
      }
    });
  }

  async setupCommands() {
    const commands = [
      new SlashCommandBuilder()
        .setName('quiz')
        .setDescription('Start a new quiz!')
        .addStringOption(option =>
          option.setName('category')
            .setDescription('Choose a quiz category')
            .setRequired(false)
            .addChoices(
              { name: 'All Categories', value: 'all' },
              { name: 'General Knowledge', value: 'general' },
              { name: 'Science', value: 'science' },
              { name: 'History', value: 'history' }
            )
        ),
      
      new SlashCommandBuilder()
        .setName('stats')
        .setDescription('View your quiz statistics'),
      
      new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('View the quiz leaderboard'),
      
      new SlashCommandBuilder()
        .setName('reset-stats')
        .setDescription('Reset your quiz statistics')
    ];

    // Register commands when bot is ready
    this.client.once('ready', async () => {
      try {
        console.log('🔄 Refreshing application commands...');
        await this.client.application.commands.set(commands);
        console.log('✅ Application commands refreshed successfully!');
      } catch (error) {
        console.error('❌ Error refreshing commands:', error);
      }
    });
  }

  async handleSlashCommand(interaction) {
    const { commandName, options } = interaction;

    switch (commandName) {
      case 'quiz':
        const category = options.getString('category') || 'all';
        await this.startQuiz(interaction, category);
        break;
      
      case 'stats':
        await this.showUserStats(interaction);
        break;
      
      case 'leaderboard':
        await this.showLeaderboard(interaction);
        break;
      
      case 'reset-stats':
        await this.resetUserStats(interaction);
        break;
    }
  }

  async handleButtonInteraction(interaction) {
    const [action, ...params] = interaction.customId.split('_');

    switch (action) {
      case 'answer':
        const [questionId, selectedOption] = params;
        await this.handleAnswer(interaction, questionId, parseInt(selectedOption));
        break;
      
      case 'newquiz':
        const category = params[0] || 'all';
        await this.startNewQuiz(interaction, category);
        break;
    }
  }

  async startQuiz(interaction, category = 'all') {
    await interaction.deferReply();
    
    // Reset question counter for new quiz session
    this.questionCounter.set(interaction.user.id, 1);
    
    const question = getRandomQuestion(category);
    const questionNumber = this.questionCounter.get(interaction.user.id);
    
    // Store the active quiz
    this.activeQuizzes.set(interaction.user.id, {
      question,
      category,
      timestamp: Date.now()
    });

    await this.sendQuestionMessage(interaction, question, category, questionNumber, true);
  }

  async startNewQuiz(interaction, category = 'all') {
    // Increment question counter
    const currentCount = this.questionCounter.get(interaction.user.id) || 0;
    this.questionCounter.set(interaction.user.id, currentCount + 1);
    
    const question = getRandomQuestion(category);
    const questionNumber = this.questionCounter.get(interaction.user.id);
    
    // Store the new active quiz
    this.activeQuizzes.set(interaction.user.id, {
      question,
      category,
      timestamp: Date.now()
    });

    await this.sendQuestionMessage(interaction, question, category, questionNumber, false);
  }

  async sendQuestionMessage(interaction, question, category, questionNumber, isInitial = false) {
    try {
      // Generate question image
      const imageBuffer = await this.imageGenerator.generateQuestionImage(question.question, questionNumber);
      const attachment = new AttachmentBuilder(imageBuffer, { name: 'question.png' });

      // Create option buttons (gray style)
      const optionButtons = question.options.map((option, index) => 
        new ButtonBuilder()
          .setCustomId(`answer_${question.id}_${index}`)
          .setLabel(`${String.fromCharCode(65 + index)}. ${option}`)
          .setStyle(ButtonStyle.Secondary)
      );

      // Create "New Quiz?" button (distinct style)
      const newQuizButton = new ButtonBuilder()
        .setCustomId(`newquiz_${category}`)
        .setLabel('🎯 New Quiz?')
        .setStyle(ButtonStyle.Primary);

      // Arrange buttons in rows (max 5 buttons per row)
      const rows = [];
      for (let i = 0; i < optionButtons.length; i += 5) {
        const row = new ActionRowBuilder()
          .addComponents(optionButtons.slice(i, i + 5));
        rows.push(row);
      }

      // Add the "New Quiz?" button in its own row
      const newQuizRow = new ActionRowBuilder().addComponents(newQuizButton);
      rows.push(newQuizRow);

      // Create embed with question info
      const embed = new EmbedBuilder()
        .setTitle(`📚 Quiz Time! (Question ${questionNumber})`)
        .setDescription(`**Category:** ${question.category}\n**Choose your answer by clicking the buttons below!**`)
        .setImage('attachment://question.png')
        .setColor(0x5865F2)
        .setFooter({ text: 'Click "New Quiz?" for another question!' });

      const messageOptions = {
        embeds: [embed],
        files: [attachment],
        components: rows
      };

      if (isInitial) {
        await interaction.editReply(messageOptions);
      } else {
        await interaction.update(messageOptions);
      }

    } catch (error) {
      console.error('Error sending question:', error);
      const errorMessage = isInitial ? 'Sorry, there was an error generating the quiz question.' : 'Error loading new question.';
      
      if (isInitial) {
        await interaction.editReply({ content: errorMessage });
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    }
  }

  async handleAnswer(interaction, questionId, selectedOption) {
    const userId = interaction.user.id;
    const activeQuiz = this.activeQuizzes.get(userId);

    if (!activeQuiz || activeQuiz.question.id != questionId) {
      await interaction.reply({
        content: '❌ This question has expired. Please start a new quiz!',
        ephemeral: true
      });
      return;
    }

    const question = activeQuiz.question;
    const isCorrect = selectedOption === question.correct;
    const correctAnswer = question.options[question.correct];
    const userAnswer = question.options[selectedOption];

    // Record the answer for statistics
    this.scoreManager.recordAnswer(userId, isCorrect);
    const stats = this.scoreManager.getUserStats(userId);

    // Create response embed
    const embed = new EmbedBuilder()
      .setColor(isCorrect ? 0x00FF00 : 0xFF0000)
      .setTitle(isCorrect ? '✅ Correct!' : '❌ Incorrect!')
      .addFields(
        { name: 'Your Answer', value: userAnswer, inline: true },
        { name: 'Correct Answer', value: correctAnswer, inline: true },
        { name: 'Your Stats', value: `${stats.correct}/${stats.total} (${stats.percentage}%)\nStreak: ${stats.streak} | Best: ${stats.bestStreak}`, inline: false }
      );

    if (isCorrect) {
      const encouragements = ['Great job!', 'Excellent!', 'Well done!', 'Perfect!', 'Outstanding!'];
      const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
      embed.setDescription(`🎉 ${randomEncouragement}`);
      
      if (stats.streak > 1) {
        embed.addFields({ name: '🔥 Streak Bonus!', value: `You're on fire with ${stats.streak} correct answers in a row!`, inline: false });
      }
    } else {
      const motivations = ['Keep trying!', 'You\'ll get it next time!', 'Don\'t give up!', 'Practice makes perfect!'];
      const randomMotivation = motivations[Math.floor(Math.random() * motivations.length)];
      embed.setDescription(`💪 ${randomMotivation}`);
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async showUserStats(interaction) {
    const stats = this.scoreManager.getUserStats(interaction.user.id);
    
    const embed = new EmbedBuilder()
      .setTitle(`📊 ${interaction.user.displayName}'s Quiz Statistics`)
      .setColor(0x5865F2)
      .addFields(
        { name: '🎯 Accuracy', value: `${stats.correct}/${stats.total} (${stats.percentage}%)`, inline: true },
        { name: '🔥 Current Streak', value: `${stats.streak}`, inline: true },
        { name: '🏆 Best Streak', value: `${stats.bestStreak}`, inline: true }
      )
      .setThumbnail(interaction.user.displayAvatarURL())
      .setTimestamp();

    if (stats.total === 0) {
      embed.setDescription('You haven\'t answered any questions yet! Use `/quiz` to get started.');
    } else if (stats.percentage >= 80) {
      embed.setDescription('🌟 Excellent performance! You\'re a quiz master!');
    } else if (stats.percentage >= 60) {
      embed.setDescription('👍 Good job! Keep up the great work!');
    } else {
      embed.setDescription('📚 Keep practicing to improve your score!');
    }

    await interaction.reply({ embeds: [embed] });
  }

  async showLeaderboard(interaction) {
    const leaderboard = this.scoreManager.getLeaderboard();
    
    const embed = new EmbedBuilder()
      .setTitle('🏆 Quiz Leaderboard')
      .setColor(0xFFD700)
      .setTimestamp();

    if (leaderboard.length === 0) {
      embed.setDescription('No one has completed enough questions yet! Be the first to answer at least 3 questions.');
    } else {
      const leaderboardText = leaderboard.map((entry, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        return `${medal} <@${entry.userId}> - ${entry.percentage}% (${entry.correct}/${entry.total}) | Best Streak: ${entry.bestStreak}`;
      }).join('\n');
      
      embed.setDescription(leaderboardText);
    }

    await interaction.reply({ embeds: [embed] });
  }

  async resetUserStats(interaction) {
    this.scoreManager.resetUserStats(interaction.user.id);
    this.questionCounter.delete(interaction.user.id);
    
    const embed = new EmbedBuilder()
      .setTitle('🔄 Statistics Reset')
      .setDescription('Your quiz statistics have been reset successfully!')
      .setColor(0x00FF00);

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  // Clean up expired quizzes (optional, for memory management)
  cleanupExpiredQuizzes() {
    const now = Date.now();
    const expireTime = 30 * 60 * 1000; // 30 minutes

    for (const [userId, quiz] of this.activeQuizzes.entries()) {
      if (now - quiz.timestamp > expireTime) {
        this.activeQuizzes.delete(userId);
      }
    }
  }

  async start() {
    try {
      await this.client.login(process.env.DISCORD_TOKEN);
      
      // Clean up expired quizzes every 10 minutes
      setInterval(() => {
        this.cleanupExpiredQuizzes();
        this.imageGenerator.cleanupTempFiles();
      }, 10 * 60 * 1000);
      
    } catch (error) {
      console.error('❌ Error starting bot:', error);
    }
  }
}

// Start the bot
const bot = new QuizBot();
bot.start();
