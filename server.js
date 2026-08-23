import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;

// Startup verification - NEVER log the key secret
if (apiKey && apiKey.trim().length > 0) {
  console.log('Gemini API key loaded: yes');
} else {
  console.log('Gemini API key loaded: no');
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// JSON Schema definition for structured Gemini output
const studyPlanSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Short overall study assessment'
    },
    priorities: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of highest priority focus subjects and topics'
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 practical study recommendations for the student'
    },
    sessions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          day: { type: Type.STRING, description: 'Day of week or Day N' },
          date: { type: Type.STRING, description: 'YYYY-MM-DD format' },
          startTime: { type: Type.STRING },
          endTime: { type: Type.STRING },
          subject: { type: Type.STRING },
          topic: { type: Type.STRING },
          durationMinutes: { type: Type.NUMBER },
          priority: { type: Type.STRING, description: 'high, medium, or low' },
          reason: { type: Type.STRING },
          focusType: { type: Type.STRING, description: 'concept, practice, or review' },
          completed: { type: Type.BOOLEAN }
        },
        required: ['id', 'date', 'subject', 'topic', 'durationMinutes', 'priority', 'reason']
      },
      description: 'Array of structured study sessions'
    }
  },
  required: ['summary', 'priorities', 'sessions', 'recommendations']
};

// 1. Isolated Plain-Text Gemini Connection Test Route
app.get('/api/test-gemini', async (req, res) => {
  if (!ai || !apiKey) {
    console.error('Gemini request failed: status=401 message=API_KEY_MISSING model=gemini-3.6-flash');
    return res.status(500).json({
      success: false,
      error: { code: 'MISSING_CONFIG', message: 'Gemini API key loaded: no' }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: 'Reply with exactly: GEMINI_TEST_OK'
    });

    const text = response.text ? response.text.trim() : '';
    return res.json({ success: true, text });
  } catch (err) {
    console.error(`Gemini request failed: status=${err?.status || err?.code || 500} message=${err?.message} model=gemini-3.6-flash`);
    return res.status(500).json({
      success: false,
      error: { code: 'TEST_FAILED', message: err?.message || 'Gemini connection failed' }
    });
  }
});

