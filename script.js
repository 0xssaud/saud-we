// دمج جميع الأسئلة من الملفات المختلفة
function loadAllQuestions() {
    const allQuestions = {
        general: [],
        abilities: [],
        chemistry: []
    };
    
    // الأسئلة الأصلية
    const originalQuestions = {
        general: [
            {
                question: "أول عاصمة للمملكة العربية السعودية؟",
                options: ["الرياض", "الدرعية", "مكة", "جدة"],
                correct: 1,
                hint: "كانت مقر الدولة السعودية الأولى"
            },
            {
                question: "مين مؤسس شركة مايكروسوفت؟",
                options: ["إيلون ماسك", "بيل غيتس", "ستيف جوبز", "مارك زوكربيرغ"],
                correct: 1,
                hint: "أغنى رجل في العالم لفترة طويلة"
            },
            {
                question: "كم عدد قارات العالم؟",
                options: ["5", "6", "7", "8"],
                correct: 2,
                hint: "آسيا وأفريقيا وأوروبا وأمريكا الشمالية وأمريكا الجنوبية وأستراليا والقارة القطبية الجنوبية"
            },
            {
                question: "ما هي عاصمة اليابان؟",
                options: ["أوساكا", "طوكيو", "كيوتو", "هيروشيما"],
                correct: 1,
                hint: "المدينة التي استضافت الألعاب الأولمبية 2021"
            }
        ],
        abilities: [
            {
                question: "إذا كان 3x + 5 = 20، كم قيمة x؟",
                options: ["5", "10", "15", "20"],
                correct: 0,
                hint: "اطرح 5 من الطرفين ثم اقسم على 3"
            },
            {
                question: "سرعة سيارة 80 كم/ساعة، كم تقطع في 3 ساعات؟",
                options: ["120", "180", "200", "240"],
                correct: 2,
                hint: "المسافة = السرعة × الزمن"
            },
            {
                question: "ما هو 25% من 200؟",
                options: ["25", "50", "75", "100"],
                correct: 1,
                hint: "25% يعني ربع العدد"
            },
            {
                question: "إذا كان عمر أحمد ضعف عمر سارة، وعمر سارة 12 سنة، كم عمر أحمد؟",
                options: ["18", "20", "24", "30"],
                correct: 2,
                hint: "ضعف يعني مرتين"
            }
        ],
        chemistry: [
            {
                question: "ما هو رمز عنصر الصوديوم؟",
                options: ["Na", "S", "N", "So"],
                correct: 0,
                hint: "من الكلمة اللاتينية Natrium"
            },
            {
                question: "عدد إلكترونات ذرة الأكسجين؟",
                options: ["6", "8", "12", "16"],
                correct: 1,
                hint: "نفس العدد الذري للأكسجين"
            },
            {
                question: "ما هو رمز الماء الكيميائي؟",
                options: ["H2O", "CO2", "NaCl", "O2"],
                correct: 0,
                hint: "ذرتان هيدروجين وذرة أكسجين واحدة"
            },
            {
                question: "كم عدد عناصر الجدول الدوري تقريباً؟",
                options: ["92", "108", "118", "125"],
                correct: 2,
                hint: "أكثر من 100 عنصر بقليل"
            }
        ]
    };
    
    // دمج الأسئلة الأصلية
    Object.keys(originalQuestions).forEach(category => {
        allQuestions[category] = [...originalQuestions[category]];
    });
    
    // دمج الأسئلة من الملفات الجديدة
    const questionParts = [
        typeof part1Questions !== 'undefined' ? part1Questions : null,
        typeof part2Questions !== 'undefined' ? part2Questions : null,
        typeof part3Questions !== 'undefined' ? part3Questions : null,
        typeof part4Questions !== 'undefined' ? part4Questions : null,
        typeof part5Questions !== 'undefined' ? part5Questions : null
    ];
    
    questionParts.forEach(part => {
        if (part) {
            Object.keys(part).forEach(category => {
                if (allQuestions[category] && part[category]) {
                    allQuestions[category] = allQuestions[category].concat(part[category]);
                }
            });
        }
    });
    
    return allQuestions;
}

// بيانات الأسئلة - يتم تحميلها ديناميكياً
let questionsDatabase = {};

