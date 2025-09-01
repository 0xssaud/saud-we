// قاعدة بيانات الأسئلة العربية - 250 سؤال
const questions = {
  general: [
    {
      question: "ما هي عاصمة المملكة العربية السعودية؟",
      options: ["جدة", "الرياض", "مكة", "الدمام"],
      correct: 1,
      hint: "المدينة الرئيسية في نجد"
    },
    {
      question: "كم عدد قارات العالم؟",
      options: ["5", "6", "7", "8"],
      correct: 2,
      hint: "آسيا وأفريقيا وأوروبا وأمريكا الشمالية والجنوبية وأستراليا والقطب الجنوبي"
    },
    {
      question: "Who painted the Mona Lisa?",
      options: ["Van Gogh", "Picasso", "Leonardo da Vinci", "Michelangelo"],
      correct: 2,
      category: "Art"
    },
    {
      question: "What is the largest mammal in the world?",
      options: ["Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
      correct: 1,
      category: "Biology"
    },
    {
      question: "In which year did World War II end?",
      options: ["1944", "1945", "1946", "1947"],
      correct: 1,
      category: "History"
    },
    {
      question: "What is the chemical symbol for gold?",
      options: ["Go", "Gd", "Au", "Ag"],
      correct: 2,
      category: "Chemistry"
    },
    {
      question: "Which programming language is known for its use in web development?",
      options: ["Python", "JavaScript", "C++", "Java"],
      correct: 1,
      category: "Technology"
    },
    {
      question: "What is the smallest country in the world?",
      options: ["Monaco", "Nauru", "Vatican City", "San Marino"],
      correct: 2,
      category: "Geography"
    },
    {
      question: "Who wrote 'Romeo and Juliet'?",
      options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
      correct: 1,
      category: "Literature"
    },
    {
      question: "What is the speed of light in vacuum?",
      options: ["299,792,458 m/s", "300,000,000 m/s", "299,000,000 m/s", "298,792,458 m/s"],
      correct: 0,
      category: "Physics"
    }
  ],
  science: [
    {
      question: "What is the atomic number of carbon?",
      options: ["4", "6", "8", "12"],
      correct: 1,
      category: "Chemistry"
    },
    {
      question: "Which force keeps planets in orbit around the sun?",
      options: ["Electromagnetic", "Nuclear", "Gravitational", "Magnetic"],
      correct: 2,
      category: "Physics"
    },
    {
      question: "What is the powerhouse of the cell?",
      options: ["Nucleus", "Ribosome", "Mitochondria", "Endoplasmic Reticulum"],
      correct: 2,
      category: "Biology"
    }
  ],
  history: [
    {
      question: "Who was the first person to walk on the moon?",
      options: ["Buzz Aldrin", "Neil Armstrong", "John Glenn", "Alan Shepard"],
      correct: 1,
      category: "Space History"
    },
    {
      question: "In which year did the Berlin Wall fall?",
      options: ["1987", "1988", "1989", "1990"],
      correct: 2,
      category: "Modern History"
    },
    {
      question: "Who was the first President of the United States?",
      options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
      correct: 2,
      category: "American History"
    }
  ]
};

// Function to get a random question from all categories or a specific category
function getRandomQuestion(category = 'all') {
  let questionPool = [];
  
  if (category === 'all') {
    // Combine all questions from all categories
    Object.values(questions).forEach(categoryQuestions => {
      questionPool = questionPool.concat(categoryQuestions);
    });
  } else if (questions[category]) {
    questionPool = questions[category];
  } else {
    // Default to general if category doesn't exist
    questionPool = questions.general;
  }
  
  const randomIndex = Math.floor(Math.random() * questionPool.length);
  return { ...questionPool[randomIndex], id: randomIndex };
}

// Function to get available categories
function getCategories() {
  return Object.keys(questions);
}

module.exports = {
  questions,
  getRandomQuestion,
  getCategories
};
