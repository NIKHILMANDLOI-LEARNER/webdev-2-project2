import axios from 'axios';

const API_KEY = import.meta.env.VITE_AI_API_KEY || '';
const API_URL = import.meta.env.VITE_AI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

const aiApi = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const mockResponses = {
  summary: (topic) => `## Summary: ${topic}

**Key Concepts:**
• ${topic} is a fundamental concept in computer science and mathematics
• It involves understanding core principles and their practical applications
• Mastery requires both theoretical knowledge and hands-on practice

**Important Points:**
1. **Definition**: ${topic} refers to the systematic study and application of its core principles
2. **Applications**: Widely used in software development, data analysis, and problem-solving
3. **Prerequisites**: Basic understanding of related foundational concepts

**Study Tips:**
- Start with the fundamentals before moving to advanced topics
- Practice with real-world examples and coding exercises
- Review and revise regularly using spaced repetition
- Connect concepts to previously learned material

*This is a demo summary. Connect an AI API key for personalized content.*`,

  questions: (topic) => `## Practice Questions: ${topic}

**Multiple Choice:**

1. Which of the following best describes ${topic}?
   - A) A simple data structure
   - B) A fundamental concept with broad applications ✓
   - C) An obsolete programming technique
   - D) A hardware component

2. What is the primary advantage of understanding ${topic}?
   - A) It's only useful for exams
   - B) It provides a foundation for advanced problem-solving ✓
   - C) It has no practical application
   - D) It's required by law

**Short Answer:**

3. Explain the key principles of ${topic} in your own words.

4. Describe a real-world scenario where ${topic} would be applied.

5. Compare and contrast ${topic} with a related concept you have studied.

**Problem Solving:**

6. Given a practical scenario involving ${topic}, outline a step-by-step approach to solve it.

7. Identify potential edge cases when working with ${topic}.

*These are demo questions. Connect an AI API key for personalized content.*`,

  flashcards: (topic) => `## Flashcards: ${topic}

---

**Card 1**
📋 **Front:** What is ${topic}?
💡 **Back:** ${topic} is a key concept that involves understanding and applying fundamental principles to solve complex problems efficiently.

---

**Card 2**
📋 **Front:** What are the main components of ${topic}?
💡 **Back:** The main components include: core theory, practical implementation, optimization techniques, and real-world applications.

---

**Card 3**
📋 **Front:** Why is ${topic} important for students?
💡 **Back:** It builds critical thinking skills, forms the basis for advanced topics, and is frequently tested in examinations and interviews.

---

**Card 4**
📋 **Front:** Name three real-world applications of ${topic}.
💡 **Back:** 1) Software engineering 2) Data analysis and processing 3) Algorithm design and optimization

---

**Card 5**
📋 **Front:** What common mistakes should you avoid when studying ${topic}?
💡 **Back:** 1) Memorizing without understanding 2) Skipping foundational concepts 3) Not practicing with hands-on exercises

*These are demo flashcards. Connect an AI API key for personalized content.*`,
};

export const generateSummary = async (topic) => {
  if (!API_KEY) {
    await new Promise(r => setTimeout(r, 1500));
    return mockResponses.summary(topic);
  }

  try {
    const response = await aiApi.post(
      `${API_URL}?key=${API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Generate a comprehensive study summary for the topic: "${topic}". Include key concepts, important points, definitions, applications, and study tips. Format with markdown headers and bullet points.`
          }]
        }]
      }
    );
    return response.data.candidates?.[0]?.content?.parts?.[0]?.text || 'No summary generated.';
  } catch (error) {
    throw new Error(error.response?.data?.error?.message || 'Failed to generate summary. Please try again.');
  }
};

export const generateQuestions = async (topic) => {
  if (!API_KEY) {
    await new Promise(r => setTimeout(r, 1500));
    return mockResponses.questions(topic);
  }

  try {
    const response = await aiApi.post(
      `${API_URL}?key=${API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Generate practice questions for the topic: "${topic}". Include multiple choice questions with answers marked, short answer questions, and problem-solving questions. Format with markdown.`
          }]
        }]
      }
    );
    return response.data.candidates?.[0]?.content?.parts?.[0]?.text || 'No questions generated.';
  } catch (error) {
    throw new Error(error.response?.data?.error?.message || 'Failed to generate questions. Please try again.');
  }
};

export const generateFlashcards = async (topic) => {
  if (!API_KEY) {
    await new Promise(r => setTimeout(r, 1500));
    return mockResponses.flashcards(topic);
  }

  try {
    const response = await aiApi.post(
      `${API_URL}?key=${API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Generate study flashcards for the topic: "${topic}". Create 5-8 flashcards with a front (question) and back (answer) format. Format using markdown with clear Front/Back labels.`
          }]
        }]
      }
    );
    return response.data.candidates?.[0]?.content?.parts?.[0]?.text || 'No flashcards generated.';
  } catch (error) {
    throw new Error(error.response?.data?.error?.message || 'Failed to generate flashcards. Please try again.');
  }
};