// متغيرات اللعبة
let currentUser = 'سعود وليد خالد المطيري';
let currentCategory = '';
let currentQuestionIndex = 0;
let currentQuestions = [];
let userScore = 0;
let sessionStats = {
    correct: 0,
    wrong: 0,
    sessionPoints: 0
};
let questionStartTime = 0;
let hintUsed = false;

// نظام حفظ البيانات
const gameData = {
    load: function() {
        const saved = localStorage.getItem('quizGameData');
        if (saved) {
            const data = JSON.parse(saved);
            userScore = data.userScore || 0;
            return data;
        }
        return { userScore: 0, progress: {} };
    },
    
    save: function() {
        const data = {
            userScore: userScore,
            progress: {
                category: currentCategory,
                questionIndex: currentQuestionIndex,
                sessionStats: sessionStats
            }
        };
        localStorage.setItem('quizGameData', JSON.stringify(data));
    }
};

// نظام المستويات
function getUserLevel(points) {
    if (points < 500) return 'مبتدئ';
    if (points < 1500) return 'متوسط';
    return 'محترف';
}

// نظام التصنيفات
function getUserTier(points) {
    if (points < 200) return { name: 'Bronze', icon: '🥉', color: '#cd7f32' };
    if (points < 500) return { name: 'Silver', icon: '🥈', color: '#c0c0c0' };
    if (points < 1000) return { name: 'Gold', icon: '🥇', color: '#ffd700' };
    if (points < 2000) return { name: 'Platinum', icon: '💎', color: '#e5e4e2' };
    if (points < 3500) return { name: 'Diamond', icon: '💠', color: '#b9f2ff' };
    if (points < 5000) return { name: 'Master', icon: '👑', color: '#9932cc' };
    return { name: 'Grand Master', icon: '🔥', color: '#ff4500' };
}

// نظام الترتيب
const leaderboard = {
    data: [],
    autoRefreshInterval: null,
    
    load: function() {
        const saved = localStorage.getItem('leaderboardData');
        if (saved) {
            this.data = JSON.parse(saved);
        }
        // إضافة المستخدم الحالي إذا لم يكن موجوداً
        const userExists = this.data.find(player => player.name === currentUser);
        if (!userExists) {
            this.data.push({ name: currentUser, points: userScore });
        }
    },
    
    save: function() {
        localStorage.setItem('leaderboardData', JSON.stringify(this.data));
    },
    
    update: function() {
        // تحديث نقاط المستخدم الحالي
        const userIndex = this.data.findIndex(player => player.name === currentUser);
        if (userIndex !== -1) {
            this.data[userIndex].points = userScore;
        } else {
            this.data.push({ name: currentUser, points: userScore });
        }
        
        // ترتيب حسب النقاط
        this.data.sort((a, b) => b.points - a.points);
        this.save();
    },
    
    display: function() {
        this.update();
        const container = document.getElementById('leaderboard-content');
        container.innerHTML = '';
        
        if (this.data.length === 0) {
            container.innerHTML = '<div class="empty-leaderboard">لا يوجد طلاب في الترتيب بعد</div>';
            return;
        }
        
        this.data.forEach((player, index) => {
            const item = document.createElement('div');
            item.className = `leaderboard-item ${index < 3 ? `top-${index + 1}` : ''}`;
            
            const rank = index + 1;
            const tier = getUserTier(player.points);
            const rankDisplay = rank <= 25 ? `Top ${rank}` : `#${rank}`;
            
            item.innerHTML = `
                <div class="rank-section">
                    <span class="rank-number ${rank <= 25 ? 'top-rank' : ''}">${rankDisplay}</span>
                    <span class="tier-badge" style="color: ${tier.color}">
                        ${tier.icon} ${tier.name}
                    </span>
                </div>
                <div class="player-info">
                    <span class="player-name">${player.name}</span>
                    <span class="player-points">${player.points} نقطة</span>
                </div>
            `;
            
            container.appendChild(item);
        });
    },
    
    startAutoRefresh: function() {
        this.stopAutoRefresh(); // إيقاف أي تحديث سابق
        this.autoRefreshInterval = setInterval(() => {
            if (document.getElementById('leaderboard-page').classList.contains('active')) {
                this.display();
            }
        }, 10000); // كل 10 ثوانٍ
    },
    
    stopAutoRefresh: function() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }
};

