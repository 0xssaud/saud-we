class UserScoreManager {
  constructor() {
    this.scores = new Map(); // userId -> { correct: number, total: number, streak: number }
  }

  // Initialize user if not exists
  initializeUser(userId) {
    if (!this.scores.has(userId)) {
      this.scores.set(userId, {
        correct: 0,
        total: 0,
        streak: 0,
        bestStreak: 0
      });
    }
  }

  // Record an answer
  recordAnswer(userId, isCorrect) {
    this.initializeUser(userId);
    const userScore = this.scores.get(userId);
    
    userScore.total++;
    if (isCorrect) {
      userScore.correct++;
      userScore.streak++;
      userScore.bestStreak = Math.max(userScore.bestStreak, userScore.streak);
    } else {
      userScore.streak = 0;
    }
    
    this.scores.set(userId, userScore);
  }

  // Get user stats
  getUserStats(userId) {
    this.initializeUser(userId);
    const stats = this.scores.get(userId);
    const percentage = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    
    return {
      correct: stats.correct,
      total: stats.total,
      percentage: percentage,
      streak: stats.streak,
      bestStreak: stats.bestStreak
    };
  }

  // Get leaderboard (top 10 users by percentage)
  getLeaderboard() {
    const leaderboard = [];
    
    for (const [userId, stats] of this.scores.entries()) {
      if (stats.total >= 3) { // Only include users with at least 3 questions answered
        const percentage = Math.round((stats.correct / stats.total) * 100);
        leaderboard.push({
          userId,
          percentage,
          correct: stats.correct,
          total: stats.total,
          bestStreak: stats.bestStreak
        });
      }
    }
    
    return leaderboard
      .sort((a, b) => {
        if (b.percentage !== a.percentage) return b.percentage - a.percentage;
        if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
        return b.total - a.total;
      })
      .slice(0, 10);
  }

  // Reset user stats
  resetUserStats(userId) {
    this.scores.delete(userId);
  }

  // Get total users count
  getTotalUsers() {
    return this.scores.size;
  }
}

module.exports = UserScoreManager;