// 2. Main Study Plan Endpoint
const handlePlanGeneration = async (req, res) => {
  console.log('[AI] Request received');

  try {
    const { subjects, topics, settings, availableHours, notes, daysToPlan = 7 } = req.body;

    // Data validation
    const hasSubjects = subjects && Array.isArray(subjects) && subjects.length > 0;
    const hasTopics = topics && Array.isArray(topics) && topics.length > 0;

    if (!hasSubjects || !hasTopics) {
      console.error('Gemini request failed: status=400 message=INVALID_INPUT model=gemini-3.6-flash');
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Please add course subjects and study topics before generating an AI plan.'
        }
      });
    }

    if (!ai || !apiKey) {
      console.error('Gemini request failed: status=500 message=MISSING_CONFIG model=gemini-3.6-flash');
      return res.status(500).json({
        success: false,
        error: {
          code: 'MISSING_CONFIG',
          message: 'Server configuration error: Gemini API key is missing.'
        }
      });
    }

    console.log('[AI] Input validated');

    const todayStr = new Date().toISOString().split('T')[0];
    const dailyCapHours = availableHours || settings?.dailyStudyHours || 4;

    const pendingTopics = topics.filter((t) => !t.completed);
    const activeTopics = pendingTopics.length > 0 ? pendingTopics : topics;

    const prompt = `You are StudyFlow AI academic planner.
Generate a structured JSON study schedule for the next ${daysToPlan} days starting ${todayStr}.
Daily Capacity: ${dailyCapHours} hours/day.

Subjects: ${JSON.stringify(subjects.map((s) => ({ id: s.id, name: s.name || s.title })))}
Topics: ${JSON.stringify(activeTopics.map((t) => ({
  id: t.id,
  subjectId: t.subjectId,
  title: t.title || t.name,
  difficulty: t.difficulty,
  priority: t.priority,
  deadline: t.deadline
})))}`;

    console.log('[AI] Gemini request started');

    // 60-second timeout protection to allow Gemini 3.6 Flash structured reasoning completion
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API call timed out after 60 seconds.')), 60000)
    );

    const geminiPromise = ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 128 },
        responseMimeType: 'application/json',
        responseSchema: studyPlanSchema,
        temperature: 0.2
      }
    });

    const response = await Promise.race([geminiPromise, timeoutPromise]);

    console.log('[AI] Gemini response received');

    // Safely extract text from response object
    let rawText = '';
    if (typeof response.text === 'string') {
      rawText = response.text;
    } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
      rawText = response.candidates[0].content.parts[0].text;
    }

    if (!rawText || rawText.trim().length === 0) {
      console.error('Gemini request failed: status=502 message=EMPTY_RESPONSE model=gemini-3.6-flash');
      return res.status(502).json({
        success: false,
        error: {
          code: 'AI_GENERATION_FAILED',
          message: "We couldn't generate your study plan right now. Your study information is still saved."
        }
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
      console.log('[AI] Response parsed');
    } catch (parseErr) {
      console.error(`Gemini request failed: status=502 message=JSON_PARSE_ERROR model=gemini-3.6-flash`);
      return res.status(502).json({
        success: false,
        error: {
          code: 'AI_GENERATION_FAILED',
          message: "We couldn't generate your study plan right now. Your study information is still saved."
        }
      });
    }

    if (!parsed.summary || !Array.isArray(parsed.sessions)) {
      console.error('Gemini request failed: status=502 message=SCHEMA_VALIDATION_FAILED model=gemini-3.6-flash');
      return res.status(502).json({
        success: false,
        error: {
          code: 'AI_GENERATION_FAILED',
          message: "We couldn't generate your study plan right now. Your study information is still saved."
        }
      });
    }

    console.log('[AI] Response validated');

    // Standardize session fields for React frontend
    const totalSessions = parsed.sessions.length;
    const totalMinutes = parsed.sessions.reduce((acc, s) => acc + (s.durationMinutes || 45), 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));

    const formattedSessions = parsed.sessions.map((s, idx) => ({
      id: s.id || `sess-${idx}-${Date.now()}`,
      day: s.day || `Day ${idx + 1}`,
      date: s.date || todayStr,
      startTime: s.startTime || '10:00 AM',
      endTime: s.endTime || '10:45 AM',
      subject: s.subject || 'General',
      subjectId: s.subjectId || subjects[0]?.id || '',
      subjectName: s.subject || subjects[0]?.name || 'General',
      topic: s.topic || 'Study Session',
      topicId: s.topicId || topics[0]?.id || '',
      topicTitle: s.topic || topics[0]?.title || 'Study Session',
      durationMinutes: s.durationMinutes || 45,
      priority: s.priority || 'medium',
      reason: s.reason || 'Scheduled review session',
      focusType: s.focusType || 'concept',
      notes: s.reason || '',
      completed: false
    }));

    const finalPlan = {
      id: `plan-gemini-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      startDate: todayStr,
      endDate: formattedSessions[formattedSessions.length - 1]?.date || todayStr,
      totalSessions,
      totalHours,
      summary: parsed.summary,
      priorities: parsed.priorities || [],
      highestPrioritySubjects: parsed.priorities || [],
      topicsNeedingAttention: (parsed.sessions || []).slice(0, 3).map((s) => s.topic),
      recommendations: parsed.recommendations || [],
      sessions: formattedSessions
    };

    console.log('[AI] Sending successful response');
    return res.json({
      success: true,
      plan: finalPlan
    });
  } catch (err) {
    console.error(`Gemini request failed: status=${err?.status || err?.code || 500} message=${err?.message} model=gemini-3.6-flash`);

    return res.status(500).json({
      success: false,
      error: {
        code: 'AI_GENERATION_FAILED',
        message: err?.message?.includes('timed out')
          ? 'The AI request timed out. Please try again.'
          : "We couldn't generate your study plan right now. Your study information is still saved."
      }
    });
  }
};

app.post('/api/generate-plan', handlePlanGeneration);
app.post('/api/generate-study-plan', handlePlanGeneration);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 StudyFlow AI Server running on http://127.0.0.1:${PORT}`);
});