// تحديث واجهة المستخدم
function updateUI() {
    const tier = getUserTier(userScore);
    document.getElementById('total-points').textContent = userScore;
    document.getElementById('user-level').textContent = getUserLevel(userScore);
    document.getElementById('user-tier').textContent = `${tier.icon} ${tier.name}`;
    document.getElementById('user-tier').style.color = tier.color;
    document.getElementById('current-points').textContent = `النقاط: ${userScore}`;
    document.getElementById('user-level-quiz').textContent = getUserLevel(userScore);
}

// عرض الصفحات
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId + '-page').classList.add('active');
    
    if (pageId === 'leaderboard') {
        leaderboard.display();
        leaderboard.startAutoRefresh();
    } else {
        leaderboard.stopAutoRefresh();
    }
}

// بدء الاختبار
function startQuiz(category) {
    currentCategory = category;
    currentQuestions = [...questionsDatabase[category]];
    currentQuestionIndex = 0;
    sessionStats = { correct: 0, wrong: 0, sessionPoints: 0 };
    
    // خلط الأسئلة
    currentQuestions = currentQuestions.sort(() => Math.random() - 0.5);
    
    showPage('quiz');
    displayQuestion();
}

// عرض السؤال
function displayQuestion() {
    if (currentQuestionIndex >= currentQuestions.length) {
        showResults();
        return;
    }
    
    const question = currentQuestions[currentQuestionIndex];
    questionStartTime = Date.now();
    hintUsed = false;
    
    // تحديث معلومات السؤال
    document.getElementById('question-number').textContent = `السؤال ${currentQuestionIndex + 1}`;
    document.getElementById('current-category').textContent = getCategoryName(currentCategory);
    document.getElementById('question-text').textContent = question.question;
    
    // إخفاء العناصر
    document.getElementById('hint-text').style.display = 'none';
    document.getElementById('feedback').style.display = 'none';
    document.getElementById('next-question-btn').style.display = 'none';
    document.getElementById('new-quiz-btn').style.display = 'none';
    
    // تفعيل الأزرار
    document.getElementById('hint-btn').disabled = false;
    document.getElementById('dont-know-btn').disabled = false;
    
    // عرض الخيارات
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option';
        button.textContent = option;
        button.onclick = () => selectAnswer(index);
        container.appendChild(button);
    });
    
    updateUI();
}

// اختيار الإجابة
function selectAnswer(selectedIndex) {
    const question = currentQuestions[currentQuestionIndex];
    const isCorrect = selectedIndex === question.correct;
    const timeTaken = Date.now() - questionStartTime;
    
    // تعطيل جميع الخيارات
    document.querySelectorAll('.option').forEach((option, index) => {
        option.disabled = true;
        option.classList.add('disabled');
        
        if (index === question.correct) {
            option.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            option.classList.add('incorrect');
        }
    });
    
    // تعطيل أزرار المساعدة
    document.getElementById('hint-btn').disabled = true;
    document.getElementById('dont-know-btn').disabled = true;
    
    // حساب النقاط
    let points = 0;
    if (isCorrect) {
        points = 100;
        
        // بونص السرعة (إذا أجاب في أقل من 10 ثوانٍ)
        if (timeTaken < 10000 && !hintUsed) {
            points += 50;
            showSpeedBonus();
        }
        
        sessionStats.correct++;
        userScore += points;
        sessionStats.sessionPoints += points;
        
        showFeedback('صحيح! 🎉', 'correct');
    } else {
        sessionStats.wrong++;
        showFeedback('خطأ! ❌', 'incorrect');
    }
    
    // حفظ التقدم
    gameData.save();
    updateUI();
    
    // إظهار زر التالي
    if (currentQuestionIndex < currentQuestions.length - 1) {
        document.getElementById('next-question-btn').style.display = 'block';
    } else {
        setTimeout(showResults, 2000);
    }
    
    // إظهار زر اختبار جديد
    document.getElementById('new-quiz-btn').style.display = 'block';
}

// إظهار بونص السرعة
function showSpeedBonus() {
    const bonus = document.createElement('div');
    bonus.className = 'speed-bonus';
    bonus.textContent = '⚡ بونص السرعة: +50 نقطة!';
    document.querySelector('.question-container').appendChild(bonus);
    
    setTimeout(() => {
        bonus.remove();
    }, 3000);
}

// إظهار التلميح
function showHint() {
    const question = currentQuestions[currentQuestionIndex];
    document.getElementById('hint-text').textContent = `💡 تلميح: ${question.hint}`;
    document.getElementById('hint-text').style.display = 'block';
    
    // خصم النقاط
    userScore = Math.max(0, userScore - 40);
    sessionStats.sessionPoints -= 40;
    hintUsed = true;
    
    // تعطيل زر التلميح
    document.getElementById('hint-btn').disabled = true;
    
    updateUI();
    gameData.save();
}

// ما عرفت
function dontKnow() {
    // خصم النقاط
    userScore = Math.max(0, userScore - 75);
    sessionStats.sessionPoints -= 75;
    sessionStats.wrong++;
    
    // إظهار الخيارات مع تمييز الإجابة الصحيحة
    const question = currentQuestions[currentQuestionIndex];
    document.querySelectorAll('.option').forEach((option, index) => {
        option.disabled = true;
        option.classList.add('disabled');
        
        if (index === question.correct) {
            option.classList.add('correct');
        }
    });
    
    // تعطيل الأزرار
    document.getElementById('hint-btn').disabled = true;
    document.getElementById('dont-know-btn').disabled = true;
    
    showFeedback('الإجابة الصحيحة موضحة باللون الأخضر', 'incorrect');
    
    updateUI();
    gameData.save();
    
    // إظهار الأزرار
    if (currentQuestionIndex < currentQuestions.length - 1) {
        document.getElementById('next-question-btn').style.display = 'block';
    } else {
        setTimeout(showResults, 2000);
    }
    document.getElementById('new-quiz-btn').style.display = 'block';
}

// إظهار رد الفعل
function showFeedback(message, type) {
    const feedback = document.getElementById('feedback');
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
    feedback.style.display = 'block';
}

// السؤال التالي
function nextQuestion() {
    currentQuestionIndex++;
    displayQuestion();
}

// عرض النتائج
function showResults() {
    document.getElementById('correct-answers').textContent = sessionStats.correct;
    document.getElementById('wrong-answers').textContent = sessionStats.wrong;
    document.getElementById('session-points').textContent = sessionStats.sessionPoints;
    document.getElementById('final-level').textContent = getUserLevel(userScore);
    
    showPage('results');
}

// متابعة الاختبار
function continueQuiz() {
    showPage('category');
}

// اختبار جديد
function newQuiz() {
    showPage('category');
}

// الحصول على اسم الفئة
function getCategoryName(category) {
    const names = {
        general: 'أسئلة عامة',
        abilities: 'قدرات',
        chemistry: 'كيمياء'
    };
    return names[category] || category;
}

// تهيئة الموقع
function initializeApp() {
    // تحميل جميع الأسئلة من الملفات
    questionsDatabase = loadAllQuestions();
    
    // تحميل البيانات المحفوظة
    const savedData = gameData.load();
    userScore = savedData.userScore || 0;
    
    // تحميل بيانات الترتيب
    leaderboard.load();
    
    updateUI();
    
    // ربط الأحداث
    document.getElementById('leaderboard-btn').onclick = () => showPage('leaderboard');
    document.getElementById('start-quiz-btn').onclick = () => showPage('category');
    
    // أزرار الفئات
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.onclick = () => startQuiz(btn.dataset.category);
    });
    
    // أزرار الاختبار
    document.getElementById('hint-btn').onclick = showHint;
    document.getElementById('dont-know-btn').onclick = dontKnow;
    document.getElementById('next-question-btn').onclick = nextQuestion;
    document.getElementById('new-quiz-btn').onclick = newQuiz;
    document.getElementById('continue-quiz-btn').onclick = continueQuiz;
}

// تشغيل التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initializeApp);

// حفظ التقدم عند إغلاق الصفحة
window.addEventListener('beforeunload', () => {
    gameData.save();
});
